package main

import (
	"bufio"
	"crypto"
	"crypto/rand"
	"crypto/rsa"
	"crypto/sha256"
	"crypto/subtle"
	"database/sql"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"html"
	"io"
	"log"
	"math/big"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"time"

	_ "github.com/go-sql-driver/mysql"
)

var db *sql.DB

func env(key, def string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return def
}

// .env dosyasindan degiskenleri yukler (zaten tanimli olanlara dokunmaz).
// Boylece servis hangi kabuktan baslatilirsa baslatilsin kimlikler hazir olur.
func loadEnvFile(path string) {
	f, err := os.Open(path)
	if err != nil {
		return
	}
	defer f.Close()
	scanner := bufio.NewScanner(f)
	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		if i := strings.Index(line, "="); i > 0 {
			key := strings.TrimSpace(line[:i])
			val := strings.TrimSpace(line[i+1:])
			if os.Getenv(key) == "" {
				os.Setenv(key, val)
			}
		}
	}
}

func loadEnv() {
	loadEnvFile(".env")
	if exe, err := os.Executable(); err == nil {
		loadEnvFile(filepath.Join(filepath.Dir(exe), ".env"))
	}
}

func randHex(n int) string {
	b := make([]byte, n)
	if _, err := rand.Read(b); err != nil {
		log.Fatal("crypto/rand okunamadi: ", err)
	}
	return hex.EncodeToString(b)
}

// mysqlDSNFromEnv, MYSQL_DSN ortam degiskeninden surucu DSN'i uretir.
func mysqlDSNFromEnv(dbName string) string {
	v := strings.TrimSpace(os.Getenv("MYSQL_DSN"))
	if v == "" {
		return ""
	}
	if strings.HasPrefix(v, "mysql://") {
		u, err := url.Parse(v)
		if err != nil || u.Host == "" || u.User == nil {
			return ""
		}
		name := strings.TrimPrefix(u.Path, "/")
		if dbName != "" {
			name = dbName
		}
		query := u.RawQuery
		if query == "" {
			query = "parseTime=true"
		}
		return fmt.Sprintf("%s@tcp(%s)/%s?%s", u.User.String(), u.Host, name, query)
	}
	if !strings.Contains(v, "?") {
		v += "?parseTime=true"
	}
	return v
}

func main() {
	loadEnv()
	var err error
	mainDSN := mysqlDSNFromEnv("")
	if mainDSN == "" {
		log.Fatal("MYSQL_DSN ortam degiskeni tanimli degil (bkz. kok .env.local); servis baslatilamiyor")
	}
	db, err = sql.Open("mysql", mainDSN)
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()

	http.HandleFunc("/!auth/!login/google/", googleLogin)
	http.HandleFunc("/!auth/!login/google/callback", googleCallback)
	http.HandleFunc("/!auth/!login/kick/", kickLogin)
	http.HandleFunc("/!auth/!login/kick/callback", kickCallback)

	port := env("PORT", "3061")
	log.Println("auth service on :" + port)
	log.Fatal((&http.Server{Addr: ":" + port, ReadHeaderTimeout: 10 * time.Second, IdleTimeout: 120 * time.Second, MaxHeaderBytes: 1 << 20}).ListenAndServe())
}

func authBase() string { return strings.TrimSuffix(env("AUTH_BASE", "http://127.0.0.1:8080"), "/") }

// redirect URI is derived from the host the login started on, so the
// callback comes back to the same domain (local or public).
func redirectURI(host string) string {
	scheme := "https"
	if strings.HasPrefix(host, "127.0.0.1") || strings.HasPrefix(host, "localhost") {
		scheme = "http"
	}
	return scheme + "://" + host + "/!auth/!login/google/callback"
}

