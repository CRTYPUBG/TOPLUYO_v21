package main

// Bu testler gercek veritabani/API gerektirmeyen saf yardimcilari hedefler.
// DB'ye ihtiyac duyan testler MYSQL_TEST_DSN tanimli degilse atlanir.

import (
	"database/sql"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"reflect"
	"sort"
	"strings"
	"testing"
	"time"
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

func TestIsSessionToken(t *testing.T) {
	hex64 := ""
	for i := 0; i < 64; i++ {
		hex64 += "a"
	}
	hex128 := hex64 + hex64
	cases := []struct {
		name  string
		token string
		want  bool
	}{
		{"yeni 64 hex", hex64, true},
		{"eski 128 hex", hex128, true},
		{"buyuk harf hex", "ABCDEF0123456789" + hex64[16:], true},
		{"bos", "", false},
		{"kisa", hex64[:63], false},
		{"uzun", hex128 + "a", false},
		{"hex olmayan", "z" + hex64[1:], false},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			if got := isSessionToken(c.token); got != c.want {
				t.Fatalf("isSessionToken(%q...) = %v, beklenen %v", c.token[:min(len(c.token), 8)], got, c.want)
			}
		})
	}
}

func TestSha256Hex(t *testing.T) {
	cases := []struct{ in, want string }{
		{"", "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"},
		{"abc", "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"},
	}
	for _, c := range cases {
		if got := sha256_hex(c.in); got != c.want {
			t.Errorf("sha256_hex(%q) = %q, beklenen %q", c.in, got, c.want)
		}
	}
}

func TestUserVerifyCode(t *testing.T) {
	code, hash := User_Verify_Code()
	if !strings.HasPrefix(code, "verify") {
		t.Fatalf("kod %q 'verify' ile baslamali", code)
	}
	if len(code) != 38 {
		t.Fatalf("kod uzunlugu %d, beklenen 38 (verify + 32 hex)", len(code))
	}
	if hash != sha256_hex(code) {
		t.Fatal("hash, kodun sha256 ozeti olmali")
	}
	if len(hash) != 64 {
		t.Fatalf("hash uzunlugu %d, beklenen 64", len(hash))
	}
}

