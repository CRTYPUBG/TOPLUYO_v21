// Package botverify, arama motoru botlarini ters DNS ile dogrular.
package botverify

import (
	"context"
	"net"
	"strings"
	"sync"
	"time"
)

type cacheEntry struct {
	verified bool
	expires  time.Time
}

// Verifier, UA'da gecen bot adlarini ters DNS + ileri dogrulama ile kontrol eder.
type Verifier struct {
	rules map[string][]string
	mu    sync.Mutex
	cache map[string]cacheEntry
	ttl   time.Duration
}

// New, bot kurallariyla bir dogrulayici olusturur (ornek: googlebot: ["googlebot.com","google.com"]).
func New(rules map[string][]string) *Verifier {
	normalized := map[string][]string{}
	for name, suffixes := range rules {
		normalized[strings.ToLower(name)] = suffixes
	}
	return &Verifier{rules: normalized, cache: map[string]cacheEntry{}, ttl: 30 * time.Minute}
}

// ClaimedBot, UA'nin hangi botu iddia ettigini dondurur.
func (v *Verifier) ClaimedBot(ua string) (string, bool) {
	lower := strings.ToLower(ua)
	for name := range v.rules {
		if strings.Contains(lower, name) {
			return name, true
		}
	}
	return "", false
}

// Verified, bot iddiasini ters DNS ve ileri DNS ile dogrular.
func (v *Verifier) Verified(ua string, ip net.IP) bool {
	name, claimed := v.ClaimedBot(ua)
	if !claimed || ip == nil {
		return false
	}
	suffixes := v.rules[name]
	cacheKey := name + "|" + ip.String()

	v.mu.Lock()
	entry, ok := v.cache[cacheKey]
	v.mu.Unlock()
	if ok && time.Now().Before(entry.expires) {
		return entry.verified
	}

	verified := checkReverseDNS(ip, suffixes)

	v.mu.Lock()
	v.cache[cacheKey] = cacheEntry{verified: verified, expires: time.Now().Add(v.ttl)}
	v.mu.Unlock()
	return verified
}

func checkReverseDNS(ip net.IP, suffixes []string) bool {
	ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
	defer cancel()

	names, err := net.DefaultResolver.LookupAddr(ctx, ip.String())
	if err != nil || len(names) == 0 {
		return false
	}
	for _, name := range names {
		host := strings.TrimSuffix(strings.ToLower(name), ".")
		matched := false
		for _, suffix := range suffixes {
			if strings.HasSuffix(host, strings.ToLower(strings.TrimSuffix(suffix, "."))) {
				matched = true
				break
			}
		}
		if !matched {
			continue
		}
		forward, err := net.DefaultResolver.LookupHost(ctx, host)
		if err != nil {
			continue
		}
		for _, f := range forward {
			if parsed := net.ParseIP(f); parsed != nil && parsed.Equal(ip) {
				return true
			}
		}
	}
	return false
}
