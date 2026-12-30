package config

import (
	"fmt"
	"net"
	"os"
	"strconv"
	"strings"
	"time"
)

type Policy struct {
	Name    string
	Paths   []string
	Rate    float64
	Burst   int
	Penalty float64
}

type Config struct {
	Listen         string
	Upstream       string
	Admin          AdminConfig
	TrustedProxies []string
	RealIPHeaders  []string
	Whitelist      []string
	Server         ServerConfig
	Body           BodyConfig
	RateLimit      RateLimitConfig
	Scoring        ScoringConfig
	Challenge      ChallengeConfig
	Jail           JailConfig
	Websocket      WebsocketConfig
	VerifiedBots   map[string][]string
	Metrics        MetricsConfig
}

type AdminConfig struct {
	Listen string
	Token  string
}

type ServerConfig struct {
	ReadHeaderTimeout time.Duration
	ReadTimeout       time.Duration
	WriteTimeout      time.Duration
	IdleTimeout       time.Duration
	ShutdownGrace     time.Duration
	MaxHeaderBytes    int
}

type BodyConfig struct {
	MaxBytes       int64
	UploadMaxBytes int64
}

type RateLimitConfig struct {
	DefaultRate  float64
	DefaultBurst int
	Policies     []Policy
	Redis        string
}

type ScoringConfig struct {
	ChallengeThreshold float64
	BanThreshold       float64
	DecayHalfLife      time.Duration
	StrikePoints       float64
}

type ChallengeConfig struct {
	Enabled     bool
	Difficulty  int
	TTL         time.Duration
	CookieName  string
	Secret      string
	ExemptPaths []string
}

type JailConfig struct {
	Enabled bool
	Levels  []time.Duration
}

type WebsocketConfig struct {
	MaxConnectionsPerIP int
	UpgradeRate         float64
	UpgradeBurst        int
}

type MetricsConfig struct {
	Enabled bool
	Path    string
}

// Default, guvenli varsayilan yapilandirmayi dondurur.
func Default() *Config {
	return &Config{
		Listen:   ":8079",
		Upstream: "http://127.0.0.1:8080",
		Admin: AdminConfig{
			Listen: "127.0.0.1:9099",
		},
		RealIPHeaders: []string{"CF-Connecting-IP", "True-Client-IP", "X-Forwarded-For", "X-Real-IP"},
		Whitelist:     []string{"127.0.0.1", "::1"},
		Server: ServerConfig{
			ReadHeaderTimeout: 5 * time.Second,
			ReadTimeout:       30 * time.Second,
			WriteTimeout:      60 * time.Second,
			IdleTimeout:       90 * time.Second,
			ShutdownGrace:     10 * time.Second,
			MaxHeaderBytes:    32 * 1024,
		},
		Body: BodyConfig{
			MaxBytes:       1 << 20,
			UploadMaxBytes: 25 << 20,
		},
		RateLimit: RateLimitConfig{
			DefaultRate:  20,
			DefaultBurst: 60,
		},
		Scoring: ScoringConfig{
			ChallengeThreshold: 40,
			BanThreshold:       100,
			DecayHalfLife:      2 * time.Minute,
			StrikePoints:       25,
		},
		Challenge: ChallengeConfig{
			Enabled:     true,
			Difficulty:  4,
			TTL:         30 * time.Minute,
			CookieName:  "phalanx_pass",
			ExemptPaths: []string{"/!api/", "/_", "/favicon.ico"},
		},
		Jail: JailConfig{
			Enabled: true,
			Levels:  []time.Duration{time.Minute, 15 * time.Minute, time.Hour, 24 * time.Hour},
		},
		Websocket: WebsocketConfig{
			MaxConnectionsPerIP: 20,
			UpgradeRate:         2,
			UpgradeBurst:        5,
		},
		VerifiedBots: map[string][]string{},
		Metrics: MetricsConfig{
			Enabled: true,
			Path:    "/metrics",
		},
	}
}

// Load, verilen yoldaki YAML dosyasini okur; bos ise varsayilanlari dondurur.
func Load(path string) (*Config, error) {
	cfg := Default()
	if path == "" {
		return cfg, nil
	}
	data, err := os.ReadFile(path)
	if err != nil {
		return nil, fmt.Errorf("config okunamadi: %w", err)
	}
	m, err := parseYAML(data)
	if err != nil {
		return nil, fmt.Errorf("config cozulemedi: %w", err)
	}
	apply(cfg, m)
	// Gizli degerler ortam degiskenleriyle ezilebilir; boylece config
	// dosyasinda gercek token/secret tutulmasi gerekmez.
	if v := strings.TrimSpace(os.Getenv("PHALANX_ADMIN_TOKEN")); v != "" {
		cfg.Admin.Token = v
	}
	if v := strings.TrimSpace(os.Getenv("PHALANX_CHALLENGE_SECRET")); v != "" {
		cfg.Challenge.Secret = v
	}
	if err := validate(cfg); err != nil {
		return nil, err
	}
	return cfg, nil
}

