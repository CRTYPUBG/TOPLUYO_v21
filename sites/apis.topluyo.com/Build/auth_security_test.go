package main

import (
	"database/sql"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/pquerna/otp/totp"
)

// openAuthScratchDB, kimlik dogrulama guvenlik testleri icin gecici veritabani kurar.
func openAuthScratchDB(t *testing.T) {
	t.Helper()
	root, err := sql.Open("mysql", "root:@tcp(127.0.0.1:3306)/")
	if err != nil || root.Ping() != nil {
		t.Skip("yerel MariaDB root erisimi yok")
	}
	defer root.Close()

	const scratch = "db_auth_test"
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
		"CREATE TABLE `user` (`id` int NOT NULL AUTO_INCREMENT, `email` varchar(255) NOT NULL DEFAULT '', `pass` varchar(255) NOT NULL DEFAULT '', `blocked` int NOT NULL DEFAULT 0, `email_verify` int NOT NULL DEFAULT 0, `2fa` varchar(64) NOT NULL DEFAULT '', `2fa_verify` int NOT NULL DEFAULT 0, PRIMARY KEY (`id`)) ENGINE=InnoDB",
		"CREATE TABLE `session` (`id` int NOT NULL AUTO_INCREMENT, `user_id` int NOT NULL, `token` varchar(128) NOT NULL, `ip` varchar(128) NOT NULL DEFAULT '', `info` varchar(256) NOT NULL DEFAULT '', `created_at` int NOT NULL DEFAULT 0, `expire` int NOT NULL DEFAULT 0, PRIMARY KEY (`id`)) ENGINE=InnoDB",
		"CREATE TABLE `limit` (`id` int NOT NULL AUTO_INCREMENT, `user_id` int NOT NULL, `namespace` varchar(64) NOT NULL, `created_at` datetime NOT NULL DEFAULT current_timestamp(), PRIMARY KEY (`id`)) ENGINE=InnoDB",
		"CREATE TABLE `pass_user` (`id` int NOT NULL AUTO_INCREMENT, `user_id` int NOT NULL, `code` varchar(64) NOT NULL DEFAULT '', `created_at` datetime NOT NULL DEFAULT current_timestamp(), PRIMARY KEY (`id`)) ENGINE=InnoDB",
	}
	for _, statement := range statements {
		if _, err := scratchDB.Exec(statement); err != nil {
			t.Fatal(err)
		}
	}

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

func TestLoginTwoFactorGate(t *testing.T) {
	openAuthScratchDB(t)

	const secret = "JBSWY3DPEHPK3PXP" // gecerli base32 test sirri
	passHash := hash_user_pass("Demo1234!")
	if passHash == "" {
		t.Fatal("parola ozeti uretilemedi")
	}
	if _, err := db.Exec("INSERT INTO `user` (`id`,`email`,`pass`,`blocked`,`email_verify`,`2fa`,`2fa_verify`) VALUES (1,'a@b.com',?,0,1,?,1), (2,'c@d.com',?,0,1,'',0)",
		passHash, secret, passHash); err != nil {
		t.Fatal(err)
	}

	sessionCount := func(userID int) int {
		var n int
		db.QueryRow("SELECT COUNT(*) FROM `session` WHERE `user_id`=?", userID).Scan(&n)
		return n
	}

	// Her deneme farkli RemoteAddr ile yapilir: login Limiter'i IP tabanli
	// misafir kimligini anahtarlar ve denemeler birbirinin kotasini tuketmesin.
	attempt := 0
	newLoginReq := func() *http.Request {
		attempt++
		req := httptest.NewRequest("POST", "/!api/user/login", nil)
		req.RemoteAddr = "198.51.100." + string(rune('0'+attempt)) + ":1234"
		return req
	}

	// 1) 2FA kurulu hesap: kodsuz giris reddedilmeli, oturum acilmamali.
	req := newLoginReq()
	res := Route_User_Login(req, map[string]interface{}{"email": "a@b.com", "pass": "Demo1234!"})
	if res.Status != "error" || res.Message != "2fa required" {
		t.Fatalf("kodsuz 2FA girisi reddedilmeli: %+v", res)
	}
	if sessionCount(1) != 0 {
		t.Fatal("2FA basarisizken oturum acilmamali")
	}

	// 2) Yanlis kod da reddedilmeli.
	req = newLoginReq()
	res = Route_User_Login(req, map[string]interface{}{"email": "a@b.com", "pass": "Demo1234!", "code": "000000"})
	if res.Status != "error" || res.Message != "2fa required" {
		t.Fatalf("yanlis 2FA kodu reddedilmeli: %+v", res)
	}
	if sessionCount(1) != 0 {
		t.Fatal("yanlis kodla oturum acilmamali")
	}

	// 3) Dogrulama kodu (totp) ile giris basarili olmali.
	code, err := totp.GenerateCode(secret, time.Now())
	if err != nil {
		t.Fatal(err)
	}
	req = newLoginReq()
	res = Route_User_Login(req, map[string]interface{}{"email": "a@b.com", "pass": "Demo1234!", "code": code})
	if res.Status != "success" {
		t.Fatalf("gecerli 2FA kodu ile giris basarili olmali: %+v", res)
	}
	if token, _ := res.Data.(string); token == "" || sessionCount(1) != 1 {
		t.Fatalf("oturum belirteci ve kaydi beklenir: token=%q sessions=%d", token, sessionCount(1))
	}

	// 4) 2FA kurulu olmayan hesap eski akisla girebilir.
	req = newLoginReq()
	res = Route_User_Login(req, map[string]interface{}{"email": "c@d.com", "pass": "Demo1234!"})
	if res.Status != "success" || sessionCount(2) != 1 {
		t.Fatalf("2FA'siz hesap giris yapabilmeli: %+v", res)
	}

	// 5) Yanlis parola (kodlu) reddedilmeli.
	req = newLoginReq()
	res = Route_User_Login(req, map[string]interface{}{"email": "a@b.com", "pass": "Yanlis1!", "code": code})
	if res.Status != "error" {
		t.Fatalf("yanlis parola reddedilmeli: %+v", res)
	}
}

func TestPassCodeSingleUse(t *testing.T) {
	openAuthScratchDB(t)

	if _, err := db.Exec("INSERT INTO `user` (`id`,`email`,`pass`,`blocked`,`email_verify`) VALUES (1,'a@b.com','x',0,1)"); err != nil {
		t.Fatal(err)
	}
	if _, err := db.Exec("INSERT INTO `pass_user` (`user_id`,`code`) VALUES (1,'tek-kullanimlik-kod-123456')"); err != nil {
		t.Fatal(err)
	}

	req := httptest.NewRequest("POST", "/!api/user/pass", nil)
	res := Route_User_Pass(req, map[string]interface{}{"code": "tek-kullanimlik-kod-123456"})
	if res.Status != "success" {
		t.Fatalf("ilk kullanim basarili olmali: %+v", res)
	}

	// Ayni kod ikinci kez kullanilamaz (silindi).
	req = httptest.NewRequest("POST", "/!api/user/pass", nil)
	res = Route_User_Pass(req, map[string]interface{}{"code": "tek-kullanimlik-kod-123456"})
	if res.Status != "error" {
		t.Fatalf("kod ikinci kez kullanilamamali: %+v", res)
	}
}
