package main

import (
	"bufio"
	"crypto/rand"
	"crypto/sha256"
	"database/sql"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"strings"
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
	rand.Read(b)
	return hex.EncodeToString(b)
}

func main() {
	loadEnv()
	var err error
	db, err = sql.Open("mysql", env("MYSQL_DSN", "master:master@tcp(127.0.0.1:3306)/db?parseTime=true"))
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
	log.Fatal(http.ListenAndServe(":"+port, nil))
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

func googleLogin(w http.ResponseWriter, r *http.Request) {
	goHost := safeReturnHost(r.URL.Query().Get("go"), r.Host)
	q := url.Values{
		"client_id":     {env("GOOGLE_CLIENT_ID", "")},
		"redirect_uri":  {redirectURI(goHost)},
		"response_type": {"code"},
		"scope":         {"openid email profile"},
		"state":         {goHost},
		"access_type":   {"online"},
	}
	http.Redirect(w, r, "https://accounts.google.com/o/oauth2/v2/auth?"+q.Encode(), http.StatusFound)
}

func googleCallback(w http.ResponseWriter, r *http.Request) {
	code := r.URL.Query().Get("code")
	goHost := safeReturnHost(r.URL.Query().Get("state"), r.Host)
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
	resp, err := http.PostForm("https://oauth2.googleapis.com/token", form)
	if err != nil {
		fail(w, "token isteği başarısız")
		return
	}
	defer resp.Body.Close()
	body, _ := io.ReadAll(resp.Body)

	var tr struct {
		IDToken string `json:"id_token"`
		Error   string `json:"error"`
	}
	json.Unmarshal(body, &tr)
	if tr.IDToken == "" {
		fail(w, "id_token alınamadı: "+tr.Error)
		return
	}

	// id_token payload (JWT'nin 2. parçası)
	parts := strings.Split(tr.IDToken, ".")
	if len(parts) < 2 {
		fail(w, "geçersiz id_token")
		return
	}
	payload, err := base64.RawURLEncoding.DecodeString(parts[1])
	if err != nil {
		fail(w, "id_token çözülemedi")
		return
	}
	var claims struct {
		Email         string `json:"email"`
		EmailVerified bool   `json:"email_verified"`
		Name          string `json:"name"`
		Picture       string `json:"picture"`
	}
	json.Unmarshal(payload, &claims)
	if claims.Email == "" {
		fail(w, "e-posta alınamadı")
		return
	}

	userID := 0
	db.QueryRow("SELECT id FROM `user` WHERE email=? LIMIT 1", claims.Email).Scan(&userID)
	if userID == 0 {
		name := claims.Name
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
		HttpOnly: true, SameSite: http.SameSiteLaxMode, MaxAge: 600,
	})
	q := url.Values{
		"client_id":             {env("KICK_CLIENT_ID", "")},
		"redirect_uri":          {callbackURL(goHost, "kick")},
		"response_type":         {"code"},
		"scope":                 {"user:read"},
		"state":                 {goHost},
		"code_challenge":        {challenge},
		"code_challenge_method": {"S256"},
	}
	http.Redirect(w, r, "https://id.kick.com/oauth/authorize?"+q.Encode(), http.StatusFound)
}

func kickCallback(w http.ResponseWriter, r *http.Request) {
	code := r.URL.Query().Get("code")
	goHost := safeReturnHost(r.URL.Query().Get("state"), r.Host)
	verifier := ""
	if c, err := r.Cookie("kick_verifier"); err == nil {
		verifier = c.Value
	}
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
	resp, err := http.PostForm("https://id.kick.com/oauth/token", form)
	if err != nil {
		fail(w, "Kick token isteği başarısız")
		return
	}
	defer resp.Body.Close()
	var tr struct {
		AccessToken string `json:"access_token"`
		Error       string `json:"error"`
	}
	json.NewDecoder(resp.Body).Decode(&tr)
	if tr.AccessToken == "" {
		fail(w, "Kick token alınamadı: "+tr.Error)
		return
	}

	req, _ := http.NewRequest("GET", "https://api.kick.com/public/v1/users", nil)
	req.Header.Set("Authorization", "Bearer "+tr.AccessToken)
	uresp, err := http.DefaultClient.Do(req)
	if err != nil {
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
	json.NewDecoder(uresp.Body).Decode(&ur)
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
		res, err := db.Exec("INSERT INTO `user` (hash,nick,name,email,pass,email_verify,kick_nick,created_ip) VALUES (?,?,?,?,?,1,?,?)",
			randHex(8), "u"+randHex(8), kickName, email, randHex(32), kickName, r.RemoteAddr)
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

func fail(w http.ResponseWriter, msg string) {
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	fmt.Fprintf(w, `<div style="font-family:sans-serif;padding:2em;max-width:36em;margin:auto">
		<h2>Giriş tamamlanamadı</h2><p>%s</p>
		<a href="/">&larr; Geri dön</a></div>`, msg)
}