func apply(c *Config, m map[string]any) {
	c.Listen = getString(m, "listen", c.Listen)
	c.Upstream = getString(m, "upstream", c.Upstream)
	if admin, ok := getMap(m, "admin"); ok {
		c.Admin.Listen = getString(admin, "listen", c.Admin.Listen)
		c.Admin.Token = getString(admin, "token", c.Admin.Token)
	}
	c.TrustedProxies = getList(m, "trusted_proxies", c.TrustedProxies)
	c.RealIPHeaders = getList(m, "real_ip_headers", c.RealIPHeaders)
	c.Whitelist = getList(m, "whitelist", c.Whitelist)

	if s, ok := getMap(m, "server"); ok {
		c.Server.ReadHeaderTimeout = getDuration(s, "read_header_timeout", c.Server.ReadHeaderTimeout)
		c.Server.ReadTimeout = getDuration(s, "read_timeout", c.Server.ReadTimeout)
		c.Server.WriteTimeout = getDuration(s, "write_timeout", c.Server.WriteTimeout)
		c.Server.IdleTimeout = getDuration(s, "idle_timeout", c.Server.IdleTimeout)
		c.Server.ShutdownGrace = getDuration(s, "shutdown_grace", c.Server.ShutdownGrace)
		c.Server.MaxHeaderBytes = getInt(s, "max_header_bytes", c.Server.MaxHeaderBytes)
	}
	if b, ok := getMap(m, "body"); ok {
		c.Body.MaxBytes = int64(getInt(b, "max_bytes", int(c.Body.MaxBytes)))
		c.Body.UploadMaxBytes = int64(getInt(b, "upload_max_bytes", int(c.Body.UploadMaxBytes)))
	}
	if rl, ok := getMap(m, "rate_limit"); ok {
		c.RateLimit.DefaultRate = getFloat(rl, "default_rate", c.RateLimit.DefaultRate)
		c.RateLimit.DefaultBurst = getInt(rl, "default_burst", c.RateLimit.DefaultBurst)
		c.RateLimit.Redis = getString(rl, "redis", c.RateLimit.Redis)
		if raw, ok := rl["policies"]; ok {
			c.RateLimit.Policies = parsePolicies(raw)
		}
	}
	if s, ok := getMap(m, "scoring"); ok {
		c.Scoring.ChallengeThreshold = getFloat(s, "challenge_threshold", c.Scoring.ChallengeThreshold)
		c.Scoring.BanThreshold = getFloat(s, "ban_threshold", c.Scoring.BanThreshold)
		c.Scoring.DecayHalfLife = getDuration(s, "decay_half_life", c.Scoring.DecayHalfLife)
		c.Scoring.StrikePoints = getFloat(s, "strike_points", c.Scoring.StrikePoints)
	}
	if ch, ok := getMap(m, "challenge"); ok {
		c.Challenge.Enabled = getBool(ch, "enabled", c.Challenge.Enabled)
		c.Challenge.Difficulty = getInt(ch, "difficulty", c.Challenge.Difficulty)
		c.Challenge.TTL = getDuration(ch, "ttl", c.Challenge.TTL)
		c.Challenge.CookieName = getString(ch, "cookie_name", c.Challenge.CookieName)
		c.Challenge.Secret = getString(ch, "secret", c.Challenge.Secret)
		c.Challenge.ExemptPaths = getList(ch, "exempt_paths", c.Challenge.ExemptPaths)
	}
	if j, ok := getMap(m, "jail"); ok {
		c.Jail.Enabled = getBool(j, "enabled", c.Jail.Enabled)
		if levels := getList(j, "levels", nil); levels != nil {
			c.Jail.Levels = c.Jail.Levels[:0]
			for _, l := range levels {
				d, err := time.ParseDuration(l)
				if err == nil {
					c.Jail.Levels = append(c.Jail.Levels, d)
				}
			}
		}
	}
	if ws, ok := getMap(m, "websocket"); ok {
		c.Websocket.MaxConnectionsPerIP = getInt(ws, "max_connections_per_ip", c.Websocket.MaxConnectionsPerIP)
		c.Websocket.UpgradeRate = getFloat(ws, "upgrade_rate", c.Websocket.UpgradeRate)
		c.Websocket.UpgradeBurst = getInt(ws, "upgrade_burst", c.Websocket.UpgradeBurst)
	}
	if bots, ok := m["verified_bots"].(map[string]any); ok {
		c.VerifiedBots = map[string][]string{}
		for name, v := range bots {
			items := []string{}
			if list, ok := v.([]any); ok {
				for _, item := range list {
					if s, ok := item.(string); ok {
						items = append(items, s)
					}
				}
			}
			c.VerifiedBots[strings.ToLower(name)] = items
		}
	}
	if me, ok := getMap(m, "metrics"); ok {
		c.Metrics.Enabled = getBool(me, "enabled", c.Metrics.Enabled)
		c.Metrics.Path = getString(me, "path", c.Metrics.Path)
	}
}

