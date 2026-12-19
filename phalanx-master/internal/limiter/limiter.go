// Package limiter, uç nokta bazli anahtar/deger hiz sinirlama saglar.
package limiter

import (
	"strings"
	"time"
)

// Limiter, bir anahtar icin istegin izinli olup olmadigina karar verir.
type Limiter interface {
	// Allow, anahtardan rate (istek/sn) hizinda burst kapasiteli
	// bir kova tuketir. remaining kalan kapasitedir.
	Allow(key string, rate float64, burst int) (allowed bool, remaining int)
	Close() error
}

// Policy, bir yol grubu icin hiz siniri tanimidir.
type Policy struct {
	Name    string
	Paths   []string
	Rate    float64
	Burst   int
	Penalty float64
}

// Matcher, istek yoluna gore uygun politikayi secer.
type Matcher struct {
	policies     []Policy
	defaultRate  float64
	defaultBurst int
}

// NewMatcher yeni bir politika eslestirici olusturur.
func NewMatcher(policies []Policy, defaultRate float64, defaultBurst int) *Matcher {
	return &Matcher{policies: policies, defaultRate: defaultRate, defaultBurst: defaultBurst}
}

// Match, yol icin politikayi dondurur. Eslesme yoksa varsayilan politika.
func (m *Matcher) Match(path string) Policy {
	for _, p := range m.policies {
		for _, prefix := range p.Paths {
			if strings.HasPrefix(path, prefix) {
				return p
			}
		}
	}
	return Policy{Name: "default", Rate: m.defaultRate, Burst: m.defaultBurst}
}

// Key, parcalari iki nokta ile birlestirerek limit anahtari uretir.
func Key(parts ...string) string {
	return strings.Join(parts, ":")
}

// Window, sabit pencere yardimi: pencere kimligi.
func Window(now time.Time, size time.Duration) int64 {
	return now.UnixNano() / int64(size)
}
