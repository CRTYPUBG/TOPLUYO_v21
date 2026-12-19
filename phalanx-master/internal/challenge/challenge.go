// Package challenge, hafif bir Proof-of-Work (PoW) dogrulama katmani sunar.
package challenge

import (
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/base64"
	"encoding/hex"
	"fmt"
	"html"
	"net"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"time"
)

// Challenger, imzali cerez tabanli PoW challenge uretir ve dogrular.
type Challenger struct {
	Difficulty  int
	TTL         time.Duration
	CookieName  string
	secret      []byte
	ExemptPaths []string
}

// New yeni bir Challenger olusturur.
func New(difficulty int, ttl time.Duration, cookieName, secret string, exemptPaths []string) *Challenger {
	if difficulty < 1 {
		difficulty = 3
	}
	if ttl <= 0 {
		ttl = 30 * time.Minute
	}
	if cookieName == "" {
		cookieName = "phalanx_pass"
	}
	return &Challenger{
		Difficulty:  difficulty,
		TTL:         ttl,
		CookieName:  cookieName,
		secret:      []byte(secret),
		ExemptPaths: exemptPaths,
	}
}

// Exempt, yolun challenge'dan muaf olup olmadigina bakar.
func (c *Challenger) Exempt(path string) bool {
	for _, p := range c.ExemptPaths {
		if strings.HasPrefix(path, p) {
			return true
		}
	}
	return false
}

// Passed, istemcinin gecerli bir challenge cerezi tasiyip tasimadigina bakar.
func (c *Challenger) Passed(req *http.Request, ip, fingerprint string) bool {
	cookie, err := req.Cookie(c.CookieName)
	if err != nil || cookie.Value == "" {
		return false
	}
	return c.verifyCookie(cookie.Value, ip, fingerprint)
}

func (c *Challenger) bind(ip, fingerprint string) string {
	sum := sha256.Sum256([]byte(ip + "|" + fingerprint))
	return hex.EncodeToString(sum[:8])
}

func (c *Challenger) sign(payload string) string {
	mac := hmac.New(sha256.New, c.secret)
	mac.Write([]byte(payload))
	return hex.EncodeToString(mac.Sum(nil)[:16])
}

func (c *Challenger) verifyCookie(value, ip, fingerprint string) bool {
	parts := strings.Split(value, ".")
	if len(parts) != 2 {
		return false
	}
	payload, sig := parts[0], parts[1]
	if !hmac.Equal([]byte(sig), []byte(c.sign(payload))) {
		return false
	}
	raw, err := base64.RawURLEncoding.DecodeString(payload)
	if err != nil {
		return false
	}
	fields := strings.Split(string(raw), ":")
	if len(fields) != 2 {
		return false
	}
	expiry, err := strconv.ParseInt(fields[0], 10, 64)
	if err != nil || time.Now().Unix() > expiry {
		return false
	}
	if subtle.ConstantTimeCompare([]byte(fields[1]), []byte(c.bind(ip, fingerprint))) != 1 {
		return false
	}
	return true
}

func (c *Challenger) makeCookie(ip, fingerprint string) string {
	expiry := time.Now().Add(c.TTL).Unix()
	payload := base64.RawURLEncoding.EncodeToString([]byte(fmt.Sprintf("%d:%s", expiry, c.bind(ip, fingerprint))))
	return payload + "." + c.sign(payload)
}

// Handle, challenge akisini yonetir. true donerse istek tamamlanmistir
// (challenge gosterildi ya da cozum kabul edilip yonlendirildi).
func (c *Challenger) Handle(w http.ResponseWriter, req *http.Request, ip, fingerprint string) bool {
	q := req.URL.Query()
	if q.Get("phx_nonce") != "" {
		if c.handleSolution(w, req, ip, fingerprint, q) {
			return true
		}
	}
	c.render(w, req, ip, fingerprint)
	return true
}

func (c *Challenger) handleSolution(w http.ResponseWriter, req *http.Request, ip, fingerprint string, q url.Values) bool {
	salt := q.Get("phx_salt")
	sig := q.Get("phx_sig")
	nonce := q.Get("phx_nonce")
	expiry, err := strconv.ParseInt(q.Get("phx_exp"), 10, 64)
	if err != nil || time.Now().Unix() > expiry {
		return false
	}
	if !hmac.Equal([]byte(sig), []byte(c.sign(fmt.Sprintf("%s:%d:%s", salt, c.Difficulty, c.bind(ip, fingerprint))))) {
		return false
	}
	if !Verify(salt, nonce, c.Difficulty) {
		return false
	}
	cookie := &http.Cookie{
		Name:     c.CookieName,
		Value:    c.makeCookie(ip, fingerprint),
		Path:     "/",
		MaxAge:   int(c.TTL.Seconds()),
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
		Secure:   req.TLS != nil || strings.EqualFold(req.Header.Get("X-Forwarded-Proto"), "https"),
	}
	http.SetCookie(w, cookie)

	// Open redirect korumasi: backslash'leri '/'a normalize et
	// (tarayicilar "\\"yi '/' gibi yorumlar), hedefi URL olarak
	// ayristir ve yalnizca host/scheme'i olmayan (yerel) yollarin
	// "path[?query]" kismini yeniden kurarak yonlendir.
	rawTarget := strings.ReplaceAll(q.Get("phx_to"), "\\", "/")
	target := "/"
	if parsed, err := url.Parse(rawTarget); err == nil && parsed.Scheme == "" && parsed.Host == "" && strings.HasPrefix(parsed.Path, "/") && !strings.HasPrefix(parsed.Path, "//") {
		target = parsed.Path
		if parsed.RawQuery != "" {
			target += "?" + parsed.RawQuery
		}
	}
	http.Redirect(w, req, target, http.StatusSeeOther)
	return true
}