// TestEmailQueueAndVerifyHelpersRequiresDB: email_list kuyrugu ve dogrulama
// kodu yardimcilarini gercek sema uzerinde dener. MYSQL_TEST_DSN tanimli
// degilse atlanir; test kendi kayitlarini temizler.
func TestEmailQueueAndVerifyHelpersRequiresDB(t *testing.T) {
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

	if !EmailList_Has_Column("status") {
		t.Skip("email_list yeni sema (status) yok: kuyruk durum testi atlandi")
	}

	const testAddress = "kod-test@example.com"
	defer func() {
		conn.Exec("DELETE FROM email_list WHERE address=?", testAddress)
		conn.Exec("DELETE FROM user WHERE email=?", testAddress)
	}()

	// 1) Kuyruk girisini durum kolonlariyla yaz.
	id := EmailQueue_Insert(testAddress, "konu", "govde", "gonderen")
	if id == 0 {
		t.Fatal("EmailQueue_Insert kayit olusturamadi")
	}
	var status, attempts int
	var sender string
	if err := conn.QueryRow("SELECT `status`, `attempts`, `sender` FROM `email_list` WHERE `id`=?", id).Scan(&status, &attempts, &sender); err != nil {
		t.Fatalf("kuyruk kaydi okunamadi: %v", err)
	}
	if status != Email_Status_Queued || attempts != 0 || sender != "gonderen" {
		t.Fatalf("kuyruk kaydi = status %d, attempts %d, sender %q", status, attempts, sender)
	}

	// 2) Hata: deneme artar, hata metni 500 karaktere kirpilir.
	EmailQueue_MarkFailed(id, strings.Repeat("x", 600))
	var errLen int
	if err := conn.QueryRow("SELECT `status`, `attempts`, CHAR_LENGTH(`error`) FROM `email_list` WHERE `id`=?", id).Scan(&status, &attempts, &errLen); err != nil {
		t.Fatalf("hata durumu okunamadi: %v", err)
	}
	if status != Email_Status_Failed || attempts != 1 || errLen != 500 {
		t.Fatalf("hata kaydi = status %d, attempts %d, error uzunlugu %d", status, attempts, errLen)
	}

	// 3) Basari: sent_at dolar, hata temizlenir.
	EmailQueue_MarkSent(id)
	var sentAt sql.NullString
	var errText string
	if err := conn.QueryRow("SELECT `status`, `attempts`, `sent_at`, `error` FROM `email_list` WHERE `id`=?", id).Scan(&status, &attempts, &sentAt, &errText); err != nil {
		t.Fatalf("gonderim durumu okunamadi: %v", err)
	}
	if status != Email_Status_Sent || attempts != 2 || !sentAt.Valid || errText != "" {
		t.Fatalf("gonderim kaydi = status %d, attempts %d, sent_at %v, error %q", status, attempts, sentAt, errText)
	}

	// 4) Dogrulama kodu duz metin degil sha256 olarak saklanir.
	suffix := fmt.Sprintf("%d", time.Now().UnixNano())
	res, err := conn.Exec("INSERT INTO `user` (`hash`,`nick`,`name`,`email`,`pass`) VALUES (?,?,?,?,'')",
		random_hex(8), "t"+suffix, "Kod Test", testAddress)
	if err != nil {
		t.Fatalf("test kullanicisi olusturulamadi: %v", err)
	}
	uid, _ := res.LastInsertId()
	code, _ := User_Verify_Code()
	if !User_Verify_Send(int(uid), testAddress, "Kod Test", code) {
		t.Fatal("User_Verify_Send basarisiz")
	}
	var stored string
	if err := conn.QueryRow("SELECT `email_verify_code` FROM `user` WHERE `id`=?", uid).Scan(&stored); err != nil {
		t.Fatalf("kod okunamadi: %v", err)
	}
	if stored != sha256_hex(code) || len(stored) != 64 {
		t.Fatalf("saklanan kod %q: sha256 ozeti beklenirdi", stored)
	}

	// 5) Tek kullanimlik tuketim: ilk UPDATE 1, ikinci 0 satir etkiler.
	consume := func() int64 {
		res, err := conn.Exec("UPDATE `user` SET `email_verify_code`='', `email_verify`=1 WHERE `id`=? AND `email_verify_code`=?", uid, stored)
		if err != nil {
			t.Fatalf("tuketim hatasi: %v", err)
		}
		n, _ := res.RowsAffected()
		return n
	}
	if n := consume(); n != 1 {
		t.Fatalf("ilk tuketim %d satir, beklenen 1", n)
	}
	if n := consume(); n != 0 {
		t.Fatalf("ikinci tuketim %d satir, beklenen 0 (tek kullanimlik)", n)
	}
}