func parsePolicies(raw any) []Policy {
	list, ok := raw.([]any)
	if !ok {
		return nil
	}
	policies := []Policy{}
	for _, item := range list {
		m, ok := item.(map[string]any)
		if !ok {
			continue
		}
		p := Policy{
			Name:    getString(m, "name", "policy"),
			Paths:   getList(m, "paths", nil),
			Rate:    getFloat(m, "rate", 10),
			Burst:   getInt(m, "burst", 20),
			Penalty: getFloat(m, "penalty", 0),
		}
		policies = append(policies, p)
	}
	return policies
}

func validate(c *Config) error {
	if c.Listen == "" || c.Upstream == "" {
		return fmt.Errorf("listen ve upstream zorunludur")
	}
	for _, cidr := range append(append([]string{}, c.TrustedProxies...), c.Whitelist...) {
		if !strings.Contains(cidr, "/") {
			if net.ParseIP(cidr) == nil {
				return fmt.Errorf("gecersiz IP: %s", cidr)
			}
			continue
		}
		if _, _, err := net.ParseCIDR(cidr); err != nil {
			return fmt.Errorf("gecersiz CIDR: %s", cidr)
		}
	}
	if isPlaceholderSecret(c.Admin.Token) {
		return fmt.Errorf("admin.token ornek/yer tutucu deger olamaz (PHALANX_ADMIN_TOKEN kullanin)")
	}
	if c.Admin.Token != "" && len(c.Admin.Token) < 16 {
		return fmt.Errorf("admin.token en az 16 karakter olmali")
	}
	if c.Challenge.Enabled && c.Challenge.Secret == "" {
		return fmt.Errorf("challenge.secret bos olamaz (PHALANX_CHALLENGE_SECRET kullanin)")
	}
	if isPlaceholderSecret(c.Challenge.Secret) {
		return fmt.Errorf("challenge.secret ornek/yer tutucu deger olamaz (PHALANX_CHALLENGE_SECRET kullanin)")
	}
	if c.Challenge.Enabled && len(c.Challenge.Secret) < 16 {
		return fmt.Errorf("challenge.secret en az 16 karakter olmali")
	}
	if c.Challenge.Difficulty < 1 || c.Challenge.Difficulty > 6 {
		return fmt.Errorf("challenge.difficulty 1..6 araliginda olmali")
	}
	if len(c.Jail.Levels) == 0 {
		return fmt.Errorf("jail.levels bos olamaz")
	}
	return nil
}

// isPlaceholderSecret, depoda/README'de ornek olarak gecen yer tutucu
// degerlerin canliya alinmasini engeller.
func isPlaceholderSecret(v string) bool {
	s := strings.ToLower(strings.TrimSpace(v))
	if s == "" {
		return false
	}
	for _, prefix := range []string{"change-me", "changeme", "değiştir", "degistir", "replace-me", "example", "sample"} {
		if strings.HasPrefix(s, prefix) {
			return true
		}
	}
	return false
}

func getString(m map[string]any, key, def string) string {
	if v, ok := m[key]; ok {
		if s, ok := v.(string); ok {
			return s
		}
	}
	return def
}

func getInt(m map[string]any, key string, def int) int {
	if v, ok := m[key]; ok {
		switch n := v.(type) {
		case int64:
			return int(n)
		case float64:
			return int(n)
		case string:
			if i, err := strconv.Atoi(n); err == nil {
				return i
			}
		}
	}
	return def
}

func getFloat(m map[string]any, key string, def float64) float64 {
	if v, ok := m[key]; ok {
		switch n := v.(type) {
		case int64:
			return float64(n)
		case float64:
			return n
		case string:
			if f, err := strconv.ParseFloat(n, 64); err == nil {
				return f
			}
		}
	}
	return def
}

func getBool(m map[string]any, key string, def bool) bool {
	if v, ok := m[key]; ok {
		if b, ok := v.(bool); ok {
			return b
		}
	}
	return def
}

func getDuration(m map[string]any, key string, def time.Duration) time.Duration {
	if v, ok := m[key]; ok {
		if s, ok := v.(string); ok {
			if d, err := time.ParseDuration(s); err == nil {
				return d
			}
		}
		if n, ok := v.(int64); ok {
			return time.Duration(n) * time.Second
		}
	}
	return def
}

func getList(m map[string]any, key string, def []string) []string {
	if v, ok := m[key]; ok {
		if list, ok := v.([]any); ok {
			out := make([]string, 0, len(list))
			for _, item := range list {
				switch s := item.(type) {
				case string:
					out = append(out, s)
				case int64:
					out = append(out, strconv.FormatInt(s, 10))
				}
			}
			return out
		}
	}
	return def
}

func getMap(m map[string]any, key string) (map[string]any, bool) {
	if v, ok := m[key]; ok {
		if sub, ok := v.(map[string]any); ok {
			return sub, true
		}
	}
	return nil, false
}
