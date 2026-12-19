package limiter

import (
	"testing"
	"time"
)

func TestMemoryTokenBucket(t *testing.T) {
	m := NewMemory(time.Minute)
	defer m.Close()

	for i := 0; i < 3; i++ {
		if allowed, _ := m.Allow("k", 1, 3); !allowed {
			t.Fatalf("burst icindeki %d. istek reddedildi", i+1)
		}
	}
	if allowed, _ := m.Allow("k", 1, 3); allowed {
		t.Fatal("burst asildigi halde istek kabul edildi")
	}
	time.Sleep(1100 * time.Millisecond)
	if allowed, _ := m.Allow("k", 1, 3); !allowed {
		t.Fatal("yenilenmeden sonra istek reddedildi")
	}
}

func TestMemoryIsolatesKeys(t *testing.T) {
	m := NewMemory(time.Minute)
	defer m.Close()
	if allowed, _ := m.Allow("a", 1, 1); !allowed {
		t.Fatal("ilk anahtar reddedildi")
	}
	if allowed, _ := m.Allow("b", 1, 1); !allowed {
		t.Fatal("ikinci anahtar birinciden etkilendi")
	}
}

func TestMatcherPrefix(t *testing.T) {
	m := NewMatcher([]Policy{
		{Name: "auth", Paths: []string{"/login"}},
		{Name: "read", Paths: []string{"/feed"}},
	}, 5, 10)

	if p := m.Match("/login/otp"); p.Name != "auth" {
		t.Fatalf("beklenen auth, gelen %s", p.Name)
	}
	if p := m.Match("/feed/1"); p.Name != "read" {
		t.Fatalf("beklenen read, gelen %s", p.Name)
	}
	if p := m.Match("/baska"); p.Name != "default" || p.Rate != 5 {
		t.Fatalf("varsayilan politika: %+v", p)
	}
}
