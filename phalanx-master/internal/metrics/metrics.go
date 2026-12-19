// Package metrics, hafif ve bagimsiz metrik toplayicisi.
package metrics

import (
	"fmt"
	"runtime"
	"sort"
	"strings"
	"sync"
	"sync/atomic"
	"time"
)

// Metrics, proxy'nin anlik sayaclarini tutar.
type Metrics struct {
	Start time.Time

	Requests   atomic.Uint64
	Allowed    atomic.Uint64
	Blocked    atomic.Uint64
	Challenged atomic.Uint64
	Banned     atomic.Uint64
	Errors     atomic.Uint64

	BytesIn  atomic.Uint64
	BytesOut atomic.Uint64

	ActiveConnections atomic.Int64

	statuses [6]atomic.Uint64

	mu     sync.RWMutex
	policy map[string]*atomic.Uint64
}

// New yeni bir metrik seti olusturur.
func New() *Metrics {
	return &Metrics{Start: time.Now(), policy: map[string]*atomic.Uint64{}}
}

// Policy, politika bazli sayaci dondurur.
func (m *Metrics) Policy(name string) *atomic.Uint64 {
	m.mu.RLock()
	c, ok := m.policy[name]
	m.mu.RUnlock()
	if ok {
		return c
	}
	m.mu.Lock()
	defer m.mu.Unlock()
	if c, ok = m.policy[name]; !ok {
		c = &atomic.Uint64{}
		m.policy[name] = c
	}
	return c
}

// Status, HTTP durum kodunu sayar.
func (m *Metrics) Status(code int) {
	idx := code / 100
	if idx < 1 || idx > 5 {
		return
	}
	m.statuses[idx].Add(1)
}

// Snapshot, JSON icin anahtar/deger ozetini dondurur.
func (m *Metrics) Snapshot() map[string]any {
	uptime := time.Since(m.Start)
	out := map[string]any{
		"uptime_seconds":     int64(uptime.Seconds()),
		"requests_total":     m.Requests.Load(),
		"allowed_total":      m.Allowed.Load(),
		"blocked_total":      m.Blocked.Load(),
		"challenged_total":   m.Challenged.Load(),
		"banned_total":       m.Banned.Load(),
		"errors_total":       m.Errors.Load(),
		"bytes_in_total":     m.BytesIn.Load(),
		"bytes_out_total":    m.BytesOut.Load(),
		"active_connections": m.ActiveConnections.Load(),
		"goroutines":         runtime.NumGoroutine(),
		"status_codes": map[string]uint64{
			"1xx": m.statuses[1].Load(),
			"2xx": m.statuses[2].Load(),
			"3xx": m.statuses[3].Load(),
			"4xx": m.statuses[4].Load(),
			"5xx": m.statuses[5].Load(),
		},
	}
	m.mu.RLock()
	policies := map[string]uint64{}
	for name, counter := range m.policy {
		policies[name] = counter.Load()
	}
	m.mu.RUnlock()
	out["policies"] = policies
	return out
}

// Prometheus, Prometheus uyumlu metin formati uretir.
func (m *Metrics) Prometheus() string {
	var sb strings.Builder
	line := func(name, help, kind string, value uint64) {
		fmt.Fprintf(&sb, "# HELP %s %s\n# TYPE %s %s\n%s %d\n", name, help, name, kind, name, value)
	}
	line("phalanx_requests_total", "Toplam istek", "counter", m.Requests.Load())
	line("phalanx_allowed_total", "Gecen istek", "counter", m.Allowed.Load())
	line("phalanx_blocked_total", "Engellenen istek", "counter", m.Blocked.Load())
	line("phalanx_challenged_total", "Challenge gosterilen istek", "counter", m.Challenged.Load())
	line("phalanx_banned_total", "Banlanan istek", "counter", m.Banned.Load())
	line("phalanx_errors_total", "Hata", "counter", m.Errors.Load())
	line("phalanx_bytes_in_total", "Gelen bayt", "counter", m.BytesIn.Load())
	line("phalanx_bytes_out_total", "Giden bayt", "counter", m.BytesOut.Load())
	fmt.Fprintf(&sb, "# HELP phalanx_active_connections Aktif baglanti\n# TYPE phalanx_active_connections gauge\nphalanx_active_connections %d\n", m.ActiveConnections.Load())
	fmt.Fprintf(&sb, "# HELP phalanx_uptime_seconds Calisma suresi\n# TYPE phalanx_uptime_seconds gauge\nphalanx_uptime_seconds %d\n", int64(time.Since(m.Start).Seconds()))

	m.mu.RLock()
	names := make([]string, 0, len(m.policy))
	for name := range m.policy {
		names = append(names, name)
	}
	sort.Strings(names)
	fmt.Fprintf(&sb, "# HELP phalanx_policy_hits_total Politika bazli istek\n# TYPE phalanx_policy_hits_total counter\n")
	for _, name := range names {
		fmt.Fprintf(&sb, "phalanx_policy_hits_total{policy=%q} %d\n", name, m.policy[name].Load())
	}
	m.mu.RUnlock()
	return sb.String()
}
