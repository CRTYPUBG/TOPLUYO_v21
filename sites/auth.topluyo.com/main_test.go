package main

import (
	"crypto"
	"crypto/rand"
	"crypto/rsa"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

func TestSafeReturnHost(t *testing.T) {
	cases := []struct {
		host, requestHost, want string
	}{
		{"app.topluyo.com", "app.topluyo.com", "app.topluyo.com"},
		{"127.0.0.1:8080", "app.topluyo.com", "127.0.0.1:8080"},
		{"localhost:8080", "app.topluyo.com", "localhost:8080"},
		{"evil.com", "app.topluyo.com", "app.topluyo.com"},
		{"app.topluyo.com.evil.com", "app.topluyo.com", "app.topluyo.com"},
		{"app.topluyo.com@evil.com", "app.topluyo.com", "app.topluyo.com"},
		{"", "app.topluyo.com", "app.topluyo.com"},
		{"sub.engelsizmeydan.com", "app.topluyo.com", "sub.engelsizmeydan.com"},
	}
	for _, c := range cases {
		if got := safeReturnHost(c.host, c.requestHost); got != c.want {
			t.Errorf("safeReturnHost(%q,%q)=%q beklenen %q", c.host, c.requestHost, got, c.want)
		}
	}
}

func TestOAuthStateBindsHostAndIsSingleUse(t *testing.T) {
	rec := httptest.NewRecorder()
	req := httptest.NewRequest("GET", "/!auth/!login/google/?go=app.topluyo.com", nil)
	state := setOAuthState(rec, req, "app.topluyo.com")
	cookies := rec.Result().Cookies()
	if len(cookies) != 1 || cookies[0].Name != "oauth_state" || !cookies[0].HttpOnly || cookies[0].SameSite != http.SameSiteLaxMode {
		t.Fatalf("oauth_state cerezi beklendigi gibi degil: %+v", cookies)
	}
	stateCookie := cookies[0]

	// Ayni state + cerez: gecerli, host dondurulur.
	rec = httptest.NewRecorder()
	cb := httptest.NewRequest("GET", "/!auth/!login/google/callback?state="+state, nil)
	cb.Host = "app.topluyo.com"
	cb.AddCookie(stateCookie)
	host, ok := verifyOAuthState(rec, cb)
	if !ok || host != "app.topluyo.com" {
		t.Fatalf("gecerli state reddedildi: ok=%v host=%q", ok, host)
	}
	// Cerez tek kullanimlik: yanitla silinir.
	cleared := false
	for _, c := range rec.Result().Cookies() {
		if c.Name == "oauth_state" && c.MaxAge < 0 {
			cleared = true
		}
	}
	if !cleared {
		t.Fatal("oauth_state cerezi temizlenmedi")
	}

	// State icindeki host degistirilmis: reddedilmeli.
	parts := strings.SplitN(state, "|", 2)
	tampered := parts[0] + "|evil.com"
	rec = httptest.NewRecorder()
	cb = httptest.NewRequest("GET", "/!auth/!login/google/callback?state="+tampered, nil)
	cb.AddCookie(stateCookie)
	if _, ok := verifyOAuthState(rec, cb); ok {
		t.Fatal("host'u degistirilmis state kabul edildi")
	}

	// Cerez yoksa reddedilmeli.
	rec = httptest.NewRecorder()
	cb = httptest.NewRequest("GET", "/!auth/!login/google/callback?state="+state, nil)
	if _, ok := verifyOAuthState(rec, cb); ok {
		t.Fatal("cerezsiz state kabul edildi")
	}
}

func signTestJWT(t *testing.T, key *rsa.PrivateKey, kid string, claims map[string]interface{}) string {
	t.Helper()
	headerBytes, _ := json.Marshal(map[string]string{"alg": "RS256", "typ": "JWT", "kid": kid})
	payloadBytes, _ := json.Marshal(claims)
	header := base64.RawURLEncoding.EncodeToString(headerBytes)
	payload := base64.RawURLEncoding.EncodeToString(payloadBytes)
	hashed := sha256.Sum256([]byte(header + "." + payload))
	sig, err := rsa.SignPKCS1v15(rand.Reader, key, crypto.SHA256, hashed[:])
	if err != nil {
		t.Fatal(err)
	}
	return header + "." + payload + "." + base64.RawURLEncoding.EncodeToString(sig)
}

func TestVerifyGoogleIDTokenKeyFilterAndClaims(t *testing.T) {
	key, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatal(err)
	}
	n := base64.RawURLEncoding.EncodeToString(key.N.Bytes())
	e := base64.RawURLEncoding.EncodeToString([]byte{1, 0, 1})
	claims := map[string]interface{}{
		"iss":            "https://accounts.google.com",
		"aud":            "client-id",
		"exp":            time.Now().Add(time.Hour).Unix(),
		"sub":            "1234567890",
		"email":          "user@example.com",
		"email_verified": true,
		"nonce":          "nonce-abc",
	}
	token := signTestJWT(t, key, "k1", claims)

	validKeys := googleJWKS{Keys: []googleJWK{{Kid: "k1", Kty: "RSA", Alg: "RS256", Use: "sig", N: n, E: e}}}
	got, err := verifyGoogleIDToken(token, validKeys, "client-id", time.Now())
	if err != nil {
		t.Fatalf("gecerli id_token reddedildi: %v", err)
	}
	if got.Sub != "1234567890" || got.Nonce != "nonce-abc" {
		t.Fatalf("claim'ler yanlis: %+v", got)
	}

	// use=enc anahtari imza dogrulamasinda kullanilamaz.
	encKeys := googleJWKS{Keys: []googleJWK{{Kid: "k1", Kty: "RSA", Alg: "RS256", Use: "enc", N: n, E: e}}}
	if _, err := verifyGoogleIDToken(token, encKeys, "client-id", time.Now()); err == nil {
		t.Fatal("use=enc anahtari kabul edildi")
	}
	// Algoritmasi uyumsuz anahtar kullanilamaz.
	wrongAlg := googleJWKS{Keys: []googleJWK{{Kid: "k1", Kty: "RSA", Alg: "RS512", Use: "sig", N: n, E: e}}}
	if _, err := verifyGoogleIDToken(token, wrongAlg, "client-id", time.Now()); err == nil {
		t.Fatal("alg=RS512 anahtari kabul edildi")
	}
	// Yanlis audience reddedilir.
	if _, err := verifyGoogleIDToken(token, validKeys, "baska-client", time.Now()); err == nil {
		t.Fatal("yanlis audience kabul edildi")
	}
	// Kurcalanmis imza reddedilir.
	parts := strings.Split(token, ".")
	tampered := parts[0] + "." + parts[1] + "." + base64.RawURLEncoding.EncodeToString([]byte("bozuk-imza"))
	if _, err := verifyGoogleIDToken(tampered, validKeys, "client-id", time.Now()); err == nil {
		t.Fatal("bozuk imza kabul edildi")
	}
}
