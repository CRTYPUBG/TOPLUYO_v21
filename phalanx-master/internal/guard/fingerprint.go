// Package guard parmak izi, suphe puani ve kademeli ban (jail) yonetimi.
package guard

import (
	"crypto/sha256"
	"encoding/hex"
	"net/http"
	"sort"
	"strings"
)

// Fingerprint, IP + tarayici kimligi + oturum bilgisinden hibrit bir
// parmak izi uretir. CGNAT arkasindaki kullanicilar ayni IP'yi paylassada
// farkli UA/oturum kombinasyonlari ayri izler olusturur.
func Fingerprint(ip string, headers http.Header, sessionHints ...string) string {
	h := sha256.New()
	write := func(parts ...string) {
		for _, p := range parts {
			h.Write([]byte(strings.ToLower(strings.TrimSpace(p))))
			h.Write([]byte{0x1f})
		}
	}
	write(ip)
	write(headers.Get("User-Agent"))
	write(headers.Get("Accept-Language"))
	write(headers.Get("Sec-CH-UA"))
	write(headers.Get("Sec-CH-UA-Platform"))
	write(headers.Get("Sec-CH-UA-Mobile"))
	// Oturum cerezleri parmak izine dahil (deger hash'lenir, saklanmaz).
	for _, hint := range sessionHints {
		if hint == "" {
			continue
		}
		sum := sha256.Sum256([]byte(hint))
		write(hex.EncodeToString(sum[:8]))
	}
	return hex.EncodeToString(h.Sum(nil)[:12])
}

// HeaderSummary, log ve metriklerde kullanilacak kisa UA ozeti dondurur.
func HeaderSummary(headers http.Header) string {
	ua := headers.Get("User-Agent")
	if len(ua) > 80 {
		ua = ua[:80]
	}
	return ua
}

// SortedKeys, map anahtarlarini deterministik sirada dondurur.
func SortedKeys[V any](m map[string]V) []string {
	keys := make([]string, 0, len(m))
	for k := range m {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	return keys
}
