// Package proxy, L7 DDoS korumali ters vekil sunucuyu uygular.
package proxy

import (
	"bufio"
	"context"
	"errors"
	"fmt"
	"log"
	"math"
	"net"
	"net/http"
	"net/http/httputil"
	"net/url"
	"strconv"
	"strings"
	"sync"
	"time"

	"phalanx/internal/botverify"
	"phalanx/internal/challenge"
	"phalanx/internal/config"
	"phalanx/internal/guard"
	"phalanx/internal/limiter"
	"phalanx/internal/metrics"
	"phalanx/internal/netutil"
)

type ctxKey int

const ipKey ctxKey = 0

// Shield, korumali ters vekil sunucudur.
type Shield struct {
	cfg        *config.Config
	resolver   *netutil.Resolver
	whitelist  *netutil.List
	matcher    *limiter.Matcher
	limiter    limiter.Limiter
	score      *guard.Score
	jail       *guard.Jail
	challenger *challenge.Challenger
	metrics    *metrics.Metrics
	bots       *botverify.Verifier
	reverse    *httputil.ReverseProxy

	wsMu    sync.Mutex
	wsConns map[string]int
}

// New, yapilandirmadan bir Shield olusturur.
func New(
	cfg *config.Config,
	resolver *netutil.Resolver,
	whitelist *netutil.List,
	lim limiter.Limiter,
	score *guard.Score,
	jail *guard.Jail,
	challenger *challenge.Challenger,
	m *metrics.Metrics,
	bots *botverify.Verifier,
) (*Shield, error) {
	target, err := url.Parse(cfg.Upstream)
	if err != nil {
		return nil, fmt.Errorf("upstream gecersiz: %w", err)
	}
	if target.Scheme == "" || target.Host == "" {
		return nil, fmt.Errorf("upstream scheme ve host icermeli: %s", cfg.Upstream)
	}

	policies := make([]limiter.Policy, 0, len(cfg.RateLimit.Policies))
	for _, p := range cfg.RateLimit.Policies {
		policies = append(policies, limiter.Policy{
			Name: p.Name, Paths: p.Paths, Rate: p.Rate, Burst: p.Burst, Penalty: p.Penalty,
		})
	}

	s := &Shield{
		cfg:        cfg,
		resolver:   resolver,
		whitelist:  whitelist,
		matcher:    limiter.NewMatcher(policies, cfg.RateLimit.DefaultRate, cfg.RateLimit.DefaultBurst),
		limiter:    lim,
		score:      score,
		jail:       jail,
		challenger: challenger,
		metrics:    m,
		bots:       bots,
		wsConns:    map[string]int{},
	}

	transport := &http.Transport{
		Proxy: http.ProxyFromEnvironment,
		DialContext: (&net.Dialer{
			Timeout:   5 * time.Second,
			KeepAlive: 30 * time.Second,
		}).DialContext,
		ForceAttemptHTTP2:   true,
		MaxIdleConns:        256,
		MaxIdleConnsPerHost: 64,
		IdleConnTimeout:     90 * time.Second,
		TLSHandshakeTimeout: 5 * time.Second,
	}

	s.reverse = &httputil.ReverseProxy{
		Transport: transport,
		Rewrite: func(pr *httputil.ProxyRequest) {
			pr.SetURL(target)
			pr.Out.Host = pr.In.Host
			pr.SetXForwarded()
			if ip, ok := pr.In.Context().Value(ipKey).(string); ok {
				pr.Out.Header.Set("X-Forwarded-For", ip)
				pr.Out.Header.Set("X-Real-IP", ip)
			}
			pr.Out.Header.Del("CF-Connecting-IP")
			pr.Out.Header.Del("True-Client-IP")
		},
		ErrorHandler: func(w http.ResponseWriter, r *http.Request, err error) {
			s.metrics.Errors.Add(1)
			log.Printf("upstream hatasi: %s %s: %v", r.Method, r.URL.Path, err)
			http.Error(w, "upstream hatasi", http.StatusBadGateway)
		},
	}
	return s, nil
}