// Verify, sha256(salt+nonce) degerinin difficulty adet bas sifir hex
// icerdigini dogrular.
func Verify(salt, nonce string, difficulty int) bool {
	if nonce == "" || len(nonce) > 64 {
		return false
	}
	sum := sha256.Sum256([]byte(salt + nonce))
	encoded := hex.EncodeToString(sum[:])
	return strings.HasPrefix(encoded, strings.Repeat("0", difficulty))
}

func (c *Challenger) render(w http.ResponseWriter, req *http.Request, ip, fingerprint string) {
	saltBytes := make([]byte, 16)
	_, _ = rand.Read(saltBytes)
	salt := hex.EncodeToString(saltBytes)
	expiry := time.Now().Add(10 * time.Minute).Unix()
	sig := c.sign(fmt.Sprintf("%s:%d:%s", salt, c.Difficulty, c.bind(ip, fingerprint)))

	to := req.URL.Path
	if req.URL.RawQuery != "" {
		to += "?" + stripChallengeParams(req.URL.RawQuery)
	}

	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(http.StatusTooManyRequests)

	page := strings.NewReplacer(
		"{{SALT}}", html.EscapeString(salt),
		"{{SIG}}", html.EscapeString(sig),
		"{{EXP}}", strconv.FormatInt(expiry, 10),
		"{{TO}}", html.EscapeString(to),
		"{{DIFF}}", strconv.Itoa(c.Difficulty),
	).Replace(challengePage)
	_, _ = w.Write([]byte(page))
}

func stripChallengeParams(rawQuery string) string {
	values, err := url.ParseQuery(rawQuery)
	if err != nil {
		return ""
	}
	for key := range values {
		if strings.HasPrefix(key, "phx_") {
			values.Del(key)
		}
	}
	return values.Encode()
}

// IPString, net.IP'yi temiz metne cevirir.
func IPString(ip net.IP) string {
	if ip == nil {
		return ""
	}
	return ip.String()
}

const challengePage = `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Guvenlik dogrulamasi</title>
<style>
  :root { color-scheme: light dark; }
  body { margin:0; min-height:100vh; display:flex; align-items:center; justify-content:center;
         font-family: system-ui, sans-serif; background:#131210; color:#f4f1ea; }
  .box { max-width: 26rem; padding: 2rem; text-align: center; }
  h1 { font-size: 1.2rem; margin: 0 0 .5rem; }
  p  { opacity: .75; font-size: .95rem; line-height: 1.5; }
  .bar { height: .4rem; border-radius: 1rem; background:#8883; overflow: hidden; margin-top: 1.2rem; }
  .bar > i { display:block; height:100%; width:0%; background:#F2B233; transition: width .2s; }
  .tries { opacity:.5; font-size:.8rem; margin-top:.6rem; }
</style>
</head>
<body>
<div class="box">
  <h1>Kisa bir guvenlik dogrulamasi</h1>
  <p>Siteyi yogun trafikten koruyoruz. Tarayicin kisa bir matematik bulmacasini cozuyor, bu birkac saniye surer ve sayfa otomatik devam eder.</p>
  <div class="bar"><i id="progress"></i></div>
  <div class="tries" id="tries">0 deneme</div>
  <noscript><p>JavaScript kapali gorunuyor. Lutfen JavaScript'i acip sayfayi yenile.</p></noscript>
</div>
<script>
(function(){
  var salt = "{{SALT}}", sig = "{{SIG}}", exp = "{{EXP}}", to = "{{TO}}", diff = {{DIFF}};
  var prefix = new Array(diff + 1).join("0");
  var tries = 0;
  var progress = document.getElementById("progress");
  var triesEl = document.getElementById("tries");
  async function digest(data){
    var buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(data));
    return Array.from(new Uint8Array(buf)).map(function(b){ return b.toString(16).padStart(2,"0") }).join("");
  }
  async function work(){
    while(true){
      var nonce = Math.random().toString(16).slice(2) + Date.now().toString(16);
      var hash = await digest(salt + nonce);
      tries++;
      if(tries % 250 === 0){
        triesEl.textContent = tries + " deneme";
        progress.style.width = Math.min(95, (tries / (1 << (diff * 4)) * 100)).toFixed(1) + "%";
        await new Promise(function(r){ setTimeout(r, 0) });
      }
      if(hash.startsWith(prefix)){
        progress.style.width = "100%";
        location.replace(location.pathname + "?phx_salt=" + encodeURIComponent(salt)
          + "&phx_sig=" + encodeURIComponent(sig)
          + "&phx_exp=" + encodeURIComponent(exp)
          + "&phx_nonce=" + encodeURIComponent(nonce)
          + "&phx_to=" + encodeURIComponent(to));
        return;
      }
    }
  }
  work();
})();
</script>
</body>
</html>`
