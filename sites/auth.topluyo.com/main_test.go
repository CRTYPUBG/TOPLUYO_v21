package main

import (
	"encoding/hex"
	"testing"
)

// sessionToken: yeni oturumlar 64 hex (32 bayt) olmali. Eski 128 hex
// oturumlar DB'de gecerli kalir; bu test yalnizca ureticiyi dogrular.
func TestSessionToken(t *testing.T) {
	token := sessionToken()
	if len(token) != 64 {
		t.Fatalf("token uzunlugu %d, beklenen 64", len(token))
	}
	if _, err := hex.DecodeString(token); err != nil {
		t.Fatalf("token hex degil: %v", err)
	}
	if token == sessionToken() {
		t.Fatal("iki token ayni olmamali")
	}
}
