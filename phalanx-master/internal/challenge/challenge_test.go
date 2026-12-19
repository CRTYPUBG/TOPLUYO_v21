package challenge

import (
	"net/http"
	"net/http/httptest"
	"strconv"
	"strings"
	"testing"
	"time"
)

func findNonce(t *testing.T, salt string, difficulty int) string {
	t.Helper()
	for i := 0; i < 2_000_000; i++ {
		nonce := strconv.FormatInt(int64(i), 16)
		if Verify(salt, nonce, difficulty) {
			return nonce
		}
	}
	t.Fatal("nonce bulunamadi")
	return ""
}

func TestVerifyPoW(t *testing.T) {
	salt := "deadbeef"
	nonce := findNonce(t, salt, 3)
	if !Verify(salt, nonce, 3) {
		t.Fatal("gecerli nonce reddedildi")
	}
	if Verify(salt, nonce, 6) {
		t.Fatal("zorluk seviyesi yok sayildi")
	}
	if Verify(salt, "", 3) {
		t.Fatal("bos nonce kabul edildi")
	}
	if Verify("baska", nonce, 3) {
		t.Fatal("farkli salt ile kabul edildi")
	}
}

func TestCookieRoundtrip(t *testing.T) {
	c := New(2, time.Minute, "ph", "secret", nil)
	value := c.makeCookie("1.2.3.4", "fp1")
	if !c.verifyCookie(value, "1.2.3.4", "fp1") {
		t.Fatal("gecerli cerez reddedildi")
	}
	if c.verifyCookie(value, "5.6.7.8", "fp1") {
		t.Fatal("cerez baska IP'de kabul edildi")
	}
	if c.verifyCookie(value, "1.2.3.4", "fp2") {
		t.Fatal("cerez baska parmak izinde kabul edildi")
	}
	if c.verifyCookie(value+"x", "1.2.3.4", "fp1") {
		t.Fatal("bozuk imza kabul edildi")
	}
}

func TestPassedFromRequest(t *testing.T) {
	c := New(2, time.Minute, "ph", "secret", nil)
	req := httptest.NewRequest("GET", "/", nil)
	req.AddCookie(&http.Cookie{Name: "ph", Value: c.makeCookie("1.2.3.4", "fp1")})
	if !c.Passed(req, "1.2.3.4", "fp1") {
		t.Fatal("cerez istekte dogrulanamadi")
	}
	if c.Passed(req, "9.9.9.9", "fp1") {
		t.Fatal("baska IP icin dogrulandi")
	}
}

func TestExemptPaths(t *testing.T) {
	c := New(2, time.Minute, "ph", "secret", []string{"/!api/", "/_"})
	if !c.Exempt("/!api/user/info") || !c.Exempt("/_scripts.js") {
		t.Fatal("muaf yol taninmadi")
	}
	if c.Exempt("/@user") {
		t.Fatal("muaf olmayan yol muaf sayildi")
	}
}

func TestRenderChallengePage(t *testing.T) {
	c := New(2, time.Minute, "ph", "secret", nil)
	req := httptest.NewRequest("GET", "/profil?x=1", nil)
	req.RemoteAddr = "203.0.113.5:1234"
	rec := httptest.NewRecorder()
	c.Handle(rec, req, "203.0.113.5", "fp")
	if rec.Code != http.StatusTooManyRequests {
		t.Fatalf("durum = %d", rec.Code)
	}
	body := rec.Body.String()
	if !strings.Contains(body, "phx_salt") || !strings.Contains(body, "crypto.subtle") {
		t.Fatal("challenge sayfasi beklenen icerigi tasimiyor")
	}
}