// ServeHTTP, koruma katmanlarindan gecirerek istegi vekillendirir.
func (s *Shield) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	s.metrics.Requests.Add(1)
	rec := &responseRecorder{ResponseWriter: w, status: http.StatusOK}

	if r.ContentLength > 0 {
		s.metrics.BytesIn.Add(uint64(r.ContentLength))
	}
	defer func() {
		s.metrics.BytesOut.Add(uint64(rec.bytes))
		s.metrics.Status(rec.status)
	}()

	maxBody := s.maxBody(r.URL.Path)
	if r.ContentLength > maxBody {
		s.metrics.Blocked.Add(1)
		writeBlock(rec, http.StatusRequestEntityTooLarge, "Istek cok buyuk",
			"Gonderdigin veri izin verilen boyutu asiyor.", 0)
		return
	}
	if r.Body != nil {
		r.Body = http.MaxBytesReader(rec, r.Body, maxBody)
	}

	ip := s.resolver.ClientIP(r)
	ipStr := ip.String()
	r = r.WithContext(context.WithValue(r.Context(), ipKey, ipStr))

	if s.whitelist.Contains(ip) {
		s.metrics.Allowed.Add(1)
		s.reverse.ServeHTTP(rec, r)
		return
	}

	fp := guard.Fingerprint(ipStr, r.Header, cookieValue(r, "auth_session"), r.Header.Get("Authorization"))
	fpKey := "fp:" + fp
	ipKeyName := "ip:" + ipStr

	if banned, remaining := s.jail.Banned(fpKey); banned {
		s.metrics.Banned.Add(1)
		s.metrics.Blocked.Add(1)
		writeBlock(rec, http.StatusForbidden, "Gecici olarak engellendin",
			"Cok fazla istek nedeniyle kisa sureli engel uygulandi. Sure dolunca otomatik acilir.", remaining)
		return
	}
	if banned, remaining := s.jail.Banned(ipKeyName); banned {
		s.metrics.Banned.Add(1)
		s.metrics.Blocked.Add(1)
		writeBlock(rec, http.StatusForbidden, "Gecici olarak engellendin",
			"Ag adresin cok fazla istek nedeniyle kisa sureli engellendi.", remaining)
		return
	}

	ua := r.Header.Get("User-Agent")
	if _, claimed := s.bots.ClaimedBot(ua); claimed {
		if s.bots.Verified(ua, ip) {
			s.metrics.Allowed.Add(1)
			s.reverse.ServeHTTP(rec, r)
			return
		}
		s.metrics.Blocked.Add(1)
		log.Printf("sahte bot UA engellendi: ip=%s ua=%q", ipStr, guard.HeaderSummary(r.Header))
		writeBlock(rec, http.StatusForbidden, "Erisim reddedildi", "Bot kimligin dogrulanamadi.", 0)
		return
	}

	isUpgrade := isWebsocketUpgrade(r)
	policy := s.matcher.Match(r.URL.Path)
	s.metrics.Policy(policy.Name).Add(1)

	if isUpgrade {
		if !s.acquireWS(ipStr) {
			s.metrics.Blocked.Add(1)
			writeBlock(rec, http.StatusTooManyRequests, "Cok fazla baglanti",
				"Ayni ag adresinden ayni anda acilabilecek baglanti sayisi asildi.", time.Minute)
			return
		}
		defer s.releaseWS(ipStr)
	}

	allowed, remaining := s.limiter.Allow("p:"+policy.Name+":"+fp, policy.Rate, policy.Burst)
	setLimitHeaders(rec.Header(), policy.Burst, remaining)
	if !allowed {
		s.onExceeded(rec, r, ipStr, fp)
		return
	}

	if s.needsChallenge(r, fp) && !s.challenger.Passed(r, ipStr, fp) {
		s.metrics.Challenged.Add(1)
		s.challenger.Handle(rec, r, ipStr, fp)
		return
	}

	s.metrics.Allowed.Add(1)
	s.reverse.ServeHTTP(rec, r)
}

func (s *Shield) onExceeded(w http.ResponseWriter, r *http.Request, ipStr, fp string) {
	policy := s.matcher.Match(r.URL.Path)
	points := policy.Penalty
	if points <= 0 {
		points = s.cfg.Scoring.StrikePoints
	}
	fpScore := s.score.Add("fp:"+fp, points)
	ipScore := s.score.Add("ip:"+ipStr, points)
	s.metrics.Blocked.Add(1)

	if s.cfg.Jail.Enabled && (fpScore >= s.cfg.Scoring.BanThreshold || ipScore >= s.cfg.Scoring.BanThreshold*2) {
		duration, level := s.jail.Strike("fp:" + fp)
		if ipScore >= s.cfg.Scoring.BanThreshold*2 {
			s.jail.Strike("ip:" + ipStr)
		}
		s.metrics.Banned.Add(1)
		log.Printf("ban: ip=%s fp=%s seviye=%d sure=%s", ipStr, fp, level, duration)
		writeBlock(w, http.StatusForbidden, "Gecici olarak engellendin",
			"Hiz limiti asildi. Kisa bir sure sonra otomatik olarak tekrar deneyebilirsin.", duration)
		return
	}

	if s.cfg.Challenge.Enabled && s.challenger != nil && !s.challenger.Exempt(r.URL.Path) && fpScore >= s.cfg.Scoring.ChallengeThreshold {
		s.metrics.Challenged.Add(1)
		s.challenger.Handle(w, r, ipStr, fp)
		return
	}

	writeBlock(w, http.StatusTooManyRequests, "Cok fazla istek",
		"Biraz yavaslarsan tekrar deneyebilirsin.", time.Second*2)
}

