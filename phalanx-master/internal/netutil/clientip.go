// Package netutil gercek istemci IP'sini guvenilir proxy zincirinden cozer.
package netutil

import (
	"fmt"
	"net"
	"net/http"
	"strings"
)

// Resolver, yalnizca tanimli guvenilir CIDR'lardan gelen yonlendirme
// basliklarina guvenir; disaridan gelen sahte basliklari yok sayar.
type Resolver struct {
	trusted []*net.IPNet
	headers []string
}

// New, guvenilir CIDR listesinden bir Resolver olusturur.
func New(trustedCIDRs []string, headers []string) (*Resolver, error) {
	r := &Resolver{headers: headers}
	for _, raw := range trustedCIDRs {
		raw = strings.TrimSpace(raw)
		if raw == "" {
			continue
		}
		if !strings.Contains(raw, "/") {
			ip := net.ParseIP(raw)
			if ip == nil {
				return nil, fmt.Errorf("gecersiz IP: %s", raw)
			}
			bits := 32
			if ip.To4() == nil {
				bits = 128
			}
			raw = fmt.Sprintf("%s/%d", ip.String(), bits)
		}
		_, network, err := net.ParseCIDR(raw)
		if err != nil {
			return nil, fmt.Errorf("gecersiz CIDR %q: %w", raw, err)
		}
		r.trusted = append(r.trusted, network)
	}
	return r, nil
}

// Trusted, verilen IP'nin guvenilir proxy listesinde olup olmadigina bakar.
func (r *Resolver) Trusted(ip net.IP) bool {
	for _, network := range r.trusted {
		if network.Contains(ip) {
			return true
		}
	}
	return false
}

// ClientIP, istegin gercek istemci IP'sini dondurur.
//
// Kural: uzak adres guvenilir bir proxyden gelmiyorsa basliklar tamamen yok
// sayilir. Guvenilirse basliklar sirayla denenir; X-Forwarded-For icin
// sagdan sola, ilk guvenilir olmayan adres istemcidir.
func (r *Resolver) ClientIP(req *http.Request) net.IP {
	remote := remoteIP(req.RemoteAddr)
	if remote == nil {
		return net.IPv4zero
	}
	if len(r.trusted) == 0 || !r.Trusted(remote) {
		return remote
	}
	for _, header := range r.headers {
		value := req.Header.Get(header)
		if value == "" {
			continue
		}
		if strings.EqualFold(header, "X-Forwarded-For") {
			if ip := forwardedFor(value, r); ip != nil {
				return ip
			}
			continue
		}
		if ip := parseFirstIP(value); ip != nil {
			return ip
		}
	}
	return remote
}

// ClientIPString, ClientIP'nin metin halini dondurur.
func (r *Resolver) ClientIPString(req *http.Request) string {
	return r.ClientIP(req).String()
}

func forwardedFor(value string, r *Resolver) net.IP {
	parts := strings.Split(value, ",")
	for i := len(parts) - 1; i >= 0; i-- {
		ip := parseFirstIP(parts[i])
		if ip == nil {
			continue
		}
		if !r.Trusted(ip) {
			return ip
		}
	}
	return nil
}

func parseFirstIP(value string) net.IP {
	value = strings.TrimSpace(value)
	if value == "" {
		return nil
	}
	// [::1]:443 gibi bicimler
	if host, _, err := net.SplitHostPort(value); err == nil {
		value = host
	}
	value = strings.Trim(value, "[]")
	return net.ParseIP(value)
}

func remoteIP(addr string) net.IP {
	if host, _, err := net.SplitHostPort(addr); err == nil {
		return net.ParseIP(host)
	}
	return net.ParseIP(strings.Trim(addr, "[]"))
}
