package proxy

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"phalanx/internal/botverify"
	"phalanx/internal/challenge"
	"phalanx/internal/config"
	"phalanx/internal/guard"
	"phalanx/internal/limiter"
	"phalanx/internal/metrics"
	"phalanx/internal/netutil"
)

func baseConfig(upstream string) *config.Config {
	cfg := config.Default()
	cfg.Upstream = upstream
	cfg.Whitelist = []string{}
	cfg.TrustedProxies = []string{"10.0.0.0/8"}
	cfg.Challenge.Enabled = false
	cfg.Jail.Enabled = false
	cfg.RateLimit.DefaultRate = 1000
	cfg.RateLimit.DefaultBurst = 1000
	cfg.RateLimit.Policies = nil
	return cfg
}

func newShield(t *testing.T, cfg *config.Config) *Shield {
	t.Helper()
	resolver, err := netutil.New(cfg.TrustedProxies, cfg.RealIPHeaders)
	if err != nil {
		t.Fatal(err)
	}
	whitelist, err := netutil.NewList(cfg.Whitelist)
	if err != nil {
		t.Fatal(err)
	}
	score := guard.NewScore(cfg.Scoring.DecayHalfLife)
	t.Cleanup(score.Close)
	jail := guard.NewJail(cfg.Jail.Levels, time.Hour)
	t.Cleanup(jail.Close)
	lim := limiter.NewMemory(time.Minute)
	t.Cleanup(func() { lim.Close() })
	challenger := challenge.New(cfg.Challenge.Difficulty, cfg.Challenge.TTL, cfg.Challenge.CookieName, cfg.Challenge.Secret, cfg.Challenge.ExemptPaths)
	shield, err := New(cfg, resolver, whitelist, lim, score, jail, challenger, metrics.New(), botverify.New(cfg.VerifiedBots))
	if err != nil {
		t.Fatal(err)
	}
	return shield
}

func newUpstream(t *testing.T, seen *http.Header) *httptest.Server {
	t.Helper()
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if seen != nil {
			*seen = r.Header.Clone()
		}
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte("upstream-ok"))
	}))
	t.Cleanup(server.Close)
	return server
}

func TestForwardsAndSanitizesSpoofedHeaders(t *testing.T) {
	var seen http.Header
	upstream := newUpstream(t, &seen)
	shield := newShield(t, baseConfig(upstream.URL))

	req := httptest.NewRequest("GET", "/hello", nil)
	req.RemoteAddr = "203.0.113.7:1111"
	req.Header.Set("CF-Connecting-IP", "6.6.6.6")
	req.Header.Set("X-Forwarded-For", "7.7.7.7")
	rec := httptest.NewRecorder()
	shield.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK || rec.Body.String() != "upstream-ok" {
		t.Fatalf("yanit: %d %q", rec.Code, rec.Body.String())
	}
	if got := seen.Get("X-Forwarded-For"); got != "203.0.113.7" {
		t.Fatalf("X-Forwarded-For = %q", got)
	}
	if got := seen.Get("X-Real-IP"); got != "203.0.113.7" {
		t.Fatalf("X-Real-IP = %q", got)
	}
	if got := seen.Get("CF-Connecting-IP"); got != "" {
		t.Fatalf("sahte CF basligi iletildi: %q", got)
	}
}

func TestTrustedProxyHeaderForwarded(t *testing.T) {
	var seen http.Header
	upstream := newUpstream(t, &seen)
	shield := newShield(t, baseConfig(upstream.URL))

	req := httptest.NewRequest("GET", "/hello", nil)
	req.RemoteAddr = "10.1.2.3:5555"
	req.Header.Set("CF-Connecting-IP", "1.2.3.4")
	rec := httptest.NewRecorder()
	shield.ServeHTTP(rec, req)

	if got := seen.Get("X-Forwarded-For"); got != "1.2.3.4" {
		t.Fatalf("guvenilir proxy IP'si iletilmedi: %q", got)
	}
}

func TestRateLimitBlocks(t *testing.T) {
	upstream := newUpstream(t, nil)
	cfg := baseConfig(upstream.URL)
	cfg.RateLimit.DefaultRate = 0.001
	cfg.RateLimit.DefaultBurst = 2
	shield := newShield(t, cfg)

	do := func() int {
		req := httptest.NewRequest("GET", "/x", nil)
		req.RemoteAddr = "203.0.113.9:1111"
		rec := httptest.NewRecorder()
		shield.ServeHTTP(rec, req)
		return rec.Code
	}
	if code := do(); code != http.StatusOK {
		t.Fatalf("1. istek = %d", code)
	}
	if code := do(); code != http.StatusOK {
		t.Fatalf("2. istek = %d", code)
	}
	if code := do(); code != http.StatusTooManyRequests {
		t.Fatalf("3. istek = %d (429 bekleniyordu)", code)
	}
}