func (s *Shield) needsChallenge(r *http.Request, fp string) bool {
	if !s.cfg.Challenge.Enabled || s.challenger == nil {
		return false
	}
	if s.challenger.Exempt(r.URL.Path) {
		return false
	}
	return s.score.Get("fp:"+fp) >= s.cfg.Scoring.ChallengeThreshold
}

func (s *Shield) maxBody(path string) int64 {
	for _, p := range s.cfg.RateLimit.Policies {
		if p.Name != "upload" {
			continue
		}
		for _, prefix := range p.Paths {
			if strings.HasPrefix(path, prefix) {
				return s.cfg.Body.UploadMaxBytes
			}
		}
	}
	return s.cfg.Body.MaxBytes
}

func (s *Shield) acquireWS(ip string) bool {
	s.wsMu.Lock()
	defer s.wsMu.Unlock()
	if s.wsConns[ip] >= s.cfg.Websocket.MaxConnectionsPerIP {
		return false
	}
	s.wsConns[ip]++
	s.metrics.ActiveConnections.Add(1)
	return true
}

func (s *Shield) releaseWS(ip string) {
	s.wsMu.Lock()
	defer s.wsMu.Unlock()
	if s.wsConns[ip] > 1 {
		s.wsConns[ip]--
	} else {
		delete(s.wsConns, ip)
	}
	s.metrics.ActiveConnections.Add(-1)
}

func isWebsocketUpgrade(r *http.Request) bool {
	return strings.EqualFold(r.Header.Get("Upgrade"), "websocket") ||
		strings.Contains(strings.ToLower(r.Header.Get("Connection")), "upgrade")
}

func cookieValue(r *http.Request, name string) string {
	if c, err := r.Cookie(name); err == nil {
		return c.Value
	}
	return ""
}

func setLimitHeaders(h http.Header, limit, remaining int) {
	h.Set("X-RateLimit-Limit", strconv.Itoa(limit))
	if remaining < 0 {
		remaining = 0
	}
	h.Set("X-RateLimit-Remaining", strconv.Itoa(remaining))
}

func writeBlock(w http.ResponseWriter, status int, title, text string, retry time.Duration) {
	if retry > 0 {
		w.Header().Set("Retry-After", strconv.Itoa(int(math.Ceil(retry.Seconds()))))
	}
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(status)
	_, _ = fmt.Fprintf(w, `<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>%s</title></head>
<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#131210;color:#f4f1ea;font-family:system-ui,sans-serif">
<div style="max-width:24rem;padding:2rem;text-align:center">
<h1 style="font-size:1.2rem;margin:0 0 .5rem">%s</h1>
<p style="opacity:.75;line-height:1.5">%s</p>
</div></body></html>`, title, title, text)
}

// responseRecorder, durum kodu ve bayt sayaci tutar; hijack/flush destekler.
type responseRecorder struct {
	http.ResponseWriter
	status int
	bytes  int64
	wrote  bool
}

func (r *responseRecorder) WriteHeader(code int) {
	if !r.wrote {
		r.status = code
		r.wrote = true
	}
	r.ResponseWriter.WriteHeader(code)
}

func (r *responseRecorder) Write(b []byte) (int, error) {
	if !r.wrote {
		r.wrote = true
	}
	n, err := r.ResponseWriter.Write(b)
	r.bytes += int64(n)
	return n, err
}

func (r *responseRecorder) Flush() {
	if f, ok := r.ResponseWriter.(http.Flusher); ok {
		f.Flush()
	}
}

func (r *responseRecorder) Hijack() (net.Conn, *bufio.ReadWriter, error) {
	if hj, ok := r.ResponseWriter.(http.Hijacker); ok {
		return hj.Hijack()
	}
	return nil, nil, errors.New("hijack desteklenmiyor")
}

func (r *responseRecorder) Unwrap() http.ResponseWriter {
	return r.ResponseWriter
}
