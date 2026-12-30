package config

import (
	"os"
	"path/filepath"
	"testing"
)

func TestLoadRejectsPlaceholderSecrets(t *testing.T) {
	dir := t.TempDir()
	path := filepath.Join(dir, "placeholder.yaml")
	data := []byte("admin:\n  token: \"change-me-local-token\"\nchallenge:\n  secret: \"change-me-random-secret\"\n")
	if err := os.WriteFile(path, data, 0o600); err != nil {
		t.Fatal(err)
	}
	if _, err := Load(path); err == nil {
		t.Fatal("yer tutucu token/secret ile yapilandirma kabul edildi")
	}
}

func TestLoadEnvOverridesSecrets(t *testing.T) {
	dir := t.TempDir()
	path := filepath.Join(dir, "env.yaml")
	data := []byte("admin:\n  token: \"change-me-local-token\"\nchallenge:\n  secret: \"change-me-random-secret\"\n")
	if err := os.WriteFile(path, data, 0o600); err != nil {
		t.Fatal(err)
	}
	t.Setenv("PHALANX_ADMIN_TOKEN", "gercek-admin-token-0123456789")
	t.Setenv("PHALANX_CHALLENGE_SECRET", "gercek-challenge-secret-0123456789")
	cfg, err := Load(path)
	if err != nil {
		t.Fatalf("ortam degiskenleriyle Load: %v", err)
	}
	if cfg.Admin.Token != "gercek-admin-token-0123456789" {
		t.Errorf("admin token = %q", cfg.Admin.Token)
	}
	if cfg.Challenge.Secret != "gercek-challenge-secret-0123456789" {
		t.Errorf("challenge secret = %q", cfg.Challenge.Secret)
	}
}

func TestValidateRejectsShortSecret(t *testing.T) {
	cfg := Default()
	cfg.Challenge.Secret = "kisa"
	if err := validate(cfg); err == nil {
		t.Fatal("kisa challenge secret kabul edildi")
	}
	cfg.Challenge.Secret = "bu-yeterince-uzun-bir-secret-0123456789"
	if err := validate(cfg); err != nil {
		t.Fatalf("gecerli secret reddedildi: %v", err)
	}
}
