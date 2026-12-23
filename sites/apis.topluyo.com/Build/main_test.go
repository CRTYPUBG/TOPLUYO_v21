package main

// Bu testler gercek veritabani/API gerektirmeyen saf yardimcilari hedefler.
// DB'ye ihtiyac duyan testler MYSQL_TEST_DSN tanimli degilse atlanir.

import (
	"database/sql"
	"os"
	"testing"
)

func TestAbuseFilterNormalize(t *testing.T) {
	cases := []struct {
		in   string
		want string
	}{
		{"AMK", "amk"},
		{"İstanbul!", "istanbul"},
		{"Şerefsiz", "şerefsiz"},
		{"a.b-c 1", "abc1"},
		{"", ""},
	}
	for _, c := range cases {
		if got := Abuse_Filter_Normalize(c.in); got != c.want {
			t.Errorf("Abuse_Filter_Normalize(%q) = %q, beklenen %q", c.in, got, c.want)
		}
	}
}

func TestAbuseFilterTextMasksMatchedWords(t *testing.T) {
	cases := []struct {
		in   string
		want string
	}{
		{"amk", "a**"},
		{"AMK", "A**"},
		{"Bu amk mesaj", "Bu a** mesaj"},
		{"piç", "p**"},
		{"götveren", "g*******"},
		{"siktir!", "s*****!"},
		{"amk, amk", "a**, a**"},
	}
	for _, c := range cases {
		if got := Abuse_Filter_Text(c.in); got != c.want {
			t.Errorf("Abuse_Filter_Text(%q) = %q, beklenen %q", c.in, got, c.want)
		}
	}
}

func TestAbuseFilterTextLeavesCleanText(t *testing.T) {
	cases := []string{
		"merhaba dünya",
		"",
		"... !!! 123",
		// Bilinen sinir: kelime ortasindaki noktalama eslesmeyi bozar.
		"s.i.k",
	}
	for _, text := range cases {
		if got := Abuse_Filter_Text(text); got != text {
			t.Errorf("Abuse_Filter_Text(%q) metni degistirdi: %q", text, got)
		}
	}
}

func TestNormalizeEmail(t *testing.T) {
	cases := []struct {
		in   string
		want string
	}{
		{"  John.Doe@GMAIL.com ", "JohnDoe@gmail.com"},
		{"user.name@example.com", "user.name@example.com"},
		{"user@googlemail.com", "user@googlemail.com"},
		{"Foo", "foo"},
		{"A@B@C", "a@b@c"},
		{"", ""},
	}
	for _, c := range cases {
		if got := NormalizeEmail(c.in); got != c.want {
			t.Errorf("NormalizeEmail(%q) = %q, beklenen %q", c.in, got, c.want)
		}
	}
}

func TestIsUploadedImageURL(t *testing.T) {
	cases := []struct {
		name  string
		value string
		want  bool
	}{
		{"bos", "", false},
		{"cdn yolu", "CDN::/uploads/avatar.png", true},
		{"cdn kok dizin", "CDN::/", false},
		{"cdn mutlak yol", "CDN:://etc/passwd", false},
		{"cdn ust dizin", "CDN::/../secret", false},
		{"cdn arada ust dizin", "CDN::/a/../b.png", false},
		{"cdn nokta nokta", "CDN::/..", false},
		{"ters bolu", `CDN::/a\b.png`, false},
		{"kontrol karakteri", "CDN::/a\nb.png", false},
		{"topluyo cdn", "https://cdn.topluyo.com/a.png", true},
		{"imagekit varsayilan", "https://ik.imagekit.io/8je6i9yay/a.png", true},
		{"yabanci kaynak", "https://evil.example/a.png", false},
		{"duz metin", "avatar.png", false},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			if got := Is_Uploaded_Image_URL(c.value); got != c.want {
				t.Fatalf("Is_Uploaded_Image_URL(%q) = %v, beklenen %v", c.value, got, c.want)
			}
		})
	}
}

func TestAbuseCanModerateWithoutGroup(t *testing.T) {
	// group_id < 1: gruba baglanamayan kayitlarda yalnizca site yoneticisi (user 11).
	cases := []struct {
		userID  int
		groupID int
		want    bool
	}{
		{11, 0, true},
		{11, -1, true},
		{5, 0, false},
		{0, 0, false},
	}
	for _, c := range cases {
		if got := Abuse_Can_Moderate(c.userID, c.groupID); got != c.want {
			t.Errorf("Abuse_Can_Moderate(%d, %d) = %v, beklenen %v", c.userID, c.groupID, got, c.want)
		}
	}
}

func TestAbuseStatuses(t *testing.T) {
	for _, status := range []string{"open", "reviewed", "actioned", "rejected"} {
		if !Abuse_Statuses[status] {
			t.Errorf("%q gecerli durum olmali", status)
		}
	}
	if len(Abuse_Statuses) != 4 {
		t.Fatalf("durum sayisi %d, beklenen 4", len(Abuse_Statuses))
	}
	if Abuse_Statuses["bilinmeyen"] {
		t.Fatal("bilinmeyen durum kabul edilmemeli")
	}
}

func TestPasswordCharacterHelpers(t *testing.T) {
	if !HasCharacter("abc1!") {
		t.Fatal("harf iceren sifre tespit edilmedi")
	}
	if HasCharacter("123!") {
		t.Fatal("harf olmayan sifre harf iceriyor sayildi")
	}
	if !HasSpecialCharacter("abc!") {
		t.Fatal("ozel karakter tespit edilmedi")
	}
	if HasSpecialCharacter("abc123") {
		t.Fatal("ozel karakter yokken true dondu")
	}
}

func TestIntAndStringParam(t *testing.T) {
	params := map[string]interface{}{"limit": float64(12.9), "nick": "<b>ada</b>", "yanlis": "12"}
	if got := Int(params, "limit"); got != 12 {
		t.Fatalf("Int(limit) = %d, beklenen 12", got)
	}
	if got := Int(params, "yanlis", 7); got != 7 {
		t.Fatalf("Int(yanlis tip) = %d, beklenen varsayilan 7", got)
	}
	if got := Int(params, "yok", 20); got != 20 {
		t.Fatalf("Int(yok) = %d, beklenen varsayilan 20", got)
	}
	if got := String(params, "nick"); got != "&lt;b&gt;ada&lt;/b&gt;" {
		t.Fatalf("String(nick) = %q: HTML kacislanmali", got)
	}
	if got := String(params, "yok", "varsayilan"); got != "varsayilan" {
		t.Fatalf("String(yok) = %q, beklenen varsayilan", got)
	}
}

// TestAbuseHasStatusColumnRequiresDB: sema sorgusu gercek veritabani ister.
// MYSQL_TEST_DSN tanimli degilse atlanir.
func TestAbuseHasStatusColumnRequiresDB(t *testing.T) {
	dsn := os.Getenv("MYSQL_TEST_DSN")
	if dsn == "" {
		t.Skip("MYSQL_TEST_DSN tanimli degil: veritabani gerektiren test atlandi")
	}
	conn, err := sql.Open("mysql", dsn)
	if err != nil {
		t.Fatalf("veritabani acilamadi: %v", err)
	}
	defer conn.Close()
	if err := conn.Ping(); err != nil {
		t.Skipf("veritabanina baglanilamadi: %v", err)
	}

	old := db
	db = conn
	defer func() { db = old }()

	// Paniklememeli; kolon bossa false, varsa true doner.
	_ = Abuse_Has_Status_Column()
}
