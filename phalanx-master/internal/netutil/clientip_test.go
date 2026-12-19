package netutil

import (
	"net"
	"net/http/httptest"
	"testing"
)

func parseIP(t *testing.T, value string) net.IP {
	t.Helper()
	ip := net.ParseIP(value)
	if ip == nil {
		t.Fatalf("gecersiz IP: %s", value)
	}
	return ip
}

func TestClientIPSpoofingIgnoredForUntrustedRemote(t *testing.T) {
	r, err := New([]string{"10.0.0.0/8"}, []string{"CF-Connecting-IP", "X-Forwarded-For"})
	if err != nil {
		t.Fatal(err)
	}
	req := httptest.NewRequest("GET", "/", nil)
	req.RemoteAddr = "203.0.113.5:1234"
	req.Header.Set("CF-Connecting-IP", "1.2.3.4")
	req.Header.Set("X-Forwarded-For", "8.8.8.8")
	if got := r.ClientIPString(req); got != "203.0.113.5" {
		t.Fatalf("sahte baslik kabul edildi: %s", got)
	}
}

func TestClientIPFromTrustedProxy(t *testing.T) {
	r, err := New([]string{"10.0.0.0/8"}, []string{"CF-Connecting-IP", "X-Forwarded-For"})
	if err != nil {
		t.Fatal(err)
	}
	req := httptest.NewRequest("GET", "/", nil)
	req.RemoteAddr = "10.1.2.3:5555"
	req.Header.Set("CF-Connecting-IP", "1.2.3.4")
	if got := r.ClientIPString(req); got != "1.2.3.4" {
		t.Fatalf("guvenilir proxy basligi okunmadi: %s", got)
	}
}

func TestForwardedForRightmostUntrusted(t *testing.T) {
	r, err := New([]string{"10.0.0.0/8"}, []string{"X-Forwarded-For"})
	if err != nil {
		t.Fatal(err)
	}
	req := httptest.NewRequest("GET", "/", nil)
	req.RemoteAddr = "10.0.0.1:1234"
	req.Header.Set("X-Forwarded-For", "6.6.6.6, 9.9.9.9, 10.2.2.2")
	if got := r.ClientIPString(req); got != "9.9.9.9" {
		t.Fatalf("beklenen 9.9.9.9, gelen %s", got)
	}
}

func TestWhitelistList(t *testing.T) {
	l, err := NewList([]string{"192.168.1.0/24", "127.0.0.1"})
	if err != nil {
		t.Fatal(err)
	}
	if !l.Contains(parseIP(t, "192.168.1.55")) || !l.Contains(parseIP(t, "127.0.0.1")) {
		t.Fatal("whitelist eslesmedi")
	}
	if l.Contains(parseIP(t, "10.0.0.1")) {
		t.Fatal("whitelist olmayan IP eslesti")
	}
	if err := l.Add("10.10.0.0/16"); err != nil {
		t.Fatal(err)
	}
	if !l.Contains(parseIP(t, "10.10.4.4")) {
		t.Fatal("eklenen CIDR eslesmedi")
	}
	if !l.Remove("10.10.0.0/16") || l.Contains(parseIP(t, "10.10.4.4")) {
		t.Fatal("CIDR kaldirilmadi")
	}
}
