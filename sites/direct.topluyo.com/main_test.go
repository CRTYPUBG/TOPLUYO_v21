package main

import (
	"database/sql"
	"net/http"
	"net/http/httptest"
	"testing"
)

// openWSScratchDB, WS abonelik yetki testleri icin gecici veritabani kurar.
func openWSScratchDB(t *testing.T) {
	t.Helper()
	root, err := sql.Open("mysql", "root:@tcp(127.0.0.1:3306)/")
	if err != nil || root.Ping() != nil {
		t.Skip("yerel MariaDB root erisimi yok")
	}
	defer root.Close()

	const scratch = "db_ws_test"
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
		"CREATE TABLE `user` (`id` int NOT NULL AUTO_INCREMENT, `blocked` int NOT NULL DEFAULT 0, PRIMARY KEY (`id`)) ENGINE=InnoDB",
		"CREATE TABLE `group` (`id` int NOT NULL AUTO_INCREMENT, `owner_id` int NOT NULL DEFAULT 0, `everyone_member` int NOT NULL DEFAULT 1, `blocked` int NOT NULL DEFAULT 0, PRIMARY KEY (`id`)) ENGINE=InnoDB",
		"CREATE TABLE `member` (`group_id` int NOT NULL, `user_id` int NOT NULL, `role_ids` varchar(2048) NOT NULL DEFAULT '', `block` int NOT NULL DEFAULT 0, PRIMARY KEY (`group_id`,`user_id`)) ENGINE=InnoDB",
		"CREATE TABLE `community_user_roles` (`id` int NOT NULL AUTO_INCREMENT, `community_id` int NOT NULL, `user_id` int NOT NULL, `role` varchar(16) NOT NULL, `assigned_by` int NOT NULL DEFAULT 0, `created_at` datetime NOT NULL DEFAULT current_timestamp(), PRIMARY KEY (`id`), UNIQUE KEY `uniq_community_user_role` (`community_id`,`user_id`)) ENGINE=InnoDB",
		"CREATE TABLE `channel` (`id` int NOT NULL AUTO_INCREMENT, `group_id` int NOT NULL, `read_role_ids` varchar(255) NOT NULL DEFAULT '', `read_plus_user_ids` text NOT NULL, `read_minus_user_ids` text NOT NULL, PRIMARY KEY (`id`)) ENGINE=InnoDB",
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
	for id := 1; id <= 6; id++ {
		exec("INSERT INTO `user` (`id`) VALUES (?)", id)
	}
	exec("INSERT INTO `group` (`id`,`owner_id`,`everyone_member`,`blocked`) VALUES (10,1,0,0)")
	exec("INSERT INTO `group` (`id`,`owner_id`,`everyone_member`,`blocked`) VALUES (20,2,1,0)")
	exec("INSERT INTO `member` (`group_id`,`user_id`) VALUES (10,1),(10,2),(10,3),(10,4),(10,5)")
	exec("INSERT INTO `member` (`group_id`,`user_id`,`block`) VALUES (10,6,1)")
	exec("INSERT INTO `community_user_roles` (`community_id`,`user_id`,`role`) VALUES (10,2,'admin'),(10,3,'moderator')")
	exec("INSERT INTO `channel` (`id`,`group_id`,`read_role_ids`,`read_plus_user_ids`,`read_minus_user_ids`) VALUES (1000,10,'-1','','')")
	exec("INSERT INTO `channel` (`id`,`group_id`,`read_role_ids`,`read_plus_user_ids`,`read_minus_user_ids`) VALUES (1001,10,'0','','')")
	exec("INSERT INTO `channel` (`id`,`group_id`,`read_role_ids`,`read_plus_user_ids`,`read_minus_user_ids`) VALUES (1002,10,'555','4','3')")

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

func TestCanSubscribeChannel(t *testing.T) {
	openWSScratchDB(t)

	cases := []struct {
		name               string
		user, group, chann int
		want               bool
	}{
		{"sahip ozel kanal", 1, 10, 1002, true},
		{"yonetici ozel kanal", 2, 10, 1002, true},
		{"moderator yasak listesinde", 3, 10, 1002, false},
		{"read_plus uye", 4, 10, 1002, true},
		{"yetkisiz uye ozel kanal", 5, 10, 1002, false},
		{"kisitli uye topluluk kanali", 6, 10, 1001, false},
		{"uye topluluk kanali", 4, 10, 1001, true},
		{"disaridan topluluk kanali", 5, 20, 1001, false},
		{"misafir herkese acik", -99, 10, 1000, true},
		{"misafir topluluk kanali", -99, 10, 1001, false},
		{"yanlis grup eslesmesi", 1, 20, 1002, false},
		{"olmayan kanal", 1, 10, 9999, false},
	}
	for _, c := range cases {
		if got := CanSubscribeChannel(c.user, c.group, c.chann); got != c.want {
			t.Errorf("%s: beklenen %v bulunan %v", c.name, c.want, got)
		}
	}
}

func TestCanViewGroupWS(t *testing.T) {
	openWSScratchDB(t)

	if !CanViewGroupWS(-99, 20) {
		t.Fatal("acik grubu misafir gorebilmeli")
	}
	if CanViewGroupWS(-99, 10) {
		t.Fatal("kapali grubu misafir gorexmemeli")
	}
	if !CanViewGroupWS(4, 10) {
		t.Fatal("uye kapali grubu gorebilmeli")
	}
	if CanViewGroupWS(4, 9999) {
		t.Fatal("olmayan grup goruntulenememeli")
	}
}

func TestDirectSignalSharedSecret(t *testing.T) {
	called := false
	handler := directSignalHandler(func(groupID, channelID, userID int, message string) {
		called = true
		if groupID != 1 || channelID != 2 || userID != 3 || message != "merhaba" {
			t.Errorf("sinyal parametreleri yanlis: %d %d %d %q", groupID, channelID, userID, message)
		}
	})

	// Anahtar tanimli degilse fail-closed: 401.
	t.Setenv("DIRECT_SIGNAL_SECRET", "")
	rec := httptest.NewRecorder()
	req := httptest.NewRequest("GET", "/!direct-signal?part=1,2,3&message=merhaba", nil)
	req.Header.Set("X-Signal-Secret", "herhangi")
	handler(rec, req)
	if rec.Code != http.StatusUnauthorized || called {
		t.Fatalf("anahtarsiz istek 401 olmaliydi: code=%d called=%v", rec.Code, called)
	}

	// Yanlis anahtar: 401.
	t.Setenv("DIRECT_SIGNAL_SECRET", "dogru-anahtar")
	rec = httptest.NewRecorder()
	req = httptest.NewRequest("GET", "/!direct-signal?part=1,2,3&message=merhaba", nil)
	req.Header.Set("X-Signal-Secret", "yanlis-anahtar")
	handler(rec, req)
	if rec.Code != http.StatusUnauthorized || called {
		t.Fatalf("yanlis anahtar 401 olmaliydi: code=%d called=%v", rec.Code, called)
	}

	// Dogru anahtar: yayin yapilir.
	rec = httptest.NewRecorder()
	req = httptest.NewRequest("GET", "/!direct-signal?part=1,2,3&message=merhaba", nil)
	req.Header.Set("X-Signal-Secret", "dogru-anahtar")
	handler(rec, req)
	if rec.Code != http.StatusOK || !called {
		t.Fatalf("dogru anahtarla yayin yapilmaliydi: code=%d called=%v", rec.Code, called)
	}

	// Eksik part: 400.
	rec = httptest.NewRecorder()
	req = httptest.NewRequest("GET", "/!direct-signal?part=1", nil)
	req.Header.Set("X-Signal-Secret", "dogru-anahtar")
	handler(rec, req)
	if rec.Code != http.StatusBadRequest {
		t.Fatalf("eksik part 400 olmaliydi: code=%d", rec.Code)
	}
}

func TestDirectIPAddressTrust(t *testing.T) {
	req := httptest.NewRequest("GET", "/", nil)
	req.RemoteAddr = "203.0.113.9:5555"
	req.Header.Set("X-Forwarded-For", "1.2.3.4")
	if got := Func_User_IP_Address(req); got != "203.0.113.9" {
		t.Fatalf("genel IP'de sahte XFF kabul edildi: %s", got)
	}
	req = httptest.NewRequest("GET", "/", nil)
	req.RemoteAddr = "127.0.0.1:5555"
	req.Header.Set("CF-Connecting-IP", "198.51.100.7")
	if got := Func_User_IP_Address(req); got != "198.51.100.7" {
		t.Fatalf("guvenilir proxy basligi kullanilmadi: %s", got)
	}
}

