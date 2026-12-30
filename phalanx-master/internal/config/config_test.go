package config

import (
	"os"
	"path/filepath"
	"testing"
	"time"
)

func TestLoadProjectConfig(t *testing.T) {
	path := filepath.Join("..", "..", "config.yaml")
	if _, err := os.Stat(path); err != nil {
		t.Skip("config.yaml yok")
	}
	t.Setenv("PHALANX_ADMIN_TOKEN", "test-admin-token-0123456789")
	t.Setenv("PHALANX_CHALLENGE_SECRET", "test-challenge-secret-0123456789")
	cfg, err := Load(path)
	if err != nil {
		t.Fatalf("Load: %v", err)
	}
	if cfg.Listen != ":8079" {
		t.Errorf("listen = %q", cfg.Listen)
	}
	if cfg.Upstream != "http://127.0.0.1:8080" {
		t.Errorf("upstream = %q", cfg.Upstream)
	}
	if len(cfg.TrustedProxies) < 5 {
		t.Errorf("trusted proxies = %d", len(cfg.TrustedProxies))
	}
	if len(cfg.RateLimit.Policies) < 4 {
		t.Fatalf("politikalar = %d", len(cfg.RateLimit.Policies))
	}
	auth := cfg.RateLimit.Policies[0]
	if auth.Name != "auth" || auth.Rate != 1 || auth.Burst != 5 {
		t.Errorf("auth politikasi = %+v", auth)
	}
	if cfg.Server.ReadHeaderTimeout != 5*time.Second {
		t.Errorf("read header timeout = %v", cfg.Server.ReadHeaderTimeout)
	}
	if cfg.Challenge.Difficulty != 4 {
		t.Errorf("difficulty = %d", cfg.Challenge.Difficulty)
	}
	if len(cfg.Jail.Levels) != 4 || cfg.Jail.Levels[1] != 15*time.Minute {
		t.Errorf("jail levels = %v", cfg.Jail.Levels)
	}
	if cfg.Metrics.Path != "/metrics" {
		t.Errorf("metrics path = %q", cfg.Metrics.Path)
	}
}

func TestParseYAMLSubset(t *testing.T) {
	data := []byte(`
# yorum
listen: ":9000"
upstream: 'http://x:1'
nested:
  a: 5
  b: true
  c: 1.5
  d: null
list: [a, "b, c", 3]
blocks:
  - name: one
    rate: 2
  - name: two
    rate: 3.5
`)
	m, err := parseYAML(data)
	if err != nil {
		t.Fatalf("parse: %v", err)
	}
	if m["listen"] != ":9000" || m["upstream"] != "http://x:1" {
		t.Errorf("skalerler: %#v", m)
	}
	nested := m["nested"].(map[string]any)
	if nested["a"] != int64(5) || nested["b"] != true || nested["c"] != 1.5 || nested["d"] != nil {
		t.Errorf("nested = %#v", nested)
	}
	list := m["list"].([]any)
	if len(list) != 3 || list[0] != "a" || list[1] != "b, c" || list[2] != int64(3) {
		t.Errorf("list = %#v", list)
	}
	blocks := m["blocks"].([]any)
	if len(blocks) != 2 {
		t.Fatalf("blocks = %#v", blocks)
	}
	first := blocks[0].(map[string]any)
	if first["name"] != "one" || first["rate"] != int64(2) {
		t.Errorf("block0 = %#v", first)
	}
}

func TestDefaultsWhenFileEmpty(t *testing.T) {
	cfg, err := Load("")
	if err != nil {
		t.Fatalf("Load: %v", err)
	}
	if cfg.Listen != ":8079" || cfg.RateLimit.DefaultRate != 20 {
		t.Errorf("varsayilanlar uygulanmadi: %+v", cfg)
	}
}

func TestValidateRejectsBadCIDR(t *testing.T) {
	dir := t.TempDir()
	path := filepath.Join(dir, "bad.yaml")
	if err := os.WriteFile(path, []byte("trusted_proxies: [\"999.1.1.1/24\"]\n"), 0o600); err != nil {
		t.Fatal(err)
	}
	if _, err := Load(path); err == nil {
		t.Fatal("gecersiz CIDR kabul edildi")
	}
}

func TestLoadProjectConfigRequiresSecretsFromEnv(t *testing.T) {
	path := filepath.Join("..", "..", "config.docker.yaml")
	if _, err := os.Stat(path); err != nil {
		t.Skip("config.docker.yaml yok")
	}
	t.Setenv("PHALANX_ADMIN_TOKEN", "")
	t.Setenv("PHALANX_CHALLENGE_SECRET", "")
	if _, err := Load(path); err == nil {
		t.Fatal("gizli degerler ortam degiskeni olmadan proje yapilandirmasi yuklendi")
	}
}
