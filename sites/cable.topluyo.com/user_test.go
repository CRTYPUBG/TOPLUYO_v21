package main

import (
	"database/sql"
	"net/http/httptest"
	"testing"

	_ "github.com/go-sql-driver/mysql"
)

// openCableScratchDB, ses kanali izin testi icin gecici veritabani kurar.
func openCableScratchDB(t *testing.T) {
	t.Helper()
	root, err := sql.Open("mysql", "root:@tcp(127.0.0.1:3306)/")
	if err != nil || root.Ping() != nil {
		t.Skip("yerel MariaDB root erisimi yok")
	}
	defer root.Close()

	const scratch = "db_cable_test"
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
		"CREATE TABLE `group` (`id` int NOT NULL AUTO_INCREMENT, `owner_id` int NOT NULL DEFAULT 0, PRIMARY KEY (`id`)) ENGINE=InnoDB",
		"CREATE TABLE `member` (`group_id` int NOT NULL, `user_id` int NOT NULL, `role_ids` varchar(2048) NOT NULL DEFAULT '', `block` int NOT NULL DEFAULT 0, PRIMARY KEY (`group_id`,`user_id`)) ENGINE=InnoDB",
		"CREATE TABLE `community_user_roles` (`id` int NOT NULL AUTO_INCREMENT, `community_id` int NOT NULL, `user_id` int NOT NULL, `role` varchar(16) NOT NULL, `assigned_by` int NOT NULL DEFAULT 0, `created_at` datetime NOT NULL DEFAULT current_timestamp(), PRIMARY KEY (`id`), UNIQUE KEY `uniq_community_user_role` (`community_id`,`user_id`)) ENGINE=InnoDB",
		"CREATE TABLE `channel` (`id` int NOT NULL AUTO_INCREMENT, `group_id` int NOT NULL, `type` int NOT NULL DEFAULT 2, `read_role_ids` varchar(255) NOT NULL DEFAULT '', `write_role_ids` varchar(255) NOT NULL DEFAULT '', `control_role_ids` varchar(255) NOT NULL DEFAULT '', `read_plus_user_ids` text NOT NULL, `read_minus_user_ids` text NOT NULL, PRIMARY KEY (`id`)) ENGINE=InnoDB",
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
	for id := 1; id <= 5; id++ {
		exec("INSERT INTO `user` (`id`) VALUES (?)", id)
	}
	exec("INSERT INTO `group` (`id`,`owner_id`) VALUES (10,1)")
	exec("INSERT INTO `member` (`group_id`,`user_id`) VALUES (10,1),(10,2),(10,3),(10,4),(10,5)")
	exec("INSERT INTO `community_user_roles` (`community_id`,`user_id`,`role`) VALUES (10,2,'admin'),(10,3,'moderator')")
	// Ozel ses kanali: yalnizca ozel rol 555 okuyabilir; 3 yasakli.
	exec("INSERT INTO `channel` (`id`,`group_id`,`type`,`read_role_ids`,`read_plus_user_ids`,`read_minus_user_ids`) VALUES (2001,10,2,'555','','3')")
	// Herkese acik ses kanali.
	exec("INSERT INTO `channel` (`id`,`group_id`,`type`,`read_role_ids`) VALUES (2002,10,2,'-1')")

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

func TestCableChannelPermissionFixedRoles(t *testing.T) {
	openCableScratchDB(t)

	cases := []struct {
		name          string
		user, channel int
		want          int
	}{
		{"sahip ozel", 1, 2001, 7},
		{"yonetici ozel", 2, 2001, 7},
		{"moderator yasak listesinde", 3, 2001, 0},
		{"uye ozel kanala giremez", 4, 2001, 0},
		{"uye herkese acik", 4, 2002, 1},
		{"diger uye herkese acik", 5, 2002, 1},
	}
	for _, c := range cases {
		if got := TOPLUYO_User_Permission_IN_Channel(db, c.user, c.channel); got != c.want {
			t.Errorf("%s: beklenen %d bulunan %d", c.name, c.want, got)
		}
	}
}

func TestCableIPAddressTrust(t *testing.T) {
	req := httptest.NewRequest("GET", "/", nil)
	req.RemoteAddr = "203.0.113.9:5555"
	req.Header.Set("X-Forwarded-For", "1.2.3.4")
	if got := TOPLUYO_User_IP_Address(req); got != "203.0.113.9" {
		t.Fatalf("genel IP'de sahte XFF kabul edildi: %s", got)
	}
	req = httptest.NewRequest("GET", "/", nil)
	req.RemoteAddr = "127.0.0.1:5555"
	req.Header.Set("CF-Connecting-IP", "198.51.100.7")
	if got := TOPLUYO_User_IP_Address(req); got != "198.51.100.7" {
		t.Fatalf("guvenilir proxy basligi kullanilmadi: %s", got)
	}
	req = httptest.NewRequest("GET", "/", nil)
	req.RemoteAddr = "127.0.0.1:5555"
	req.Header.Set("CF-Connecting-IP", "bozuk-ip")
	if got := TOPLUYO_User_IP_Address(req); got != "127.0.0.1" {
		t.Fatalf("gecersiz IP basligi kabul edildi: %s", got)
	}
}
