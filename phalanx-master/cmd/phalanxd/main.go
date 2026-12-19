// phalanxd - L7 DDoS koruma ve ters vekil sunucu.
package main

import (
	"context"
	"flag"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"phalanx/internal/admin"
	"phalanx/internal/botverify"
	"phalanx/internal/challenge"
	"phalanx/internal/config"
	"phalanx/internal/guard"
	"phalanx/internal/limiter"
	"phalanx/internal/metrics"
	"phalanx/internal/netutil"
	"phalanx/internal/proxy"
)

func main() {
	configPath := flag.String("config", "config.yaml", "yapilandirma dosyasi yolu")
	flag.Parse()

	log.SetFlags(log.LstdFlags | log.Lmsgprefix)
	log.SetPrefix("[phalanxd] ")

	cfg, err := config.Load(*configPath)
	if err != nil {
		log.Fatalf("yapilandirma hatasi: %v", err)
	}

	resolver, err := netutil.New(cfg.TrustedProxies, cfg.RealIPHeaders)
	if err != nil {
		log.Fatalf("guvenilir proxy listesi: %v", err)
	}
	whitelist, err := netutil.NewList(cfg.Whitelist)
	if err != nil {
		log.Fatalf("beyaz liste: %v", err)
	}

	m := metrics.New()
	score := guard.NewScore(cfg.Scoring.DecayHalfLife)
	defer score.Close()
	jail := guard.NewJail(cfg.Jail.Levels, time.Hour)
	defer jail.Close()
	challenger := challenge.New(cfg.Challenge.Difficulty, cfg.Challenge.TTL, cfg.Challenge.CookieName, cfg.Challenge.Secret, cfg.Challenge.ExemptPaths)
	bots := botverify.New(cfg.VerifiedBots)

	var lim limiter.Limiter
	if cfg.RateLimit.Redis != "" {
		log.Printf("dagitik limiter: redis %s", cfg.RateLimit.Redis)
		lim = limiter.NewRedis(cfg.RateLimit.Redis, 16)
	} else {
		lim = limiter.NewMemory(5 * time.Minute)
	}
	defer lim.Close()

	shield, err := proxy.New(cfg, resolver, whitelist, lim, score, jail, challenger, m, bots)
	if err != nil {
		log.Fatalf("proxy olusturulamadi: %v", err)
	}

	proxyServer := &http.Server{
		Addr:              cfg.Listen,
		Handler:           shield,
		ReadHeaderTimeout: cfg.Server.ReadHeaderTimeout,
		ReadTimeout:       cfg.Server.ReadTimeout,
		WriteTimeout:      cfg.Server.WriteTimeout,
		IdleTimeout:       cfg.Server.IdleTimeout,
		MaxHeaderBytes:    cfg.Server.MaxHeaderBytes,
	}

	adminServer := &http.Server{
		Addr:              cfg.Admin.Listen,
		Handler:           admin.Handler(admin.Deps{Metrics: m, Jail: jail, Score: score, Whitelist: whitelist, Token: cfg.Admin.Token}),
		ReadHeaderTimeout: 5 * time.Second,
	}
	if cfg.Admin.Listen != "" && !admin.IsLoopback(cfg.Admin.Listen) {
		log.Printf("UYARI: yonetim ucu loopback disinda dinliyor: %s", cfg.Admin.Listen)
	}

	go func() {
		log.Printf("yonetim ucu: http://%s", cfg.Admin.Listen)
		if err := adminServer.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("yonetim sunucusu: %v", err)
		}
	}()

	go func() {
		log.Printf("phalanxd dinliyor: %s -> %s", cfg.Listen, cfg.Upstream)
		if err := proxyServer.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("proxy sunucusu: %v", err)
		}
	}()

	stop := make(chan os.Signal, 1)
	signal.Notify(stop, syscall.SIGINT, syscall.SIGTERM)
	<-stop

	log.Println("kapatiliyor...")
	ctx, cancel := context.WithTimeout(context.Background(), cfg.Server.ShutdownGrace)
	defer cancel()
	_ = proxyServer.Shutdown(ctx)
	_ = adminServer.Shutdown(ctx)
	log.Println("kapandi")
}