// TestRegisterAndVerifyRequiresDB: kayit -> e-posta kuyrugu -> dogrulama
// akisini gercek sema uzerinde uctan uca dener. MYSQL_TEST_DSN yoksa atlanir.
func TestRegisterAndVerifyRequiresDB(t *testing.T) {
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

	suffix := fmt.Sprintf("%d", time.Now().UnixNano())
	email := "kodtest" + suffix + "@gmail.com"
	nick := "kodtest" + suffix
	defer func() {
		var uid int
		conn.QueryRow("SELECT `id` FROM `user` WHERE `email`=?", email).Scan(&uid)
		if uid > 0 {
			conn.Exec("DELETE FROM `session` WHERE `user_id`=?", uid)
		}
		conn.Exec("DELETE FROM `user` WHERE `email`=?", email)
		conn.Exec("DELETE FROM `email_list` WHERE `address`=?", email)
	}()

	req := httptest.NewRequest(http.MethodPost, "/!api/user/register", nil)
	req.RemoteAddr = "127.0.0.1:45678"
	req.Header.Set("X-Forwarded-For", "192.0.2.201")
	res := Route_User_Register(req, map[string]interface{}{
		"email": email,
		"pass":  "Test1234!",
		"nick":  nick,
		"name":  "Kod Test",
	})
	if res.Status != "success" {
		t.Fatalf("kayit basarisiz: %s", res.Message)
	}

	var body string
	if err := conn.QueryRow("SELECT `body` FROM `email_list` WHERE `address`=? ORDER BY `id` DESC LIMIT 1", email).Scan(&body); err != nil {
		t.Fatalf("dogrulama e-postasi kuyrukta yok: %v", err)
	}
	idx := strings.LastIndex(body, "code=")
	if idx < 0 {
		t.Fatalf("e-posta govdesinde kod yok: %q", body)
	}
	code := strings.TrimSpace(body[idx+len("code="):])
	if len(code) != 38 {
		t.Fatalf("kod uzunlugu %d, beklenen 38", len(code))
	}

	var stored string
	conn.QueryRow("SELECT `email_verify_code` FROM `user` WHERE `email`=?", email).Scan(&stored)
	if stored != sha256_hex(code) {
		t.Fatalf("DB'de duz metin kod var: %q", stored)
	}

	res = Route_User_Register_Verify(req, map[string]interface{}{"code": code})
	if res.Status != "success" {
		t.Fatalf("dogrulama basarisiz: %s", res.Message)
	}
	token, _ := res.Data.(string)
	if !isSessionToken(token) {
		t.Fatalf("oturum belirteci gecersiz: %q", token)
	}

	// Ayni kod ikinci kez kullanilamaz.
	res = Route_User_Register_Verify(req, map[string]interface{}{"code": code})
	if res.Status == "success" {
		t.Fatal("kod ikinci kez kabul edildi (tek kullanimlik olmali)")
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

// TestJoinReadsParity: JOIN_READS kapali (CSV) ve acik (join tablolari) okuma
// yollarinin ayni sonucu verdigini gercek veriyle karsilastirir.
// MYSQL_TEST_DSN tanimli degilse atlanir.
func TestJoinReadsParity(t *testing.T) {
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

	oldDB := db
	db = conn
	defer func() { db = oldDB }()

	oldFlag := joinReads
	defer func() { joinReads = oldFlag }()

	// CSV'nin sirasi garanti degil: id kumesi olarak karsilastir.
	norm := func(csv string) string {
		ids := SplitInt(csv)
		sort.Ints(ids)
		return JoinInt(ids)
	}

	checked := 0
	compare := func(name string, csvValue, joinValue interface{}) {
		t.Helper()
		if !reflect.DeepEqual(csvValue, joinValue) {
			t.Errorf("%s: CSV modu %v, join modu %v", name, csvValue, joinValue)
		}
		checked++
	}

	// Orneklem: tum uyeler, grup sahipleri, site yoneticisi ve uye olmayan bir kullanici.
	users := SelectInts("SELECT DISTINCT `user_id` FROM `member`")
	users = append(users, SelectInts("SELECT DISTINCT `owner_id` FROM `group`")...)
	users = append(users, 11, 2000000000)
	groups := SelectInts("SELECT `id` FROM `group` ORDER BY `id`")
	channels := SelectInts("SELECT `id` FROM `channel` ORDER BY `id`")

	// 1) Kanal izin gucu ve okunabilir kanal listesi.
	for _, channelID := range channels {
		groupID := SelectInt("SELECT `group_id` FROM `channel` WHERE `id`=?", channelID)
		for _, userID := range users {
			joinReads = false
			csvPower := Func_Permission_Channel(channelID, userID)
			csvChannels := Can_Read_Channel_IDS(groupID, userID)
			joinReads = true
			joinPower := Func_Permission_Channel(channelID, userID)
			joinChannels := Can_Read_Channel_IDS(groupID, userID)
			compare(fmt.Sprintf("Func_Permission_Channel(channel=%d,user=%d)", channelID, userID), csvPower, joinPower)
			compare(fmt.Sprintf("Can_Read_Channel_IDS(group=%d,user=%d)", groupID, userID), csvChannels, joinChannels)
			if channelID == channels[0] {
				t.Logf("ornek channel=%d user=%d: power CSV=%d join=%d | okunabilir kanallar CSV=%v join=%v", channelID, userID, csvPower, joinPower, csvChannels, joinChannels)
			}
		}
	}

	// 2) Grup yetki modeli (rol gucu, uyelik, blok).
	for _, groupID := range groups {
		for _, userID := range users {
			joinReads = false
			csvPower := Func_Permission_Power(groupID, userID)
			joinReads = true
			joinPower := Func_Permission_Power(groupID, userID)
			compare(fmt.Sprintf("Func_Permission_Power(group=%d,user=%d)", groupID, userID), csvPower, joinPower)
		}
	}

	// 3) Uye modeli (role_ids/crew_ids) ve crew uyelik listesi.
	type memberPair struct{ groupID, userID int }
	var members []memberPair
	rows, err := db.Query("SELECT `group_id`,`user_id` FROM `member` ORDER BY `id`")
	if err != nil {
		t.Fatalf("member listesi okunamadi: %v", err)
	}
	for rows.Next() {
		var p memberPair
		if err := rows.Scan(&p.groupID, &p.userID); err != nil {
			rows.Close()
			t.Fatalf("member satiri okunamadi: %v", err)
		}
		members = append(members, p)
	}
	rows.Close()

	for _, m := range members {
		joinReads = false
		csvMember := Model_Member_From_GroupID(m.groupID, m.userID)
		var csvCrew string
		// Rotalardaki ile ayni sorgu: NULL sonucu yok sayilir.
		db.QueryRow("SELECT GROUP_CONCAT(`id` ORDER BY `id` SEPARATOR ',') AS ids FROM `crew` WHERE FIND_IN_SET( `id`, (SELECT `crew_ids` FROM `member` WHERE `group_id`=? AND `user_id`=? ))", m.groupID, m.userID).Scan(&csvCrew)

		joinReads = true
		joinMember := Model_Member_From_GroupID_Read(m.groupID, m.userID)
		joinCrew := Join_Member_CrewList(m.groupID, m.userID)

		if csvMember == nil || joinMember == nil {
			t.Fatalf("member(group=%d,user=%d) bulunamadi", m.groupID, m.userID)
		}
		compare(fmt.Sprintf("member.role_ids(group=%d,user=%d)", m.groupID, m.userID), norm(csvMember.RoleIDS), norm(joinMember.RoleIDS))
		compare(fmt.Sprintf("member.crew_ids(group=%d,user=%d)", m.groupID, m.userID), norm(csvMember.CrewIDS), norm(joinMember.CrewIDS))
		compare(fmt.Sprintf("crew.list(group=%d,user=%d)", m.groupID, m.userID), norm(csvCrew), norm(joinCrew))
	}

	// 4) Rozet sahipligi.
	badgeIDs := SelectInts("SELECT `id` FROM `badge` ORDER BY `id`")
	for _, badgeID := range badgeIDs {
		for _, userID := range users {
			joinReads = false
			csvHas := SelectInt("SELECT `id` FROM `user` WHERE FIND_IN_SET(?,`badges`) AND `id`=?", badgeID, userID) != 0
			joinReads = true
			joinHas := Join_User_Has_Badge(userID, badgeID)
			compare(fmt.Sprintf("badge=%d,user=%d", badgeID, userID), csvHas, joinHas)
		}
	}

	if checked == 0 {
		t.Fatal("hicbir karsilastirma yapilmadi")
	}
	t.Logf("%d karsilastirma: CSV ve join okuma modlari ayni sonucu verdi", checked)
}
