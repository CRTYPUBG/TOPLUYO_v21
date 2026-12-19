package limiter

import (
	"hash/fnv"
	"sync"
	"time"
)

const shardCount = 64

const defaultMaxPerShard = 50_000

type bucket struct {
	tokens float64
	last   time.Time
}

type shard struct {
	mu      sync.Mutex
	buckets map[string]*bucket
}

// Memory, shard'li, kilit catismasi dusuk bellek ici token bucket limiter.
type Memory struct {
	shards      [shardCount]shard
	idleTTL     time.Duration
	maxPerShard int
	stop        chan struct{}
	once        sync.Once
}

// NewMemory bellek ici limiter olusturur ve periyodik temizligi baslatir.
func NewMemory(idleTTL time.Duration) *Memory {
	m := &Memory{
		idleTTL:     idleTTL,
		maxPerShard: defaultMaxPerShard,
		stop:        make(chan struct{}),
	}
	for i := range m.shards {
		m.shards[i].buckets = make(map[string]*bucket)
	}
	go m.gcLoop()
	return m
}

func (m *Memory) shardFor(key string) *shard {
	h := fnv.New32a()
	_, _ = h.Write([]byte(key))
	return &m.shards[h.Sum32()%shardCount]
}

// Allow implements Limiter.
func (m *Memory) Allow(key string, rate float64, burst int) (bool, int) {
	if rate <= 0 {
		rate = 1
	}
	if burst <= 0 {
		burst = 1
	}
	s := m.shardFor(key)
	now := time.Now()

	s.mu.Lock()
	b, ok := s.buckets[key]
	if !ok {
		if len(s.buckets) >= m.maxPerShard {
			m.evictLocked(s, now)
		}
		b = &bucket{tokens: float64(burst), last: now}
		s.buckets[key] = b
	}
	elapsed := now.Sub(b.last).Seconds()
	if elapsed > 0 {
		b.tokens += elapsed * rate
		if b.tokens > float64(burst) {
			b.tokens = float64(burst)
		}
		b.last = now
	}
	allowed := b.tokens >= 1
	if allowed {
		b.tokens--
	}
	remaining := int(b.tokens)
	s.mu.Unlock()
	return allowed, remaining
}

func (m *Memory) evictLocked(s *shard, now time.Time) {
	for key, b := range s.buckets {
		if now.Sub(b.last) > m.idleTTL {
			delete(s.buckets, key)
		}
	}
	// Hala doluysa en eski kaydi at.
	for len(s.buckets) >= m.maxPerShard {
		var oldestKey string
		var oldest time.Time
		first := true
		for key, b := range s.buckets {
			if first || b.last.Before(oldest) {
				oldest = b.last
				oldestKey = key
				first = false
			}
		}
		if first {
			break
		}
		delete(s.buckets, oldestKey)
	}
}

func (m *Memory) gcLoop() {
	ticker := time.NewTicker(time.Minute)
	defer ticker.Stop()
	for {
		select {
		case <-m.stop:
			return
		case now := <-ticker.C:
			for i := range m.shards {
				s := &m.shards[i]
				s.mu.Lock()
				for key, b := range s.buckets {
					if now.Sub(b.last) > m.idleTTL {
						delete(s.buckets, key)
					}
				}
				s.mu.Unlock()
			}
		}
	}
}

// Close, temizlik dongusunu durdurur.
func (m *Memory) Close() error {
	m.once.Do(func() { close(m.stop) })
	return nil
}
