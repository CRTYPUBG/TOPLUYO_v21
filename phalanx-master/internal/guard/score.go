package guard

import (
	"hash/fnv"
	"math"
	"sync"
	"time"
)

const scoreShards = 32

type scoreEntry struct {
	points float64
	last   time.Time
}

type scoreShard struct {
	mu      sync.Mutex
	entries map[string]*scoreEntry
}

// Score, yarilanma omurlu suphe puani saklar. Ayni girdi icin puan
// zamanla azalir; boylece eski saldirilar kalici ceza birakmaz.
type Score struct {
	shards   [scoreShards]scoreShard
	halfLife time.Duration
	maxAge   time.Duration
	stop     chan struct{}
	once     sync.Once
}

// NewScore, yarilanma omru halfLife olan bir puan deposu olusturur.
func NewScore(halfLife time.Duration) *Score {
	s := &Score{halfLife: halfLife, maxAge: 30 * time.Minute, stop: make(chan struct{})}
	for i := range s.shards {
		s.shards[i].entries = make(map[string]*scoreEntry)
	}
	go s.gcLoop()
	return s
}

func (s *Score) shardFor(key string) *scoreShard {
	h := fnv.New32a()
	_, _ = h.Write([]byte(key))
	return &s.shards[h.Sum32()%scoreShards]
}

func (s *Score) effective(e *scoreEntry, now time.Time) float64 {
	if e == nil {
		return 0
	}
	elapsed := now.Sub(e.last)
	if s.halfLife <= 0 || elapsed <= 0 {
		return e.points
	}
	return e.points * math.Pow(0.5, elapsed.Seconds()/s.halfLife.Seconds())
}

// Add, anahtara puan ekler ve guncel puani dondurur.
func (s *Score) Add(key string, points float64) float64 {
	if key == "" {
		return 0
	}
	sh := s.shardFor(key)
	now := time.Now()
	sh.mu.Lock()
	defer sh.mu.Unlock()
	e := sh.entries[key]
	current := s.effective(e, now)
	current += points
	if current < 0 {
		current = 0
	}
	sh.entries[key] = &scoreEntry{points: current, last: now}
	return current
}

// Get, anahtarin guncel (azalmis) puanini dondurur.
func (s *Score) Get(key string) float64 {
	sh := s.shardFor(key)
	now := time.Now()
	sh.mu.Lock()
	defer sh.mu.Unlock()
	return s.effective(sh.entries[key], now)
}

// Reset, anahtarin puanini sifirlar.
func (s *Score) Reset(key string) {
	sh := s.shardFor(key)
	sh.mu.Lock()
	delete(sh.entries, key)
	sh.mu.Unlock()
}

// Snapshot, aktif puanlari dondurur (admin/metrics icin).
func (s *Score) Snapshot(limit int) map[string]float64 {
	out := map[string]float64{}
	now := time.Now()
	for i := range s.shards {
		sh := &s.shards[i]
		sh.mu.Lock()
		for key, e := range sh.entries {
			if v := s.effective(e, now); v >= 0.5 {
				out[key] = math.Round(v*100) / 100
				if len(out) >= limit {
					sh.mu.Unlock()
					return out
				}
			}
		}
		sh.mu.Unlock()
	}
	return out
}

func (s *Score) gcLoop() {
	ticker := time.NewTicker(time.Minute)
	defer ticker.Stop()
	for {
		select {
		case <-s.stop:
			return
		case now := <-ticker.C:
			for i := range s.shards {
				sh := &s.shards[i]
				sh.mu.Lock()
				for key, e := range sh.entries {
					if now.Sub(e.last) > s.maxAge {
						delete(sh.entries, key)
					}
				}
				sh.mu.Unlock()
			}
		}
	}
}

// Close, temizlik dongusunu durdurur.
func (s *Score) Close() {
	s.once.Do(func() { close(s.stop) })
}
