// Package admin, yalnizca yerel arayuzde dinleyen korumali yonetim ucudur.
package admin

import (
	"crypto/subtle"
	"encoding/json"
	"net"
	"net/http"
	"strconv"
	"strings"
	"time"

	"phalanx/internal/guard"
	"phalanx/internal/metrics"
	"phalanx/internal/netutil"
)

// Deps, yonetim ucunun paylastigi bilesenler.
type Deps struct {
	Metrics   *metrics.Metrics
	Jail      *guard.Jail
	Score     *guard.Score
	Whitelist *netutil.List
	Token     string
}

// Handler, yonetim HTTP isleyicisini dondurur.
func Handler(d Deps) http.Handler {
	mux := http.NewServeMux()

	// Salt okunur uclar (dinleyici zaten loopback'e bagli).
	mux.HandleFunc("GET /health", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]any{"status": "ok", "time": time.Now().UTC()})
	})
	mux.HandleFunc("GET /metrics", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, d.Metrics.Snapshot())
	})
	mux.HandleFunc("GET /metrics/prometheus", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/plain; version=0.0.4")
		_, _ = w.Write([]byte(d.Metrics.Prometheus()))
	})
	mux.HandleFunc("GET /jail", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, d.Jail.Snapshot(500))
	})
	mux.HandleFunc("GET /scores", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, d.Score.Snapshot(500))
	})
	mux.HandleFunc("GET /whitelist", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, d.Whitelist.Snapshot())
	})

	// Degistiren uclar: token zorunlu.
	mux.HandleFunc("POST /ban", auth(d.Token, func(w http.ResponseWriter, r *http.Request) {
		var body struct {
			Key     string `json:"key"`
			Seconds int    `json:"seconds"`
		}
		if err := json.NewDecoder(r.Body).Decode(&body); err != nil || body.Key == "" {
			writeJSON(w, http.StatusBadRequest, map[string]any{"error": "key gerekli"})
			return
		}
		if body.Seconds <= 0 {
			body.Seconds = 600
		}
		d.Jail.Ban(body.Key, time.Duration(body.Seconds)*time.Second)
		writeJSON(w, http.StatusOK, map[string]any{"banned": body.Key, "seconds": body.Seconds})
	}))
	mux.HandleFunc("POST /unban", auth(d.Token, func(w http.ResponseWriter, r *http.Request) {
		var body struct {
			Key string `json:"key"`
		}
		if err := json.NewDecoder(r.Body).Decode(&body); err != nil || body.Key == "" {
			writeJSON(w, http.StatusBadRequest, map[string]any{"error": "key gerekli"})
			return
		}
		d.Jail.Unban(body.Key)
		writeJSON(w, http.StatusOK, map[string]any{"unbanned": body.Key})
	}))
	mux.HandleFunc("POST /whitelist", auth(d.Token, func(w http.ResponseWriter, r *http.Request) {
		var body struct {
			CIDR string `json:"cidr"`
		}
		if err := json.NewDecoder(r.Body).Decode(&body); err != nil || body.CIDR == "" {
			writeJSON(w, http.StatusBadRequest, map[string]any{"error": "cidr gerekli"})
			return
		}
		if err := d.Whitelist.Add(body.CIDR); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]any{"error": err.Error()})
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{"added": body.CIDR})
	}))
	mux.HandleFunc("DELETE /whitelist", auth(d.Token, func(w http.ResponseWriter, r *http.Request) {
		cidr := r.URL.Query().Get("cidr")
		if cidr == "" {
			writeJSON(w, http.StatusBadRequest, map[string]any{"error": "cidr parametresi gerekli"})
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{"removed": d.Whitelist.Remove(cidr)})
	}))

	return mux
}

func auth(token string, next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if token == "" {
			next(w, r)
			return
		}
		provided := strings.TrimPrefix(r.Header.Get("Authorization"), "Bearer ")
		if provided == "" {
			provided = r.URL.Query().Get("token")
		}
		if subtle.ConstantTimeCompare([]byte(provided), []byte(token)) != 1 {
			writeJSON(w, http.StatusUnauthorized, map[string]any{"error": "yetkisiz"})
			return
		}
		next(w, r)
	}
}

func writeJSON(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(value)
}

// IsLoopback, adresin yerel olup olmadigina bakar.
func IsLoopback(addr string) bool {
	host, _, err := net.SplitHostPort(addr)
	if err != nil {
		host = addr
	}
	ip := net.ParseIP(strings.Trim(host, "[]"))
	return ip != nil && ip.IsLoopback()
}

// ParseSeconds, "600" veya "10m" gibi degerleri saniyeye cevirir.
func ParseSeconds(value string) int {
	if n, err := strconv.Atoi(value); err == nil {
		return n
	}
	if d, err := time.ParseDuration(value); err == nil {
		return int(d.Seconds())
	}
	return 0
}
