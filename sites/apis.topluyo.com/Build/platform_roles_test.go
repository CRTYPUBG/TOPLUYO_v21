package main

import (
	"database/sql"
	"testing"
)

// TestMigrateLegacyModeratorWithDatabase, canli veriye dokunmadan gecici bir
// MariaDB veritabaninda migration davranisini dogrular (root erisimi yoksa atlanir).
func TestMigrateLegacyModeratorWithDatabase(t *testing.T) {
	root, err := sql.Open("mysql", "root:@tcp(127.0.0.1:3306)/")
	if err != nil || root.Ping() != nil {
		t.Skip("yerel MariaDB root erisimi yok")
	}
	defer root.Close()

	const scratch = "db_rbac_test"
	if _, err := root.Exec("DROP DATABASE IF EXISTS " + scratch); err != nil {
		t.Skip("gecici veritabani olusturulamadi: " + err.Error())
	}
	if _, err := root.Exec("CREATE DATABASE " + scratch); err != nil {
		t.Skip("gecici veritabani olusturulamadi: " + err.Error())
	}
	defer root.Exec("DROP DATABASE IF EXISTS " + scratch)

	testDB, err := sql.Open("mysql", "root:@tcp(127.0.0.1:3306)/"+scratch+"?parseTime=true")
	if err != nil {
		t.Fatal(err)
	}
	defer testDB.Close()

	statements := []string{
		"CREATE TABLE `user` (`id` int NOT NULL AUTO_INCREMENT, PRIMARY KEY (`id`)) ENGINE=InnoDB",
		"CREATE TABLE `platform_user_roles` (`id` int NOT NULL AUTO_INCREMENT, `user_id` int NOT NULL, `role` varchar(32) NOT NULL, `assigned_by` int NOT NULL DEFAULT 0, `created_at` datetime NOT NULL DEFAULT current_timestamp(), PRIMARY KEY (`id`), UNIQUE KEY `uniq_platform_user_role` (`user_id`,`role`)) ENGINE=InnoDB",
	}
	for _, statement := range statements {
		if _, err := testDB.Exec(statement); err != nil {
			t.Fatal(err)
		}
	}
	if _, err := testDB.Exec("INSERT INTO `user` (`id`) VALUES (11)"); err != nil {
		t.Fatal(err)
	}

	old := db
	db = testDB
	defer func() { db = old }()

	Migrate_Legacy_Moderator()
	Migrate_Legacy_Moderator() // ikinci kez: yinelenmemeli

	var count int
	if err := db.QueryRow("SELECT COUNT(*) FROM `platform_user_roles` WHERE `user_id`=11 AND `role`='moderator'").Scan(&count); err != nil {
		t.Fatal(err)
	}
	if count != 1 {
		t.Fatalf("beklenen 1 kayit, bulunan %d", count)
	}

	roles := Get_Platform_Roles(11)
	if len(roles) != 1 || roles[0] != PlatformRoleModerator {
		t.Fatalf("eski moderator rolunu kaybetmemeli: %v", roles)
	}
	if !Is_Moderator(11) {
		t.Fatal("eski moderator moderasyon erisimini korumali")
	}
	if Is_Admin(11) {
		t.Fatal("eski moderator otomatik admin olmamali")
	}

	// Rol tablosu yoksa/okunamazsa yetki verilmemeli
	db.Exec("RENAME TABLE `platform_user_roles` TO `platform_user_roles_x`")
	if Is_Moderator(11) {
		t.Fatal("okunamayan rol verisinde yetki verilmemeli")
	}
	db.Exec("RENAME TABLE `platform_user_roles_x` TO `platform_user_roles`")
}

func TestCanChangePlatformRole(t *testing.T) {
	admin := []string{PlatformRoleAdmin}
	moderator := []string{PlatformRoleModerator}
	member := []string{PlatformRoleMember}
	empty := []string{}

	cases := []struct {
		name        string
		actorID     int
		actorRoles  []string
		targetID    int
		targetRoles []string
		totalAdmins int
		role        string
		remove      bool
		wantAllowed bool
	}{
		{"normal uye rol degistiremez", 5, member, 6, member, 1, PlatformRoleModerator, false, false},
		{"moderator rol degistiremez", 5, moderator, 6, member, 1, PlatformRoleModerator, false, false},
		{"admin moderator atayabilir", 1, admin, 6, member, 1, PlatformRoleModerator, false, true},
		{"admin admin atayabilir", 1, admin, 6, member, 1, PlatformRoleAdmin, false, true},
		{"kendine rol veremez", 1, admin, 1, admin, 1, PlatformRoleAdmin, false, false},
		{"son admin degilse kendinden rol alabilir", 1, admin, 1, admin, 2, PlatformRoleAdmin, true, true},
		{"son admin kendinden rol alamaz", 1, admin, 1, admin, 1, PlatformRoleAdmin, true, false},
		{"son admin kaldirilamaz", 1, admin, 6, admin, 1, PlatformRoleAdmin, true, false},
		{"ikinci admin kaldirilabilir", 1, admin, 6, admin, 2, PlatformRoleAdmin, true, true},
		{"gecersiz rol reddedilir", 1, admin, 6, member, 1, "superuser", false, false},
		{"zaten olan rol tekrar atanamaz", 1, admin, 6, moderator, 1, PlatformRoleModerator, false, false},
		{"olmayan rol kaldirilamaz", 1, admin, 6, member, 1, PlatformRoleModerator, true, false},
		{"okunamayan rol verisi yetki vermez", 5, empty, 6, member, 1, PlatformRoleModerator, false, false},
		{"gecersiz admin sayisi reddedilir", 1, admin, 6, member, -1, PlatformRoleModerator, false, false},
	}

	for _, c := range cases {
		allowed, reason := Can_Change_Platform_Role(c.actorID, c.actorRoles, c.targetID, c.targetRoles, c.totalAdmins, c.role, c.remove)
		if allowed != c.wantAllowed {
			t.Fatalf("%s: izin=%v (%s), beklenen %v", c.name, allowed, reason, c.wantAllowed)
		}
	}
}

func TestValidPlatformRoles(t *testing.T) {
	for _, role := range []string{PlatformRoleMember, PlatformRoleModerator, PlatformRoleAdmin} {
		if !validPlatformRoles[role] {
			t.Fatalf("%s gecerli olmali", role)
		}
	}
	if validPlatformRoles["root"] {
		t.Fatal("bilinmeyen rol gecerli sayilmamali")
	}
}
