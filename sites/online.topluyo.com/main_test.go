package main

import (
	"net/http/httptest"
	"testing"
)

func TestOnlineIPAddressTrust(t *testing.T) {
	// Genel IP'den gelen istekte istemcinin kendi XFF basligi yok sayilir.
	req := httptest.NewRequest("GET", "/", nil)
	req.RemoteAddr = "203.0.113.9:5555"
	req.Header.Set("X-Forwarded-For", "1.2.3.4")
	if got := Func_User_IP_Address(req); got != "203.0.113.9" {
		t.Fatalf("genel IP'de sahte XFF kabul edildi: %s", got)
	}
	// Yerel ters proxy'den gelen istekte gecerli baslik kullanilir.
	req = httptest.NewRequest("GET", "/", nil)
	req.RemoteAddr = "127.0.0.1:5555"
	req.Header.Set("X-Real-IP", "198.51.100.8")
	if got := Func_User_IP_Address(req); got != "198.51.100.8" {
		t.Fatalf("guvenilir proxy basligi kullanilmadi: %s", got)
	}
	// Gecersiz baslik yok sayilir.
	req = httptest.NewRequest("GET", "/", nil)
	req.RemoteAddr = "127.0.0.1:5555"
	req.Header.Set("CF-Connecting-IP", "<script>")
	if got := Func_User_IP_Address(req); got != "127.0.0.1" {
		t.Fatalf("gecersiz IP basligi kabul edildi: %s", got)
	}
}
