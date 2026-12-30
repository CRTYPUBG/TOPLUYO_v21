package main

import (
	"bytes"
	"database/sql"
	"encoding/json"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestIsValidPushEndpoint(t *testing.T) {
	valid := []string{
		"https://fcm.googleapis.com/fcm/send/abc123",
		"https://updates.push.services.mozilla.com/wpush/v2/abc",
		"https://web.push.apple.com/QAbc",
		"https://wns2-par02p.notify.windows.com/w/?token=abc",
	}
	for _, endpoint := range valid {
		if !IsValidPushEndpoint(endpoint) {
			t.Errorf("gecerli push endpoint reddedildi: %s", endpoint)
		}
	}
	invalid := []string{
		"",
		"http://fcm.googleapis.com/fcm/send/abc",
		"https://localhost/fcm/send/abc",
		"https://127.0.0.1/fcm/send/abc",
		"https://[::1]/fcm/send/abc",
		"https://evil.com/fcm/send/abc",
		"https://example.googleapis.com/fcm/send/x",
		"https://storage.googleapis.com/x",
		"https://evil.mozilla.com/x",
		"https://evil.apple.com/x",
		"https://evilgoogleapis.com/fcm/send/abc",
		"https://fcm.googleapis.com.evil.com/fcm/send/abc",
		"https://notify.windows.com.evil.com/x",
		"https://user:pass@fcm.googleapis.com/x",
		"https://fcm.googleapis.com/" + strings.Repeat("a", 2100),
		"ftp://fcm.googleapis.com/x",
	}
	for _, endpoint := range invalid {
		if IsValidPushEndpoint(endpoint) {
			t.Errorf("gecersiz push endpoint kabul edildi: %s", endpoint)
		}
	}
	if CreateFCMSubscription("https://evil.com/x;;a;;b") != nil {
		t.Fatal("gecersiz endpoint icin abonelik olusturulmamali")
	}
	if CreateFCMSubscription("https://fcm.googleapis.com/fcm/send/abc;;p;;a") == nil {
		t.Fatal("gecerli endpoint icin abonelik olusturulmali")
	}
}

func TestIsValidURLBlocksPrivateTargets(t *testing.T) {
	valid := []string{
		"https://example.com/app",
		"http://8.8.8.8/hook",
		"https://sub.topluyo.com:8443/ok",
	}
	for _, raw := range valid {
		if !IsValidURL(raw) {
			t.Errorf("gecerli URL reddedildi: %s", raw)
		}
	}
	invalid := []string{
		"",
		"javascript:alert(1)",
		"ftp://example.com/x",
		"http://localhost/x",
		"http://foo.localhost/x",
		"http://printer.local/x",
		"http://metadata.internal/x",
		"http://127.0.0.1/x",
		"http://10.0.0.5/x",
		"http://172.16.1.1/x",
		"http://192.168.1.1/x",
		"http://169.254.169.254/latest/meta-data",
		"http://[::1]/x",
		"https://user:pass@example.com/x",
		"http://intranet/x",
		"http://127.1/x",
		"http://0x7f.1/x",
		"http://100.64.0.1/x",
		"http://224.0.0.1/x",
	}
	for _, raw := range invalid {
		if IsValidURL(raw) {
			t.Errorf("gecersiz URL kabul edildi: %s", raw)
		}
	}
}

func TestEscapeLike(t *testing.T) {
	got := escapeLike(`50%_a\b`)
	want := `50\%\_a\\b`
	if got != want {
		t.Fatalf("escapeLike = %q, beklenen %q", got, want)
	}
}

func TestFuncUserIPAddressTrust(t *testing.T) {
	// Genel IP'den gelen istekte istemcinin kendi XFF basligi yok sayilir.
	req := httptest.NewRequest("GET", "/", nil)
	req.RemoteAddr = "203.0.113.9:5555"
	req.Header.Set("X-Forwarded-For", "1.2.3.4")
	if got := Func_User_IP_Address(req); got != "203.0.113.9" {
		t.Fatalf("genel IP'de sahte XFF kabul edildi: %s", got)
	}
	// Yerel ters proxy'den gelen istekte baslik (gecerli IP ise) kullanilir.
	req = httptest.NewRequest("GET", "/", nil)
	req.RemoteAddr = "127.0.0.1:5555"
	req.Header.Set("CF-Connecting-IP", "198.51.100.7")
	if got := Func_User_IP_Address(req); got != "198.51.100.7" {
		t.Fatalf("guvenilir proxy basligi kullanilmadi: %s", got)
	}
	// Gecersiz baslik degeri yok sayilir, RemoteAddr'e dusulur.
	req = httptest.NewRequest("GET", "/", nil)
	req.RemoteAddr = "127.0.0.1:5555"
	req.Header.Set("X-Forwarded-For", "not-an-ip")
	if got := Func_User_IP_Address(req); got != "127.0.0.1" {
		t.Fatalf("gecersiz IP basligi kabul edildi: %s", got)
	}
}

func TestClearPrivateSecrets(t *testing.T) {
	u := &Struct_Model_Private_User{Pass: "hash", DATA2fa: "secret", EmailVerifyCode: "code"}
	clean := clearPrivateSecrets(u)
	if clean.Pass != "" || clean.DATA2fa != "" || clean.EmailVerifyCode != "" {
		t.Fatalf("ozel alanlar temizlenmedi: %+v", clean)
	}
	if clearPrivateSecrets(nil) != nil {
		t.Fatal("nil girdi nil donmeli")
	}
}

func openUploadScratchDB(t *testing.T) {
	t.Helper()
	root, err := sql.Open("mysql", "root:@tcp(127.0.0.1:3306)/")
	if err != nil || root.Ping() != nil {
		t.Skip("yerel MariaDB root erisimi yok")
	}
	defer root.Close()

	const scratch = "db_upload_test"
	if _, err := root.Exec("DROP DATABASE IF EXISTS " + scratch); err != nil {
		t.Skip("gecici veritabani olusturulamadi: " + err.Error())
	}
	if _, err := root.Exec("CREATE DATABASE " + scratch); err != nil {
		t.Skip("gecici veritabani olusturulamadi: " + err.Error())
	}
	scratchDB, err := sql.Open("mysql", "root:@tcp(127.0.0.1:3306)/"+scratch+"?parseTime=true")
	if err != nil {
		t.Fatal(err)
	}
	statements := []string{
		"CREATE TABLE `user` (`id` int NOT NULL, `blocked` int NOT NULL DEFAULT 0, PRIMARY KEY (`id`)) ENGINE=InnoDB",
		"CREATE TABLE `session` (`id` int NOT NULL AUTO_INCREMENT, `user_id` int NOT NULL, `token` varchar(128) NOT NULL, `expire` int NOT NULL DEFAULT 0, PRIMARY KEY (`id`)) ENGINE=InnoDB",
		"CREATE TABLE `limit` (`id` int NOT NULL AUTO_INCREMENT, `user_id` int NOT NULL, `namespace` varchar(64) NOT NULL, `created_at` datetime NOT NULL DEFAULT current_timestamp(), PRIMARY KEY (`id`)) ENGINE=InnoDB",
		"CREATE TABLE `group` (`id` int NOT NULL, `owner_id` int NOT NULL, `blocked` int NOT NULL DEFAULT 0, `everyone_member` int NOT NULL DEFAULT 1, PRIMARY KEY (`id`)) ENGINE=InnoDB",
		"CREATE TABLE `member` (`group_id` int NOT NULL, `user_id` int NOT NULL, `role_ids` varchar(255) NOT NULL DEFAULT '', `block` int NOT NULL DEFAULT 0, PRIMARY KEY (`group_id`,`user_id`)) ENGINE=InnoDB",
		"CREATE TABLE `role` (`id` int NOT NULL, `power_group` int NOT NULL DEFAULT 0, `power_role` int NOT NULL DEFAULT 0, `power_member` int NOT NULL DEFAULT 0, `power_channel` int NOT NULL DEFAULT 0, `power_room` int NOT NULL DEFAULT 0, `power_post` int NOT NULL DEFAULT 0, `power_team` int NOT NULL DEFAULT 0, `power_mention` int NOT NULL DEFAULT 0, PRIMARY KEY (`id`)) ENGINE=InnoDB",
		"CREATE TABLE `community_user_roles` (`id` int NOT NULL AUTO_INCREMENT, `community_id` int NOT NULL, `user_id` int NOT NULL, `role` varchar(16) NOT NULL, `assigned_by` int NOT NULL DEFAULT 0, `created_at` datetime NOT NULL DEFAULT current_timestamp(), PRIMARY KEY (`id`), UNIQUE KEY `uniq_community_user_role` (`community_id`,`user_id`)) ENGINE=InnoDB",
	}
	for _, statement := range statements {
		if _, err := scratchDB.Exec(statement); err != nil {
			t.Fatal(err)
		}
	}
	exec := func(query string, args ...interface{}) {
		t.Helper()
		if _, err := scratchDB.Exec(query, args...); err != nil {
			t.Fatal(err)
		}
	}
	exec("INSERT INTO `user` (`id`) VALUES (1),(2)")
	exec("INSERT INTO `session` (`user_id`,`token`,`expire`) VALUES (1,'owner-token',9999999999),(2,'member-token',9999999999)")
	exec("INSERT INTO `group` (`id`,`owner_id`) VALUES (10,1)")
	exec("INSERT INTO `member` (`group_id`,`user_id`,`role_ids`) VALUES (10,1,''),(10,2,'')")

	old := db
	db = scratchDB
	t.Cleanup(func() {
		db = old
		scratchDB.Close()
		root2, err := sql.Open("mysql", "root:@tcp(127.0.0.1:3306)/")
		if err == nil {
			root2.Exec("DROP DATABASE IF EXISTS " + scratch)
			root2.Close()
		}
	})
}

func uploadMultipartRequest(t *testing.T, token string) *http.Request {
	t.Helper()
	var buf bytes.Buffer
	mw := multipart.NewWriter(&buf)
	mw.WriteField("type", "group")
	mw.WriteField("group_id", "10")
	part, err := mw.CreateFormFile("file", "test.webp")
	if err != nil {
		t.Fatal(err)
	}
	// Gecerli RIFF/WEBP basligi (12 bayt)
	part.Write([]byte("RIFF\x1a\x00\x00\x00WEBPVP8 "))
	mw.Close()
	req := httptest.NewRequest("POST", "/!upload", &buf)
	req.Header.Set("Content-Type", mw.FormDataContentType())
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	return req
}

func uploadResult(t *testing.T, rec *httptest.ResponseRecorder) (string, string) {
	t.Helper()
	var out struct {
		Status  string          `json:"status"`
		Message string          `json:"message"`
		Data    json.RawMessage `json:"data"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &out); err != nil {
		t.Fatalf("yanit ayristirilamadi: %v body=%s", err, rec.Body.String())
	}
	return out.Status, out.Message
}

func TestUploadRequiresAuthAndCommunityPermission(t *testing.T) {
	openUploadScratchDB(t)
	t.Setenv("IMAGEKIT_PRIVATE_KEY", "")
	oldUpload := UPLOAD_PATH
	UPLOAD_PATH = t.TempDir() + string(os.PathSeparator)
	t.Cleanup(func() { UPLOAD_PATH = oldUpload })

	// 1) Oturumsuz istek reddedilir.
	rec := httptest.NewRecorder()
	Upload(rec, uploadMultipartRequest(t, ""))
	if status, _ := uploadResult(t, rec); status != "error" {
		t.Fatalf("oturumsuz yukleme kabul edildi: %s", rec.Body.String())
	}

	// 2) Topluluk uyesi ama yetkisiz kullanici reddedilir.
	rec = httptest.NewRecorder()
	Upload(rec, uploadMultipartRequest(t, "member-token"))
	if status, msg := uploadResult(t, rec); status != "error" || msg != "permission denied" {
		t.Fatalf("yetkisiz topluluk yuklemesi reddedilmeliydi: %s", rec.Body.String())
	}

	// 3) Topluluk sahibi yukleyebilir (yerel CDN yedek yolu).
	rec = httptest.NewRecorder()
	Upload(rec, uploadMultipartRequest(t, "owner-token"))
	if status, msg := uploadResult(t, rec); status != "success" {
		t.Fatalf("sahip yuklemesi basarili olmaliydi: status=%s msg=%s body=%s", status, msg, rec.Body.String())
	}
	matches, _ := filepath.Glob(filepath.Join(UPLOAD_PATH, "group", "10-*.webp"))
	if len(matches) != 1 {
		t.Fatalf("yuklenen dosya beklenen yolda bulunamadi: %v", matches)
	}

	// 4) Sahte .webp (RIFF/WEBP olmayan icerik) reddedilir.
	var buf bytes.Buffer
	mw := multipart.NewWriter(&buf)
	mw.WriteField("type", "group")
	mw.WriteField("group_id", "10")
	part, _ := mw.CreateFormFile("file", "fake.webp")
	part.Write([]byte("<script>alert(1)</script>"))
	mw.Close()
	req := httptest.NewRequest("POST", "/!upload", &buf)
	req.Header.Set("Content-Type", mw.FormDataContentType())
	req.Header.Set("Authorization", "Bearer owner-token")
	rec = httptest.NewRecorder()
	Upload(rec, req)
	if status, msg := uploadResult(t, rec); status != "error" || msg != "invalid image content" {
		t.Fatalf("sahte webp reddedilmeliydi: %s", rec.Body.String())
	}
}

func TestLogoutClearsAuthCookies(t *testing.T) {
	req := httptest.NewRequest("POST", "/!api/user/logout", nil)
	req.AddCookie(&http.Cookie{Name: "auth_session", Value: "oturum-tokeni"})
	ok := Success(1, "logged out")

	if !logoutShouldClearCookies(req, ok, map[string]interface{}{}) {
		t.Fatal("tam cikista cerezler silinmeliydi")
	}
	if logoutShouldClearCookies(req, ok, map[string]interface{}{"device_id": float64(5)}) {
		t.Fatal("hedefli cihaz cikisinda cerezler silinmemeli")
	}
	if logoutShouldClearCookies(req, ok, map[string]interface{}{"other": "x"}) {
		t.Fatal("other cikisinda cerezler silinmemeli")
	}
	if logoutShouldClearCookies(req, Error(nil, "hata"), map[string]interface{}{}) {
		t.Fatal("basarisiz cikista cerezler silinmemeli")
	}

	rec := httptest.NewRecorder()
	clearAuthSessionCookies(rec, req)
	found := map[string]bool{}
	for _, c := range rec.Result().Cookies() {
		if c.MaxAge == -1 {
			found[c.Name] = true
		}
	}
	if !found["auth_session"] || !found["TopluyoACCESS"] {
		t.Fatalf("cikista iki cerez de MaxAge=-1 ile silinmeliydi: %+v", rec.Result().Cookies())
	}
}
