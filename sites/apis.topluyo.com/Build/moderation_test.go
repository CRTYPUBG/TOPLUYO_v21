package main

import "testing"

func TestParseSafetyInfo(t *testing.T) {
	cases := []struct {
		in      string
		wantNil bool
		ok      bool
		score   int
		flags   []string
		partial bool
	}{
		{"", true, false, 0, nil, false},
		{"sf1:0", false, true, 0, []string{}, false},
		{"sf1:23:link_spam,repeated_text", false, true, 23, []string{"link_spam", "repeated_text"}, false},
		{"sf1:101", false, false, 0, []string{}, false},
		{"sf1:-1", false, false, 0, []string{}, false},
		{"sf1:abc", false, false, 0, []string{}, false},
		{"sf2:10", false, false, 0, []string{}, false},
		{"bozuk", false, false, 0, []string{}, false},
		{"sf1:10,link_spam", false, false, 0, []string{}, false},
		{"sf1:10:link_spam,bilinmeyen", false, true, 10, []string{"link_spam"}, true},
	}
	for _, c := range cases {
		got := ParseSafetyInfo(c.in)
		if c.wantNil {
			if got != nil {
				t.Fatalf("%q: nil beklenirdi, %+v", c.in, got)
			}
			continue
		}
		if got == nil {
			t.Fatalf("%q: sonuc nil", c.in)
		}
		if got.Ok != c.ok || got.Score != c.score || got.Partial != c.partial {
			t.Fatalf("%q: beklenmeyen sonuc %+v", c.in, got)
		}
		if len(got.Flags) != len(c.flags) {
			t.Fatalf("%q: bayraklar %v, beklenen %v", c.in, got.Flags, c.flags)
		}
		for i := range c.flags {
			if got.Flags[i] != c.flags[i] {
				t.Fatalf("%q: bayraklar %v, beklenen %v", c.in, got.Flags, c.flags)
			}
		}
	}
}

func TestIsModerator(t *testing.T) {
	if !Is_Moderator(ModerationUserID) {
		t.Fatal("moderator id kabul edilmeli")
	}
	if Is_Moderator(ModerationUserID+1) || Is_Moderator(0) {
		t.Fatal("normal kullanici moderator sayilmamali")
	}
}
