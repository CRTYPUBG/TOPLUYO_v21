package netutil

import (
	"fmt"
	"net"
	"sort"
	"strings"
	"sync"
)

// List, dinamik olarak guncellenebilen guvenli CIDR listesi.
type List struct {
	mu   sync.RWMutex
	nets map[string]*net.IPNet
}

// NewList, verilen CIDR'lardan bir liste olusturur.
func NewList(cidrs []string) (*List, error) {
	l := &List{nets: map[string]*net.IPNet{}}
	for _, cidr := range cidrs {
		if err := l.Add(cidr); err != nil {
			return nil, err
		}
	}
	return l, nil
}

// Add, listeye bir CIDR veya tekil IP ekler.
func (l *List) Add(raw string) error {
	raw = strings.TrimSpace(raw)
	if raw == "" {
		return nil
	}
	if !strings.Contains(raw, "/") {
		ip := net.ParseIP(raw)
		if ip == nil {
			return fmt.Errorf("gecersiz IP: %s", raw)
		}
		bits := 32
		if ip.To4() == nil {
			bits = 128
		}
		raw = fmt.Sprintf("%s/%d", ip.String(), bits)
	}
	_, network, err := net.ParseCIDR(raw)
	if err != nil {
		return fmt.Errorf("gecersiz CIDR %q: %w", raw, err)
	}
	l.mu.Lock()
	l.nets[network.String()] = network
	l.mu.Unlock()
	return nil
}

// Remove, CIDR'i listeden cikarir.
func (l *List) Remove(raw string) bool {
	l.mu.Lock()
	defer l.mu.Unlock()
	for key := range l.nets {
		if key == raw {
			delete(l.nets, key)
			return true
		}
	}
	return false
}

// Contains, IP'nin listede olup olmadigina bakar.
func (l *List) Contains(ip net.IP) bool {
	if ip == nil {
		return false
	}
	l.mu.RLock()
	defer l.mu.RUnlock()
	for _, network := range l.nets {
		if network.Contains(ip) {
			return true
		}
	}
	return false
}

// Snapshot, listenin kopyasini deterministik sirada dondurur.
func (l *List) Snapshot() []string {
	l.mu.RLock()
	defer l.mu.RUnlock()
	out := make([]string, 0, len(l.nets))
	for key := range l.nets {
		out = append(out, key)
	}
	sort.Strings(out)
	return out
}
