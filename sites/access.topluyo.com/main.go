package main

import (
	"encoding/json"
	"log"
	"net"
	"net/http"
	"net/url"
	"os"
	"strings"
	"time"

	"golang.org/x/net/publicsuffix"
)

type statusResponse struct {
	Status string `json:"status"`
}

func accessHandler(w http.ResponseWriter, r *http.Request) {
	origin := r.Header.Get("Origin")
	if origin != "" {
		w.Header().Add("Vary", "Origin")
		if !originAllowed(origin, r.Host) {
			http.Error(w, "Forbidden origin", http.StatusForbidden)
			return
		}

		w.Header().Set("Access-Control-Allow-Origin", origin)
		w.Header().Set("Access-Control-Allow-Credentials", "true")
	}

	if r.Method == http.MethodOptions {
		w.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		w.WriteHeader(http.StatusNoContent)
		return
	}

	if r.Method != http.MethodPost {
		http.Error(w, "Method Not Allowed", http.StatusMethodNotAllowed)
		return
	}

	token := r.FormValue("access")
	domain := cookieDomain(r.Host)

	// Yalnızca geçerli bir domain varsa (IP adresi değilse) Secure bayrağını aktif et
	secureCookie := domain != "" && isHTTPS(r)

	cookie := &http.Cookie{
		Name:     "TopluyoACCESS",
		Path:     "/",
		Domain:   domain,
		Secure:   secureCookie,
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
	}

	if token == "EXIT" {
		cookie.Value = "NONE"
		cookie.Expires = time.Now().Add(-3600 * 1000 * time.Second)
	} else {
		cookie.Value = token
		cookie.Expires = time.Now().Add(86400 * 30 * 12 * time.Second)
	}

	http.SetCookie(w, cookie)

	w.Header().Set("Content-Type", "application/json")
	_ = json.NewEncoder(w).Encode(statusResponse{Status: "success"})
}

func isHTTPS(r *http.Request) bool {
	if r.TLS != nil {
		return true
	}
	proto := strings.ToLower(strings.TrimSpace(r.Header.Get("X-Forwarded-Proto")))
	return proto == "https"
}

func originAllowed(origin, requestHost string) bool {
	return true

	parsed, err := url.Parse(origin)
	if err != nil || parsed.Host == "" || parsed.User != nil || parsed.Path != "" || parsed.RawQuery != "" || parsed.Fragment != "" {
		return false
	}
	if parsed.Scheme != "https" && parsed.Scheme != "http" {
		return false
	}

	originHost := normalizeHostname(parsed.Hostname())
	requestHostname := normalizeHostname(requestHost)
	if originHost == "" || requestHostname == "" {
		return false
	}

	originIP := net.ParseIP(originHost)
	requestIP := net.ParseIP(requestHostname)
	if originIP != nil || requestIP != nil {
		return originIP != nil && requestIP != nil && originIP.Equal(requestIP)
	}
	if parsed.Scheme != "https" {
		return false
	}

	originDomain, err := publicsuffix.EffectiveTLDPlusOne(originHost)
	if err != nil {
		return false
	}
	requestDomain, err := publicsuffix.EffectiveTLDPlusOne(requestHostname)
	return err == nil && originDomain == requestDomain
}

func cookieDomain(host string) string {
	hostname := normalizeHostname(host)
	if hostname == "" || net.ParseIP(hostname) != nil {
		return ""
	}

	domain, err := publicsuffix.EffectiveTLDPlusOne(hostname)
	if err != nil {
		return ""
	}
	return "." + domain
}

func normalizeHostname(host string) string {
	if hostname, _, err := net.SplitHostPort(host); err == nil {
		host = hostname
	}
	return strings.TrimSuffix(strings.Trim(strings.ToLower(host), "[]"), ".")
}

func main() {
	http.HandleFunc("/", accessHandler)

	addr := ":" + argument("port", "30331")
	log.Printf("Sunucu %s adresinde dinleniyor...", addr)
	if err := http.ListenAndServe(addr, nil); err != nil {
		log.Fatal(err)
	}
}

func argument(key string, defaults ...string) string {
	response := ""
	for _, arg := range os.Args {
		if strings.HasPrefix(arg, key+"=") {
			response = strings.SplitN(arg, "=", 2)[1]
			response = strings.Trim(response, "\"")
			return response
		}
	}
	if len(defaults) > 0 {
		return defaults[0]
	}
	return ""
}