func TestWhitelistAlwaysAllowed(t *testing.T) {
	upstream := newUpstream(t, nil)
	cfg := baseConfig(upstream.URL)
	cfg.Whitelist = []string{"127.0.0.1"}
	cfg.RateLimit.DefaultRate = 0.001
	cfg.RateLimit.DefaultBurst = 1
	shield := newShield(t, cfg)

	for i := 0; i < 4; i++ {
		req := httptest.NewRequest("GET", "/x", nil)
		req.RemoteAddr = "127.0.0.1:9999"
		rec := httptest.NewRecorder()
		shield.ServeHTTP(rec, req)
		if rec.Code != http.StatusOK {
			t.Fatalf("%d. istek = %d", i+1, rec.Code)
		}
	}
}

func TestBodyLimit(t *testing.T) {
	upstream := newUpstream(t, nil)
	cfg := baseConfig(upstream.URL)
	cfg.Body.MaxBytes = 10
	shield := newShield(t, cfg)

	req := httptest.NewRequest("POST", "/x", strings.NewReader("0123456789ABC"))
	req.RemoteAddr = "203.0.113.9:1111"
	rec := httptest.NewRecorder()
	shield.ServeHTTP(rec, req)
	if rec.Code != http.StatusRequestEntityTooLarge {
		t.Fatalf("durum = %d (413 bekleniyordu)", rec.Code)
	}
}

func TestChallengeAfterPenalty(t *testing.T) {
	upstream := newUpstream(t, nil)
	cfg := baseConfig(upstream.URL)
	cfg.Challenge.Enabled = true
	cfg.Challenge.Difficulty = 2
	cfg.Challenge.Secret = "test-secret"
	cfg.Challenge.ExemptPaths = nil
	cfg.RateLimit.DefaultRate = 0.001
	cfg.RateLimit.DefaultBurst = 1
	cfg.Scoring.StrikePoints = 50
	cfg.Scoring.ChallengeThreshold = 40
	shield := newShield(t, cfg)

	first := httptest.NewRequest("GET", "/x", nil)
	first.RemoteAddr = "203.0.113.9:1111"
	shield.ServeHTTP(httptest.NewRecorder(), first)

	second := httptest.NewRequest("GET", "/x", nil)
	second.RemoteAddr = "203.0.113.9:1111"
	rec := httptest.NewRecorder()
	shield.ServeHTTP(rec, second)
	if rec.Code != http.StatusTooManyRequests {
		t.Fatalf("durum = %d", rec.Code)
	}
	if !strings.Contains(rec.Body.String(), "phx_salt") {
		t.Fatal("challenge sayfasi donmedi")
	}
}

func TestBanAfterThreshold(t *testing.T) {
	upstream := newUpstream(t, nil)
	cfg := baseConfig(upstream.URL)
	cfg.Jail.Enabled = true
	cfg.RateLimit.DefaultRate = 0.001
	cfg.RateLimit.DefaultBurst = 1
	cfg.Scoring.StrikePoints = 60
	cfg.Scoring.BanThreshold = 100
	shield := newShield(t, cfg)

	do := func() int {
		req := httptest.NewRequest("GET", "/x", nil)
		req.RemoteAddr = "198.51.100.3:1111"
		rec := httptest.NewRecorder()
		shield.ServeHTTP(rec, req)
		return rec.Code
	}
	do()         // 1. istek gecer
	do()         // 2. istek limit asar -> 60 puan
	code := do() // 3. istek -> 120 puan -> ban
	if code != http.StatusForbidden {
		t.Fatalf("ban durumu = %d", code)
	}
	// Ban sonrasi tum istekler engellenmeli
	req := httptest.NewRequest("GET", "/x", nil)
	req.RemoteAddr = "198.51.100.3:1111"
	rec := httptest.NewRecorder()
	shield.ServeHTTP(rec, req)
	if rec.Code != http.StatusForbidden {
		t.Fatalf("ban sonrasi durum = %d", rec.Code)
	}
}
