package guard

import (
	"net/http"
	"testing"
	"time"
)

func TestFingerprintDistinguishesClientsBehindSameIP(t *testing.T) {
	h1 := http.Header{}
	h1.Set("User-Agent", "Mozilla/5.0 (Android 14)")
	h2 := http.Header{}
	h2.Set("User-Agent", "Mozilla/5.0 (Windows NT 10.0)")

	f1 := Fingerprint("88.255.1.1", h1, "session-a")
	f2 := Fingerprint("88.255.1.1", h2, "session-a")
	f3 := Fingerprint("88.255.1.1", h1, "session-b")

	if f1 == f2 {
		t.Fatal("farkli UA ayni parmak izini verdi")
	}
	if f1 == f3 {
		t.Fatal("farkli oturum ayni parmak izini verdi")
	}
	if again := Fingerprint("88.255.1.1", h1, "session-a"); again != f1 {
		t.Fatal("parmak izi deterministik degil")
	}
}

func TestScoreDecays(t *testing.T) {
	s := NewScore(50 * time.Millisecond)
	defer s.Close()

	if v := s.Add("k", 100); v != 100 {
		t.Fatalf("ilk puan = %v", v)
	}
	time.Sleep(60 * time.Millisecond)
	v := s.Get("k")
	if v <= 0 || v >= 100 {
		t.Fatalf("puan azalmadi: %v", v)
	}
	time.Sleep(300 * time.Millisecond)
	if v := s.Get("k"); v > 5 {
		t.Fatalf("puan yeterince azalmadi: %v", v)
	}
}

func TestJailEscalates(t *testing.T) {
	j := NewJail([]time.Duration{time.Minute, 15 * time.Minute, time.Hour}, time.Hour)
	defer j.Close()

	if banned, _ := j.Banned("x"); banned {
		t.Fatal("ban olmadan banli gorundu")
	}
	first, level := j.Strike("x")
	if first != time.Minute || level != 0 {
		t.Fatalf("ilk ceza: %v seviye %d", first, level)
	}
	if banned, remaining := j.Banned("x"); !banned || remaining <= 0 {
		t.Fatal("ilk ceza banlamadi")
	}
	second, _ := j.Strike("x")
	if second != 15*time.Minute {
		t.Fatalf("ikinci ceza: %v", second)
	}
	j.Unban("x")
	if banned, _ := j.Banned("x"); banned {
		t.Fatal("unban sonrasi hala banli")
	}
}