// safeReturnHost, OAuth sonrası yönlendirme hedefini doğrular.
// Yalnızca kendi alan adlarımız ve yerel geliştirme host'ları kabul edilir;
// aksi halde istek host'una dönülür. Böylece state parametresi üzerinden
// oturum belirteci başka bir alan adına sızdırılamaz.
func safeReturnHost(host, requestHost string) string {
	host = strings.TrimSpace(host)
	if host == "" {
		return requestHost
	}
	for _, ch := range host {
		ok := ch == '.' || ch == '-' || ch == ':' || ch == '[' || ch == ']' ||
			(ch >= '0' && ch <= '9') || (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z')
		if !ok {
			return requestHost
		}
	}
	hostname := host
	if strings.HasPrefix(hostname, "[") {
		if i := strings.Index(hostname, "]"); i > 0 {
			hostname = hostname[1:i]
		}
	} else if i := strings.LastIndex(hostname, ":"); i > -1 {
		hostname = hostname[:i]
	}
	hostname = strings.ToLower(strings.TrimSuffix(hostname, "."))
	if hostname == "" {
		return requestHost
	}
	if hostname == "127.0.0.1" || hostname == "localhost" || hostname == "::1" {
		return host
	}
	for _, allowed := range []string{"engelsizforum.com", "engelsizmeydan.com", "topluyo.com"} {
		if hostname == allowed || strings.HasSuffix(hostname, "."+allowed) {
			return host
		}
	}
	return requestHost
}

// -- Google id_token doğrulaması (JWKS + imza + aud/iss/exp) ----------

type googleJWK struct {
	Kid string `json:"kid"`
	Kty string `json:"kty"`
	Alg string `json:"alg"`
	Use string `json:"use"`
	N   string `json:"n"`
	E   string `json:"e"`
}

type googleJWKS struct {
	Keys []googleJWK `json:"keys"`
}

var googleKeysCache struct {
	sync.Mutex
	keys    googleJWKS
	expires time.Time
}

func googleJWKSFetch() (googleJWKS, error) {
	googleKeysCache.Lock()
	defer googleKeysCache.Unlock()
	if len(googleKeysCache.keys.Keys) > 0 && time.Now().Before(googleKeysCache.expires) {
		return googleKeysCache.keys, nil
	}
	client := &http.Client{Timeout: 10 * time.Second}
	resp, err := client.Get("https://www.googleapis.com/oauth2/v3/certs")
	if err != nil {
		return googleJWKS{}, err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return googleJWKS{}, fmt.Errorf("google jwks: %s", resp.Status)
	}
	body, err := io.ReadAll(io.LimitReader(resp.Body, 1<<20))
	if err != nil {
		return googleJWKS{}, err
	}
	var jwks googleJWKS
	if err := json.Unmarshal(body, &jwks); err != nil {
		return googleJWKS{}, err
	}
	googleKeysCache.keys = jwks
	googleKeysCache.expires = time.Now().Add(time.Hour)
	return jwks, nil
}

func googleRSAPublicKey(nStr, eStr string) (*rsa.PublicKey, error) {
	nBytes, err := base64.RawURLEncoding.DecodeString(nStr)
	if err != nil || len(nBytes) == 0 {
		return nil, fmt.Errorf("geçersiz modulus")
	}
	eBytes, err := base64.RawURLEncoding.DecodeString(eStr)
	if err != nil || len(eBytes) == 0 {
		return nil, fmt.Errorf("geçersiz exponent")
	}
	e := 0
	for _, b := range eBytes {
		e = e<<8 | int(b)
	}
	if e < 3 {
		return nil, fmt.Errorf("geçersiz exponent")
	}
	return &rsa.PublicKey{N: new(big.Int).SetBytes(nBytes), E: e}, nil
}

type googleClaims struct {
	Sub           string          `json:"sub"`
	Email         string          `json:"email"`
	EmailVerified bool            `json:"email_verified"`
	Name          string          `json:"name"`
	Picture       string          `json:"picture"`
	Aud           json.RawMessage `json:"aud"`
	Iss           string          `json:"iss"`
	Exp           int64           `json:"exp"`
	Nonce         string          `json:"nonce"`
}

func googleAudienceContains(raw json.RawMessage, clientID string) bool {
	if clientID == "" || len(raw) == 0 {
		return false
	}
	var single string
	if err := json.Unmarshal(raw, &single); err == nil {
		return single == clientID
	}
	var many []string
	if err := json.Unmarshal(raw, &many); err == nil {
		for _, aud := range many {
			if aud == clientID {
				return true
			}
		}
	}
	return false
}

// verifyGoogleIDToken imzayı JWKS ile, ayrıca iss/aud/exp alanlarını doğrular.
func verifyGoogleIDToken(idToken string, keys googleJWKS, clientID string, now time.Time) (*googleClaims, error) {
	parts := strings.Split(idToken, ".")
	if len(parts) != 3 {
		return nil, fmt.Errorf("geçersiz id_token")
	}
	headerBytes, err := base64.RawURLEncoding.DecodeString(parts[0])
	if err != nil {
		return nil, fmt.Errorf("geçersiz başlık")
	}
	var header struct {
		Alg string `json:"alg"`
		Kid string `json:"kid"`
	}
	if err := json.Unmarshal(headerBytes, &header); err != nil {
		return nil, fmt.Errorf("geçersiz başlık")
	}
	if header.Alg != "RS256" {
		return nil, fmt.Errorf("desteklenmeyen algoritma: %s", header.Alg)
	}
	var key *googleJWK
	for i := range keys.Keys {
		k := &keys.Keys[i]
		if k.Kid != header.Kid || k.Kty != "RSA" {
			continue
		}
		if k.Use != "" && k.Use != "sig" {
			continue
		}
		if k.Alg != "" && k.Alg != "RS256" {
			continue
		}
		key = k
		break
	}
	if key == nil {
		return nil, fmt.Errorf("imza anahtarı bulunamadı")
	}
	pub, err := googleRSAPublicKey(key.N, key.E)
	if err != nil {
		return nil, err
	}
	sig, err := base64.RawURLEncoding.DecodeString(parts[2])
	if err != nil {
		return nil, fmt.Errorf("geçersiz imza")
	}
	hashed := sha256.Sum256([]byte(parts[0] + "." + parts[1]))
	if err := rsa.VerifyPKCS1v15(pub, crypto.SHA256, hashed[:], sig); err != nil {
		return nil, fmt.Errorf("imza doğrulanamadı")
	}
	payload, err := base64.RawURLEncoding.DecodeString(parts[1])
	if err != nil {
		return nil, fmt.Errorf("geçersiz gövde")
	}
	var claims googleClaims
	if err := json.Unmarshal(payload, &claims); err != nil {
		return nil, fmt.Errorf("geçersiz gövde")
	}
	if claims.Iss != "https://accounts.google.com" && claims.Iss != "accounts.google.com" {
		return nil, fmt.Errorf("geçersiz issuer")
	}
	if !googleAudienceContains(claims.Aud, clientID) {
		return nil, fmt.Errorf("geçersiz audience")
	}
	if claims.Exp == 0 || now.Unix() >= claims.Exp {
		return nil, fmt.Errorf("id_token süresi dolmuş")
	}
	if claims.Email == "" {
		return nil, fmt.Errorf("e-posta yok")
	}
	// Hesap eslestirmesi e-postaya gore yapildigi icin dogrulanmis e-posta ve
	// kalici konu (sub) kimligi sarttir; aksi halde baska hesaba eklenme riski.
	if claims.Sub == "" {
		return nil, fmt.Errorf("konu kimligi yok")
	}
	if !claims.EmailVerified {
		return nil, fmt.Errorf("e-posta dogrulanmamis")
	}
	return &claims, nil
}

func requestSecure(r *http.Request) bool {
	if r.TLS != nil {
		return true
	}
	return strings.EqualFold(r.Header.Get("X-Forwarded-Proto"), "https")
}

// setOAuthState, OAuth state parametresini tek kullanımlık bir nonce ile üretir
// ve nonce ile dönüş host'unu kısa ömürlü HttpOnly çerezde saklar.
// Dönen değer: "<nonce>|<dönüş host'u>". Çerezdeki host URL state ile
// eşleşmezse callback reddedilir; böylece state'in host kısmı değiştirilemez.
func setOAuthState(w http.ResponseWriter, r *http.Request, goHost string) string {
	nonce := randHex(16)
	cookieValue := nonce + "." + base64.RawURLEncoding.EncodeToString([]byte(goHost))
	http.SetCookie(w, &http.Cookie{
		Name: "oauth_state", Value: cookieValue, Path: "/!auth/!login/",
		HttpOnly: true, SameSite: http.SameSiteLaxMode, MaxAge: 600, Secure: requestSecure(r),
	})
	return nonce + "|" + goHost
}

// verifyOAuthState, callback'te state nonce'unu ve host'unu çerezle karşılaştırır
// ve dönüş host'unu doğrular. Çerez tek kullanımlıktır.
func verifyOAuthState(w http.ResponseWriter, r *http.Request) (string, bool) {
	clear := func() {
		http.SetCookie(w, &http.Cookie{
			Name: "oauth_state", Value: "", Path: "/!auth/!login/", MaxAge: -1,
			HttpOnly: true, SameSite: http.SameSiteLaxMode, Secure: requestSecure(r),
		})
	}
	parts := strings.SplitN(r.URL.Query().Get("state"), "|", 2)
	if len(parts) != 2 || parts[0] == "" {
		clear()
		return "", false
	}
	cookie, err := r.Cookie("oauth_state")
	if err != nil || cookie.Value == "" {
		clear()
		return "", false
	}
	cparts := strings.SplitN(cookie.Value, ".", 2)
	if len(cparts) != 2 || len(cparts[0]) != len(parts[0]) ||
		subtle.ConstantTimeCompare([]byte(cparts[0]), []byte(parts[0])) != 1 {
		clear()
		return "", false
	}
	hostBytes, err := base64.RawURLEncoding.DecodeString(cparts[1])
	if err != nil || string(hostBytes) != parts[1] {
		clear()
		return "", false
	}
	clear()
	return safeReturnHost(parts[1], r.Host), true
}

func googleLogin(w http.ResponseWriter, r *http.Request) {
	goHost := safeReturnHost(r.URL.Query().Get("go"), r.Host)
	// nonce, dönen id_token'ın bu tarayıcı oturumundaki isteğe ait olduğunu
	// bağlar (id_token yeniden oynatma / karıştırma koruması).
	loginNonce := randHex(16)
	http.SetCookie(w, &http.Cookie{
		Name: "google_nonce", Value: loginNonce, Path: "/!auth/!login/google/",
		HttpOnly: true, SameSite: http.SameSiteLaxMode, MaxAge: 600, Secure: requestSecure(r),
	})
	q := url.Values{
		"client_id":     {env("GOOGLE_CLIENT_ID", "")},
		"redirect_uri":  {redirectURI(goHost)},
		"response_type": {"code"},
		"scope":         {"openid email profile"},
		"state":         {setOAuthState(w, r, goHost)},
		"nonce":         {loginNonce},
		"access_type":   {"online"},
	}
	http.Redirect(w, r, "https://accounts.google.com/o/oauth2/v2/auth?"+q.Encode(), http.StatusFound)
}

func googleCallback(w http.ResponseWriter, r *http.Request) {
	code := r.URL.Query().Get("code")
	goHost, stateOK := verifyOAuthState(w, r)
	if !stateOK {
		fail(w, "OAuth state doğrulanamadı")
		return
	}
	if code == "" {
		fail(w, "code yok")
		return
	}

	form := url.Values{
		"code":          {code},
		"client_id":     {env("GOOGLE_CLIENT_ID", "")},
		"client_secret": {env("GOOGLE_CLIENT_SECRET", "")},
		"redirect_uri":  {redirectURI(goHost)},
		"grant_type":    {"authorization_code"},
	}
	tokenClient := &http.Client{Timeout: 10 * time.Second}
	resp, err := tokenClient.PostForm("https://oauth2.googleapis.com/token", form)
	if err != nil {
		fail(w, "token isteği başarısız")
		return
	}
	defer resp.Body.Close()
	body, _ := io.ReadAll(io.LimitReader(resp.Body, 1<<20))

	var tr struct {
		IDToken string `json:"id_token"`
		Error   string `json:"error"`
	}
	json.Unmarshal(body, &tr)
	if tr.IDToken == "" {
		fail(w, "id_token alınamadı: "+tr.Error)
		return
	}

	// id_token: JWKS ile imza + iss/aud/exp doğrulaması
	keys, err := googleJWKSFetch()
	if err != nil {
		fail(w, "Google imza anahtarları alınamadı")
		return
	}
	claims, err := verifyGoogleIDToken(tr.IDToken, keys, env("GOOGLE_CLIENT_ID", ""), time.Now())
	if err != nil {
		fail(w, "id_token doğrulanamadı: "+err.Error())
		return
	}
	// nonce çerezdeki değerle birebir eşleşmeli (tek kullanımlık).
	expectedNonce := ""
	if c, err := r.Cookie("google_nonce"); err == nil {
		expectedNonce = c.Value
	}
	http.SetCookie(w, &http.Cookie{
		Name: "google_nonce", Value: "", Path: "/!auth/!login/google/", MaxAge: -1,
		HttpOnly: true, SameSite: http.SameSiteLaxMode, Secure: requestSecure(r),
	})
	if expectedNonce == "" || claims.Nonce == "" || len(claims.Nonce) != len(expectedNonce) ||
		subtle.ConstantTimeCompare([]byte(claims.Nonce), []byte(expectedNonce)) != 1 {
		fail(w, "id_token nonce doğrulanamadı")
		return
	}
	if claims.Email == "" {
		fail(w, "e-posta alınamadı")
		return
	}

	userID := 0
	db.QueryRow("SELECT id FROM `user` WHERE email=? LIMIT 1", claims.Email).Scan(&userID)
	if userID == 0 {
		name := escapeOAuthName(claims.Name)
		if name == "" {
			name = "Engelsiz Üye"
		}
		res, err := db.Exec("INSERT INTO `user` (hash,nick,name,email,pass,email_verify,created_ip) VALUES (?,?,?,?,?,1,?)",
			randHex(8), "u"+randHex(8), name, claims.Email, randHex(32), r.RemoteAddr)
		if err != nil {
			fail(w, "kullanıcı oluşturulamadı: "+err.Error())
			return
		}
		id, _ := res.LastInsertId()
		userID = int(id)
	}

	token := randHex(64)
	now := time.Now().Unix()
	_, err = db.Exec("INSERT INTO session (user_id, token, ip, info, created_at, expire) VALUES (?,?,?,?,?,?)",
		userID, token, r.RemoteAddr, `{"browser":"Google OAuth","os":"Web"}`, now, now+86400*365)
	if err != nil {
		fail(w, "oturum oluşturulamadı: "+err.Error())
		return
	}

	if goHost == "" {
		goHost = r.Host
	}
	target := "https://" + goHost + "/#%7B%22access%22%3A%22" + token + "%22%7D"
	if strings.HasPrefix(goHost, "127.0.0.1") || strings.HasPrefix(goHost, "localhost") {
		target = "http://" + goHost + "/#%7B%22access%22%3A%22" + token + "%22%7D"
	}
	http.Redirect(w, r, target, http.StatusFound)
}

// -- Kick (OAuth 2.1 + PKCE) --------------------------------------

func callbackURL(host, provider string) string {
	scheme := "https"
	if strings.HasPrefix(host, "127.0.0.1") || strings.HasPrefix(host, "localhost") {
		scheme = "http"
	}
	return scheme + "://" + host + "/!auth/!login/" + provider + "/callback"
}

func kickLogin(w http.ResponseWriter, r *http.Request) {
	goHost := safeReturnHost(r.URL.Query().Get("go"), r.Host)
	verifier := randHex(32)
	sum := sha256.Sum256([]byte(verifier))
	challenge := base64.RawURLEncoding.EncodeToString(sum[:])
	http.SetCookie(w, &http.Cookie{
		Name: "kick_verifier", Value: verifier, Path: "/!auth/!login/kick/",
		HttpOnly: true, SameSite: http.SameSiteLaxMode, MaxAge: 600, Secure: requestSecure(r),
	})
	q := url.Values{
		"client_id":             {env("KICK_CLIENT_ID", "")},
		"redirect_uri":          {callbackURL(goHost, "kick")},
		"response_type":         {"code"},
		"scope":                 {"user:read"},
		"state":                 {setOAuthState(w, r, goHost)},
		"code_challenge":        {challenge},
		"code_challenge_method": {"S256"},
	}
	http.Redirect(w, r, "https://id.kick.com/oauth/authorize?"+q.Encode(), http.StatusFound)
}

func kickCallback(w http.ResponseWriter, r *http.Request) {
	code := r.URL.Query().Get("code")
	goHost, stateOK := verifyOAuthState(w, r)
	if !stateOK {
		fail(w, "OAuth state doğrulanamadı")
		return
	}
	verifier := ""
	if c, err := r.Cookie("kick_verifier"); err == nil {
		verifier = c.Value
	}
	// PKCE verifier tek kullanimliktir: okunur okunmaz cerez dusurulur.
	http.SetCookie(w, &http.Cookie{Name: "kick_verifier", Value: "", Path: "/!auth/!login/kick/", HttpOnly: true, SameSite: http.SameSiteLaxMode, MaxAge: -1, Secure: requestSecure(r)})
	if code == "" || verifier == "" {
		fail(w, "Kick giriş parametreleri eksik")
		return
	}

	form := url.Values{
		"grant_type":    {"authorization_code"},
		"code":          {code},
		"redirect_uri":  {callbackURL(goHost, "kick")},
		"client_id":     {env("KICK_CLIENT_ID", "")},
		"client_secret": {env("KICK_CLIENT_SECRET", "")},
		"code_verifier": {verifier},
	}
	tokenClient := &http.Client{Timeout: 10 * time.Second}
	resp, err := tokenClient.PostForm("https://id.kick.com/oauth/token", form)
	if err != nil {
		fail(w, "Kick token isteği başarısız")
		return
	}
	defer resp.Body.Close()
	var tr struct {
		AccessToken string `json:"access_token"`
		Error       string `json:"error"`
	}
	json.NewDecoder(io.LimitReader(resp.Body, 1<<20)).Decode(&tr)
	if tr.AccessToken == "" {
		fail(w, "Kick token alınamadı: "+tr.Error)
		return
	}

	req, _ := http.NewRequest("GET", "https://api.kick.com/public/v1/users", nil)
	req.Header.Set("Authorization", "Bearer "+tr.AccessToken)
	uresp, err := tokenClient.Do(req)
	if err != nil || uresp.StatusCode != http.StatusOK {
		fail(w, "Kick kullanıcı bilgisi alınamadı")
		return
	}
	defer uresp.Body.Close()
	var ur struct {
		Data []struct {
			Name           string `json:"name"`
			Email          string `json:"email"`
			ProfilePicture string `json:"profile_picture"`
		} `json:"data"`
	}
	json.NewDecoder(io.LimitReader(uresp.Body, 1<<20)).Decode(&ur)
	if len(ur.Data) == 0 || ur.Data[0].Name == "" {
		fail(w, "Kick kullanıcı adı alınamadı")
		return
	}
	kickName := ur.Data[0].Name
	email := ur.Data[0].Email

	userID := 0
	db.QueryRow("SELECT id FROM `user` WHERE kick_nick=? LIMIT 1", kickName).Scan(&userID)
	if userID == 0 && email != "" {
		db.QueryRow("SELECT id FROM `user` WHERE email=? LIMIT 1", email).Scan(&userID)
	}
	if userID == 0 {
		// name gorunum alanidir ve kacislanir; kick_nick arama anahtaridir (ham).
		res, err := db.Exec("INSERT INTO `user` (hash,nick,name,email,pass,email_verify,kick_nick,created_ip) VALUES (?,?,?,?,?,1,?,?)",
			randHex(8), "u"+randHex(8), escapeOAuthName(kickName), email, randHex(32), kickName, r.RemoteAddr)
		if err != nil {
			fail(w, "Kullanıcı oluşturulamadı: "+err.Error())
			return
		}
		id, _ := res.LastInsertId()
		userID = int(id)
	}

	token := randHex(64)
	now := time.Now().Unix()
	if _, err := db.Exec("INSERT INTO session (user_id, token, ip, info, created_at, expire) VALUES (?,?,?,?,?,?)",
		userID, token, r.RemoteAddr, `{"browser":"Kick OAuth","os":"Web"}`, now, now+86400*365); err != nil {
		fail(w, "Oturum oluşturulamadı: "+err.Error())
		return
	}

	if goHost == "" {
		goHost = r.Host
	}
	target := "https://" + goHost + "/#%7B%22access%22%3A%22" + token + "%22%7D"
	if strings.HasPrefix(goHost, "127.0.0.1") || strings.HasPrefix(goHost, "localhost") {
		target = "http://" + goHost + "/#%7B%22access%22%3A%22" + token + "%22%7D"
	}
	http.Redirect(w, r, target, http.StatusFound)
}

// escapeOAuthName, saglayicidan gelen gorunum adini apis tarafindaki
// String() kacisi ile ayni bicimde entity'ler (sakli XSS korumasi).
func escapeOAuthName(s string) string {
	replacer := strings.NewReplacer(
		"&", "&amp;",
		"<", "&lt;",
		">", "&gt;",
		`"`, "&quot;",
		"'", "&#39;",
	)
	return replacer.Replace(s)
}

func fail(w http.ResponseWriter, msg string) {
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	w.Header().Set("X-Content-Type-Options", "nosniff")
	fmt.Fprintf(w, `<div style="font-family:sans-serif;padding:2em;max-width:36em;margin:auto">
		<h2>Giriş tamamlanamadı</h2><p>%s</p>
		<a href="/">&larr; Geri dön</a></div>`, html.EscapeString(msg))
}
