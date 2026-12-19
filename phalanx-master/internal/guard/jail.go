package guard

import (
	"sync"
	"time"
)

type jailEntry struct {
	level int
	until time.Time
	last  time.Time
}

// Jail, kademeli artan ban sureleri uygular: 1dk -> 15dk -> 1saat ...
type Jail struct {
	mu         sync.Mutex
	entries    map[string]*jailEntry
	levels     []time.Duration
	resetAfter time.Duration
	maxEntries int
	stop       chan struct{}
	once       sync.Once
}

// NewJail, kademeli ban deposu olusturur. resetAfter boyunca yeni ihlal
// olmazsa seviye sifirlanir.
func NewJail(levels []time.Duration, resetAfter time.Duration) *Jail {
	if len(levels) == 0 {
		levels = []time.Duration{time.Minute}
	}
	if resetAfter <= 0 {
		resetAfter = time.Hour
	}
	j := &Jail{
		entries:    map[string]*jailEntry{},
		levels:     levels,
		resetAfter: resetAfter,
		maxEntries: 200_000,
		stop:       make(chan struct{}),
	}
	go j.gcLoop()
	return j
}

// Banned, anahtarin banli olup olmadigini ve kalan sureyi dondurur.
func (j *Jail) Banned(key string) (bool, time.Duration) {
	j.mu.Lock()
	defer j.mu.Unlock()
	e := j.entries[key]
	if e == nil {
		return false, 0
	}
	remaining := time.Until(e.until)
	if remaining <= 0 {
		return false, 0
	}
	return true, remaining
}

// Strike, ihlal nedeniyle anahtari cezalandirir; bir sonraki seviyeye gecer.
func (j *Jail) Strike(key string) (time.Duration, int) {
	j.mu.Lock()
	defer j.mu.Unlock()
	now := time.Now()
	e := j.entries[key]
	if e == nil || now.Sub(e.last) > j.resetAfter {
		e = &jailEntry{level: 0}
	}
	usedLevel := minInt(e.level, len(j.levels)-1)
	duration := j.levels[usedLevel]
	e.until = now.Add(duration)
	e.last = now
	if e.level < len(j.levels)-1 {
		e.level++
	}
	if len(j.entries) >= j.maxEntries {
		j.evictLocked(now)
	}
	j.entries[key] = e
	return duration, usedLevel
}

// Ban, yonetici tarafindan dogrudan ban uygular.
func (j *Jail) Ban(key string, d time.Duration) {
	j.mu.Lock()
	defer j.mu.Unlock()
	now := time.Now()
	e := j.entries[key]
	if e == nil {
		e = &jailEntry{}
	}
	e.until = now.Add(d)
	e.last = now
	j.entries[key] = e
}

// Unban, anahtarin banini kaldirir.
func (j *Jail) Unban(key string) {
	j.mu.Lock()
	delete(j.entries, key)
	j.mu.Unlock()
}

// Snapshot, aktif banlari kalan sureleriyle dondurur.
func (j *Jail) Snapshot(limit int) map[string]string {
	j.mu.Lock()
	defer j.mu.Unlock()
	now := time.Now()
	out := map[string]string{}
	for key, e := range j.entries {
		if e.until.After(now) {
			out[key] = time.Until(e.until).Round(time.Second).String()
			if len(out) >= limit {
				break
			}
		}
	}
	return out
}

func (j *Jail) evictLocked(now time.Time) {
	for key, e := range j.entries {
		if !e.until.After(now) {
			delete(j.entries, key)
		}
	}
	if len(j.entries) < j.maxEntries {
		return
	}
	var oldestKey string
	var oldest time.Time
	first := true
	for key, e := range j.entries {
		if first || e.last.Before(oldest) {
			oldest = e.last
			oldestKey = key
			first = false
		}
	}
	if !first {
		delete(j.entries, oldestKey)
	}
}

func (j *Jail) gcLoop() {
	ticker := time.NewTicker(time.Minute)
	defer ticker.Stop()
	for {
		select {
		case <-j.stop:
			return
		case now := <-ticker.C:
			j.mu.Lock()
			for key, e := range j.entries {
				if !e.until.After(now) && now.Sub(e.last) > j.resetAfter {
					delete(j.entries, key)
				}
			}
			j.mu.Unlock()
		}
	}
}

// Close, temizlik dongusunu durdurur.
func (j *Jail) Close() {
	j.once.Do(func() { close(j.stop) })
}

func minInt(a, b int) int {
	if a < b {
		return a
	}
	return b
}
