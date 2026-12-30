package main

import (
	"database/sql"
	"reflect"
	"sync"
	"testing"
)

// openCommunityScratchDB, topluluk RBAC testleri icin gecici veritabani kurar.
// Kurulum: grup 10 (sahip 1, kapali), grup 20 (sahip 2, acik).
// Uyeler grup 10: 1 sahip, 2, 3, 4, 5 (ozel rol 100), 6 (kisitli). 7 disaridan.
func openCommunityScratchDB(t *testing.T) {
	t.Helper()
	root, err := sql.Open("mysql", "root:@tcp(127.0.0.1:3306)/")
	if err != nil || root.Ping() != nil {
		t.Skip("yerel MariaDB root erisimi yok")
	}
	defer root.Close()

	const scratch = "db_community_test"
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
		"CREATE TABLE `user` (`id` int NOT NULL AUTO_INCREMENT, `nick` varchar(64) NOT NULL DEFAULT '', `name` varchar(128) NOT NULL DEFAULT '', `image` varchar(255) NOT NULL DEFAULT '', `background` varchar(255) NOT NULL DEFAULT '', `badges` varchar(255) NOT NULL DEFAULT '', `about_me` varchar(512) NOT NULL DEFAULT '', `blocked` int NOT NULL DEFAULT 0, `last_seen` int NOT NULL DEFAULT 0, PRIMARY KEY (`id`)) ENGINE=InnoDB",
		"CREATE TABLE `group` (`id` int NOT NULL AUTO_INCREMENT, `nick` varchar(255) NOT NULL DEFAULT '', `name` varchar(255) NOT NULL DEFAULT '', `owner_id` int NOT NULL DEFAULT 0, `everyone_member` int NOT NULL DEFAULT 1, `discover_me` int NOT NULL DEFAULT 0, `blocked` int NOT NULL DEFAULT 0, `readonly_member_count` int NOT NULL DEFAULT 0, PRIMARY KEY (`id`)) ENGINE=InnoDB",
		"CREATE TABLE `member` (`id` int NOT NULL AUTO_INCREMENT, `group_id` int NOT NULL, `user_id` int NOT NULL, `role_ids` varchar(2048) NOT NULL DEFAULT '', `crew_ids` varchar(2048) NOT NULL DEFAULT '', `block` int NOT NULL DEFAULT 0, `hide` int NOT NULL DEFAULT 0, `created_at` datetime NOT NULL DEFAULT current_timestamp(), PRIMARY KEY (`id`), UNIQUE KEY `member_group_user` (`group_id`,`user_id`)) ENGINE=InnoDB",
		"CREATE TABLE `role` (`id` int NOT NULL AUTO_INCREMENT, `group_id` int NOT NULL, `name` varchar(255) NOT NULL DEFAULT '', `color` varchar(64) NOT NULL DEFAULT '', `image` varchar(255) NOT NULL DEFAULT '', `power_group` int NOT NULL DEFAULT 0, `power_role` int NOT NULL DEFAULT 0, `power_member` int NOT NULL DEFAULT 0, `power_channel` int NOT NULL DEFAULT 0, `power_post` int NOT NULL DEFAULT 0, `power_room` int NOT NULL DEFAULT 0, `power_team` int NOT NULL DEFAULT 0, `power_mention` int NOT NULL DEFAULT 0, `order` int NOT NULL DEFAULT 9999999, PRIMARY KEY (`id`)) ENGINE=InnoDB",
		"CREATE TABLE `channel` (`id` int NOT NULL AUTO_INCREMENT, `nick` varchar(255) NOT NULL DEFAULT '', `title` varchar(255) NOT NULL DEFAULT '', `type` int NOT NULL DEFAULT 1, `group_id` int NOT NULL, `read_role_ids` varchar(255) NOT NULL DEFAULT '', `write_role_ids` varchar(255) NOT NULL DEFAULT '', `control_role_ids` varchar(255) NOT NULL DEFAULT '', `read_plus_user_ids` text NOT NULL, `read_minus_user_ids` text NOT NULL, `write_plus_user_ids` text NOT NULL, `write_minus_user_ids` text NOT NULL, `control_plus_user_ids` text NOT NULL, `control_minus_user_ids` text NOT NULL, PRIMARY KEY (`id`)) ENGINE=InnoDB",
		"CREATE TABLE `post` (`id` int NOT NULL AUTO_INCREMENT, `code` varchar(128) NOT NULL DEFAULT '', `text` text NOT NULL, `user_id` int NOT NULL, `channel_id` int NOT NULL, `hide` int NOT NULL DEFAULT 0, `editor_user_id` int NOT NULL DEFAULT 0, `reply_to` int NOT NULL DEFAULT 0, `created_at` datetime NOT NULL DEFAULT current_timestamp(), PRIMARY KEY (`id`)) ENGINE=InnoDB",
		"CREATE TABLE `post_reaction` (`id` int NOT NULL AUTO_INCREMENT, `post_id` int NOT NULL, `user_id` int NOT NULL, `emoji` varchar(32) NOT NULL, `created_at` datetime NOT NULL DEFAULT current_timestamp(), PRIMARY KEY (`id`)) ENGINE=InnoDB",
		"CREATE TABLE `abuse` (`id` int NOT NULL AUTO_INCREMENT, `type` varchar(32) NOT NULL DEFAULT '', `post_id` int NOT NULL DEFAULT 0, `reporter_user_id` int NOT NULL DEFAULT 0, `reporter_user_text` text NOT NULL, `status` varchar(16) NOT NULL DEFAULT 'open', `created_at` datetime NOT NULL DEFAULT current_timestamp(), PRIMARY KEY (`id`)) ENGINE=InnoDB",
		"CREATE TABLE `session` (`id` int NOT NULL AUTO_INCREMENT, `user_id` int NOT NULL, `token` varchar(128) NOT NULL, `expire` int NOT NULL, PRIMARY KEY (`id`)) ENGINE=InnoDB",
		"CREATE TABLE `limit` (`id` int NOT NULL AUTO_INCREMENT, `user_id` int NOT NULL, `namespace` varchar(64) NOT NULL, `created_at` datetime NOT NULL DEFAULT current_timestamp(), PRIMARY KEY (`id`)) ENGINE=InnoDB",
		"CREATE TABLE `platform_user_roles` (`id` int NOT NULL AUTO_INCREMENT, `user_id` int NOT NULL, `role` varchar(32) NOT NULL, `assigned_by` int NOT NULL DEFAULT 0, `created_at` datetime NOT NULL DEFAULT current_timestamp(), PRIMARY KEY (`id`), UNIQUE KEY `uniq_platform_user_role` (`user_id`,`role`)) ENGINE=InnoDB",
		"CREATE TABLE `community_user_roles` (`id` int NOT NULL AUTO_INCREMENT, `community_id` int NOT NULL, `user_id` int NOT NULL, `role` varchar(16) NOT NULL, `assigned_by` int NOT NULL DEFAULT 0, `created_at` datetime NOT NULL DEFAULT current_timestamp(), PRIMARY KEY (`id`), UNIQUE KEY `uniq_community_user_role` (`community_id`,`user_id`), KEY `idx_community_role` (`community_id`,`role`)) ENGINE=InnoDB",
		"CREATE TABLE `community_role_audit` (`id` int NOT NULL AUTO_INCREMENT, `community_id` int NOT NULL, `actor_user_id` int NOT NULL DEFAULT 0, `target_user_id` int NOT NULL, `action` varchar(16) NOT NULL, `old_role` varchar(16) NOT NULL DEFAULT '', `new_role` varchar(16) NOT NULL DEFAULT '', `reason` varchar(255) NOT NULL DEFAULT '', `created_at` datetime NOT NULL DEFAULT current_timestamp(), PRIMARY KEY (`id`), KEY `idx_community_audit_created` (`created_at`), KEY `idx_community_audit_target` (`community_id`,`target_user_id`), KEY `idx_community_audit_community` (`community_id`,`id`)) ENGINE=InnoDB",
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
	for id := 1; id <= 8; id++ {
		exec("INSERT INTO `user` (`id`,`nick`,`name`) VALUES (?,?,?)", id, "user"+string(rune('0'+id)), "User "+string(rune('0'+id)))
	}
	// 8: platform moderatoru (topluluk uyeligi yok)
	exec("INSERT INTO `platform_user_roles` (`user_id`,`role`,`assigned_by`) VALUES (8,'moderator',0)")

	exec("INSERT INTO `group` (`id`,`nick`,`name`,`owner_id`,`everyone_member`,`blocked`) VALUES (10,'g10','Grup 10',1,0,0)")
	exec("INSERT INTO `group` (`id`,`nick`,`name`,`owner_id`,`everyone_member`,`blocked`) VALUES (20,'g20','Grup 20',2,1,0)")

	exec("INSERT INTO `role` (`id`,`group_id`,`name`) VALUES (100,10,'ozel')")

	members := []struct {
		group, user, block int
		roleIDs            string
	}{
		{10, 1, 0, ""}, {10, 2, 0, ""}, {10, 3, 0, ""}, {10, 4, 0, ""}, {10, 5, 0, "100"}, {10, 6, 1, ""},
		{20, 2, 0, ""}, {20, 1, 0, ""},
	}
	for _, m := range members {
		exec("INSERT INTO `member` (`group_id`,`user_id`,`role_ids`,`block`) VALUES (?,?,?,?)", m.group, m.user, m.roleIDs, m.block)
	}

	channels := []struct {
		id, group            int
		nick                 string
		read, write, control string
		readPlus, readMinus  string
	}{
		{1000, 10, "herkese-acik", "-1", "0", "", "", ""},
		{1001, 10, "topluluk", "0", "0", "", "", ""},
		{1002, 10, "ozel", "100", "100", "100", "", ""},
		{1003, 10, "yasakli", "0", "0", "", "", "5"},
	}
	for _, c := range channels {
		exec("INSERT INTO `channel` (`id`,`nick`,`group_id`,`type`,`read_role_ids`,`write_role_ids`,`control_role_ids`,`read_plus_user_ids`,`read_minus_user_ids`,`write_plus_user_ids`,`write_minus_user_ids`,`control_plus_user_ids`,`control_minus_user_ids`) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)",
			c.id, c.nick, c.group, 1, c.read, c.write, c.control, c.readPlus, c.readMinus, "", "", "", "")
	}
	exec("INSERT INTO `post` (`id`,`text`,`user_id`,`channel_id`) VALUES (1,'ozel mesaj',5,1002)")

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

func mustCommunityRole(t *testing.T, actor, group, target int, role string) {
	t.Helper()
	if ok, message := Change_Community_Role(actor, group, target, role, "test"); !ok {
		t.Fatalf("rol degisikligi basarisiz olmali: actor=%d target=%d role=%s: %s", actor, target, role, message)
	}
}

func seedCommunityRoles(t *testing.T) {
	t.Helper()
	mustCommunityRole(t, 1, 10, 2, CommunityRoleAdmin)
	mustCommunityRole(t, 1, 10, 3, CommunityRoleModerator)
}

// TestCommunityRoleInvariantsExhaustive, rol hiyerarsi kurallarinin tum
// kombinasyonlarda korundugunu dogrular (property/invariant testi).
func TestCommunityRoleInvariantsExhaustive(t *testing.T) {
	roles := []string{"", CommunityRoleMember, CommunityRoleModerator, CommunityRoleAdmin, CommunityRoleOwner}
	newRoles := []string{"", CommunityRoleMember, CommunityRoleModerator, CommunityRoleAdmin, CommunityRoleOwner, "root"}
	for _, actorRole := range roles {
		for _, targetRole := range roles {
			for _, newRole := range newRoles {
				for _, sameUser := range []bool{false, true} {
					actorID, targetID := 10, 20
					if sameUser {
						targetID = actorID
					}
					ok, _ := Can_Change_Community_Role(actorID, actorRole, targetID, targetRole, newRole)
					if !ok {
						continue
					}
					ctx := "actor=%q target=%q new=%q same=%v" 
					if Community_Role_Rank(newRole) >= Community_Role_Rank(actorRole) {
						t.Errorf("invariant ihlali (yukselme): "+ctx, actorRole, targetRole, newRole, sameUser)
					}
					if sameUser {
						t.Errorf("invariant ihlali (kendi rolu): "+ctx, actorRole, targetRole, newRole, sameUser)
					}
					if targetRole == CommunityRoleOwner {
						t.Errorf("invariant ihlali (sahip degisimi): "+ctx, actorRole, targetRole, newRole, sameUser)
					}
					if newRole == CommunityRoleAdmin && actorRole != CommunityRoleOwner {
						t.Errorf("invariant ihlali (admin atama): "+ctx, actorRole, targetRole, newRole, sameUser)
					}
					if targetRole == CommunityRoleAdmin && actorRole != CommunityRoleOwner {
						t.Errorf("invariant ihlali (yonetici hedef): "+ctx, actorRole, targetRole, newRole, sameUser)
					}
				}
			}
		}
	}
}

func TestCommunityRoleResolution(t *testing.T) {
	openCommunityScratchDB(t)
	seedCommunityRoles(t)

	cases := map[string]struct {
		group, user int
		want        string
	}{
		"sahip":               {10, 1, CommunityRoleOwner},
		"yonetici":            {10, 2, CommunityRoleAdmin},
		"moderator":           {10, 3, CommunityRoleModerator},
		"uye":                 {10, 4, CommunityRoleMember},
		"ozel rol uye":        {10, 5, CommunityRoleMember},
		"kisitli uye":         {10, 6, ""},
		"disaridan":           {10, 7, ""},
		"diger grup sahip":    {20, 2, CommunityRoleOwner},
		"diger grup uye":      {20, 1, CommunityRoleMember},
		"platform moderatoru": {10, 8, ""},
		"gecersiz grup":       {9999, 1, ""},
		"gecersiz kullanici":  {10, 9999, ""},
		"sifir kullanici":     {10, 0, ""},
	}
	for name, c := range cases {
		if got := Get_Community_Role(c.group, c.user); got != c.want {
			t.Errorf("%s: beklenen %q bulunan %q", name, c.want, got)
		}
	}

	if !Is_Community_Owner(10, 1) || !Is_Community_Admin(10, 2) || !Is_Community_Moderator(10, 3) {
		t.Fatal("sahip/admin/moderator bayraklari hatali")
	}
	if Is_Community_Moderator(10, 4) || Is_Community_Admin(20, 3) || Is_Community_Moderator(10, 8) {
		t.Fatal("yetki sizintisi tespit edildi")
	}
}

func TestCommunityRolePureRules(t *testing.T) {
	cases := []struct {
		name                           string
		actorID                        int
		actorRole, targetRole, newRole string
		want                           bool
	}{
		{"sahip admin atar", 1, "owner", "member", "admin", true},
		{"sahip moderator atar", 1, "owner", "member", "moderator", true},
		{"admin moderator atar", 2, "admin", "member", "moderator", true},
		{"admin admin atayamaz", 2, "admin", "member", "admin", false},
		{"admin admini indiremez", 2, "admin", "admin", "member", false},
		{"admin yoneticiyi moderatore indiremez", 2, "admin", "admin", "moderator", false},
		{"sahip yoneticiyi moderatore indirir", 1, "owner", "admin", "moderator", true},
		{"sahip admini indirebilir", 1, "owner", "admin", "member", true},
		{"moderator atayamaz", 3, "moderator", "member", "moderator", false},
		{"uye atayamaz", 4, "member", "member", "moderator", false},
		{"disaridan atayamaz", 7, "", "member", "moderator", false},
		{"kendine atayamaz", 2, "admin", "member", "moderator", true}, // actor!=target varsayimi bu satirda gecerli degil; asagida ayrica
		{"sahibi degistiremez", 2, "admin", "owner", "member", false},
		{"owner atanamaz", 1, "owner", "member", "owner", false},
		{"ayni rol tekrar", 1, "owner", "admin", "admin", false},
		{"sabit rolsuze kaldirma", 1, "owner", "member", "member", false},
		{"gecersiz rol", 1, "owner", "member", "root", false},
	}
	for _, c := range cases {
		targetID := 99
		if c.name == "kendine atayamaz" {
			targetID = c.actorID
		}
		ok, _ := Can_Change_Community_Role(c.actorID, c.actorRole, targetID, c.targetRole, c.newRole)
		want := c.want
		if c.name == "kendine atayamaz" {
			want = false
		}
		if ok != want {
			t.Errorf("%s: beklenen %v bulunan %v", c.name, want, ok)
		}
	}
}

func TestCommunityRoleChangeFlowAndAudit(t *testing.T) {
	openCommunityScratchDB(t)

	mustCommunityRole(t, 1, 10, 2, CommunityRoleAdmin)
	mustCommunityRole(t, 1, 10, 5, CommunityRoleAdmin)
	mustCommunityRole(t, 2, 10, 3, CommunityRoleModerator)

	if ok, _ := Change_Community_Role(2, 10, 5, CommunityRoleModerator, "x"); ok {
		t.Fatal("admin baska yoneticiyi moderatore indirememeli")
	}
	if ok, _ := Change_Community_Role(2, 10, 4, CommunityRoleAdmin, "x"); ok {
		t.Fatal("admin admin atayamamali")
	}
	if ok, _ := Change_Community_Role(3, 10, 4, CommunityRoleModerator, "x"); ok {
		t.Fatal("moderator rol atayamamali")
	}
	if ok, _ := Change_Community_Role(4, 10, 5, CommunityRoleModerator, "x"); ok {
		t.Fatal("uye rol atayamamali")
	}
	if ok, _ := Change_Community_Role(1, 10, 2, CommunityRoleAdmin, "tekrar"); ok {
		t.Fatal("ayni rol tekrar atanmamali")
	}
	if ok, _ := Change_Community_Role(1, 10, 7, CommunityRoleModerator, "x"); ok {
		t.Fatal("uye olmayana rol atanmamali")
	}
	if ok, _ := Change_Community_Role(1, 10, 6, CommunityRoleModerator, "x"); ok {
		t.Fatal("kisitli uyeye rol atanmamali")
	}
	if ok, _ := Change_Community_Role(1, 9999, 4, CommunityRoleModerator, "x"); ok {
		t.Fatal("olmayan gruba rol atanmamali")
	}
	if ok, _ := Change_Community_Role(1, 10, 9999, CommunityRoleModerator, "x"); ok {
		t.Fatal("olmayan kullaniciya rol atanmamali")
	}
	if ok, _ := Change_Community_Role(1, 10, 4, CommunityRoleOwner, "x"); ok {
		t.Fatal("owner dogrudan atanamamali")
	}
	if ok, _ := Change_Community_Role(2, 10, 2, CommunityRoleModerator, "x"); ok {
		t.Fatal("kullanici kendi rolunu degistirememeli")
	}

	// Admin -> moderator downgrade (sahip), sonra revoke
	mustCommunityRole(t, 1, 10, 2, CommunityRoleModerator)
	if got := Get_Community_Role(10, 2); got != CommunityRoleModerator {
		t.Fatalf("downgrade sonrasi beklenen moderator, bulunan %q", got)
	}
	mustCommunityRole(t, 1, 10, 2, CommunityRoleMember)
	if got := Get_Community_Role(10, 2); got != CommunityRoleMember {
		t.Fatalf("revoke sonrasi beklenen member, bulunan %q", got)
	}
	if ok, _ := Change_Community_Role(1, 10, 2, CommunityRoleMember, "tekrar"); ok {
		t.Fatal("sabit rolsuz kullanicidan rol kaldirilamamali")
	}

	var audits int
	db.QueryRow("SELECT COUNT(*) FROM `community_role_audit` WHERE `community_id`=10").Scan(&audits)
	if audits != 5 {
		t.Fatalf("beklenen 5 audit kaydi, bulunan %d", audits)
	}

	// Audit kullanici silinse de kalir
	db.Exec("DELETE FROM `user` WHERE `id`=3")
	db.QueryRow("SELECT COUNT(*) FROM `community_role_audit` WHERE `target_user_id`=3").Scan(&audits)
	if audits == 0 {
		t.Fatal("audit kaydi kullanici silinse de korunmali")
	}
}

func TestCommunityCrossGroupAndPlatformIsolation(t *testing.T) {
	openCommunityScratchDB(t)
	seedCommunityRoles(t)

	// Grup 10 yoneticisi grup 20'de yonetici degil (grup 20'de uye bile degil)
	if Is_Community_Admin(20, 2) && Get_Community_Role(20, 2) != CommunityRoleOwner {
		t.Fatal("grup 20 sahip bilgisi hatali")
	}
	if got := Get_Community_Role(20, 3); got != "" {
		t.Fatalf("grup 10 moderatoru grup 20'de yetki almamali, bulunan %q", got)
	}
	if Can_Manage_Community(20, 3) || Can_Manage_Community(10, 8) {
		t.Fatal("topluluklar arasi/platform yetki sizintisi")
	}

	// Platform moderatoru (kullanici 8) hicbir toplulugu yonetemez
	power := Func_Permission_Power(10, 8)
	if power.Group != 0 || power.Channel != 0 || power.Member != 0 || power.Role != 0 {
		t.Fatalf("platform moderatoru topluluk yetkisi almamis olmali: %+v", power)
	}
	// Sahip tam yetki + community_role alani alir
	ownerPower := Func_Permission_Power(10, 1)
	if ownerPower.Group != 1 || ownerPower.CommunityRole != CommunityRoleOwner {
		t.Fatalf("sahip yetkisi hatali: %+v", ownerPower)
	}
	adminPower := Func_Permission_Power(10, 2)
	if adminPower.Group != 1 || adminPower.Member != 1 || adminPower.Channel != 1 || adminPower.CommunityRole != CommunityRoleAdmin {
		t.Fatalf("topluluk yoneticisi yetkisi hatali: %+v", adminPower)
	}
	modPower := Func_Permission_Power(10, 3)
	if modPower.Group != 0 || modPower.Member != 0 || modPower.Post != 1 || modPower.CommunityRole != CommunityRoleModerator {
		t.Fatalf("topluluk moderatoru yetkisi hatali: %+v", modPower)
	}
}

func TestCommunityChannelPermissions(t *testing.T) {
	openCommunityScratchDB(t)
	seedCommunityRoles(t)

	// Ozel kanal (1002): yalnizca ozel rol 100 (kullanici 5), sahip, admin, moderator
	if Can_View_Channel(1002, 4) {
		t.Fatal("uye ozel kanali gorememeli")
	}
	if Func_Permission_Channel(1002, 4) != 0 {
		t.Fatal("uye ozel kanal bit yetkisi almamiş olmali")
	}
	if !Can_View_Channel(1002, 5) || !Can_View_Channel(1002, 1) || !Can_View_Channel(1002, 2) || !Can_View_Channel(1002, 3) {
		t.Fatal("ozel rol sahibi/sahip/admin/moderator ozel kanali gorebilmeli")
	}
	if !Can_Control_Channel(1002, 3) || !Can_Send_Channel_Message(1002, 5) {
		t.Fatal("moderator kontrol, ozel rol sahibi gonderme yetkisi almali")
	}
	if Can_Send_Channel_Message(1002, 4) {
		t.Fatal("uye ozel kanala mesaj gonderememeli")
	}

	// Topluluk kanali (1001): uyeler gorur/gonderir, disaridan yok
	if !Can_View_Channel(1001, 4) || !Can_Send_Channel_Message(1001, 4) {
		t.Fatal("uye topluluk kanalini kullanabilmeli")
	}
	if Can_View_Channel(1001, 7) {
		t.Fatal("disaridan topluluk kanalini gorememeli")
	}
	// Herkese acik kanal (1000, read=-1): herkes gorur; gonderme uyelik ister
	if !Can_View_Channel(1000, 7) || !Can_View_Channel(1000, 0) {
		t.Fatal("herkese acik kanal goruntulenebilmeli")
	}
	if Can_Send_Channel_Message(1000, 7) || Can_Send_Channel_Message(1000, 0) {
		t.Fatal("uye olmayan herkese acik kanala yazamamali")
	}

	// Acik yasak (read_minus=5): 5 numarali kullanici kanaldan men
	if Can_View_Channel(1003, 5) {
		t.Fatal("yasak listesindeki kullanici kanali gorememeli")
	}
	// Kanal URL'sini/kimid bilmek yetki vermez: bilinmeyen kanal herkese kapali
	if Can_View_Channel(999999, 1) || Can_View_Channel(999999, 4) {
		t.Fatal("olmayan kanal goruntulenememeli")
	}

	// Platform moderatoru (kullanici 8) kanal yetkisi de kazanamaz:
	// Func_Permission_Channel icindeki eski god-mode regresyonu.
	if Func_Permission_Channel(1002, 8) != 0 || Func_Permission_Channel(1001, 8) != 0 {
		t.Fatal("platform moderatoru topluluk kanallarinda yetki almamis olmali")
	}
	if Can_View_Channel(1002, 8) || Can_Send_Channel_Message(1002, 8) || Can_Control_Channel(1002, 8) {
		t.Fatal("platform moderatoru ozel kanalda hicbir yetki almamis olmali")
	}
	// Herkese acik kanal (read=-1) platform moderatoru icin de gorunur (uye kurali)
	if !Can_View_Channel(1000, 8) {
		t.Fatal("herkese acik kanal herkes gibi goruntulenebilmeli")
	}
}

func TestCommunityPostRoutesRequireChannelAccess(t *testing.T) {
	openCommunityScratchDB(t)
	seedCommunityRoles(t)

	addSession(t, 4, "uye-token")
	addSession(t, 5, "ozel-token")

	uye := sessionRequest(t, "uye-token")
	if res := Route_Post_List(uye, map[string]interface{}{"channel_id": float64(1002)}); res.Status != "error" {
		t.Fatalf("uye ozel kanal gecmisini ALAMAMALI: %+v", res)
	}
	if res := Route_Post_Add(uye, map[string]interface{}{"channel_id": float64(1002), "text": "sizma"}); res.Status != "error" {
		t.Fatalf("uye ozel kanala YAZAMAMALI: %+v", res)
	}

	ozel := sessionRequest(t, "ozel-token")
	if res := Route_Post_List(ozel, map[string]interface{}{"channel_id": float64(1002)}); res.Status != "success" {
		t.Fatalf("ozel rol sahibi gecmisi alabilmeli: %+v", res)
	}
	if res := Route_Post_Add(ozel, map[string]interface{}{"channel_id": float64(1002), "text": "selam"}); res.Status != "success" {
		t.Fatalf("ozel rol sahibi yazabilmeli: %+v", res)
	}
}

func TestCommunityOwnershipTransfer(t *testing.T) {
	openCommunityScratchDB(t)
	seedCommunityRoles(t)

	if ok, _ := Transfer_Community_Ownership(2, 10, 4, "x"); ok {
		t.Fatal("sahip olmayan devir yapamamali")
	}
	if ok, _ := Transfer_Community_Ownership(1, 10, 7, "x"); ok {
		t.Fatal("uyesi olmayana devir yapilamamali")
	}
	if ok, _ := Transfer_Community_Ownership(1, 10, 6, "x"); ok {
		t.Fatal("kisitli uyeye devir yapilamamali")
	}
	if ok, message := Transfer_Community_Ownership(1, 10, 4, "devrediyorum"); !ok {
		t.Fatalf("devir basarisiz: %s", message)
	}
	if got := Get_Community_Role(10, 4); got != CommunityRoleOwner {
		t.Fatalf("yeni sahip owner olmali, bulunan %q", got)
	}
	if got := Get_Community_Role(10, 1); got != CommunityRoleMember {
		t.Fatalf("eski sahip sabit rol kazanmadan uye kalmali, bulunan %q", got)
	}
	var ownerID int
	db.QueryRow("SELECT `owner_id` FROM `group` WHERE `id`=10").Scan(&ownerID)
	if ownerID != 4 {
		t.Fatalf("group.owner_id guncellenmeli, bulunan %d", ownerID)
	}
	var transfers int
	db.QueryRow("SELECT COUNT(*) FROM `community_role_audit` WHERE `community_id`=10 AND `action`='transfer'").Scan(&transfers)
	if transfers != 2 {
		t.Fatalf("devirde 2 audit kaydi beklenir, bulunan %d", transfers)
	}

	// Son sahip korunur: sahip ayrilamaz/kick edilemez/rolu kaldirilamaz
	addSession(t, 4, "yeni-sahip-token")
	leave := sessionRequest(t, "yeni-sahip-token")
	if res := Route_Group_Leave(leave, map[string]interface{}{"group_id": float64(10)}); res.Status != "error" {
		t.Fatalf("sahip topluluktan ayrilamamali: %+v", res)
	}
	if ok, _ := Change_Community_Role(1, 10, 4, CommunityRoleMember, "x"); ok {
		t.Fatal("sahibin rolu bu yolla kaldirilamamali")
	}
}

func TestCommunityTransferConcurrent(t *testing.T) {
	openCommunityScratchDB(t)

	results := make(chan bool, 2)
	var wg sync.WaitGroup
	for _, target := range []int{4, 5} {
		wg.Add(1)
		go func(targetID int) {
			defer wg.Done()
			ok, _ := Transfer_Community_Ownership(1, 10, targetID, "yaris")
			results <- ok
		}(target)
	}
	wg.Wait()
	close(results)
	success := 0
	for ok := range results {
		if ok {
			success++
		}
	}
	if success != 1 {
		t.Fatalf("eszamanli devirde tam 1 basarili olmali, bulunan %d", success)
	}
	owners := 0
	for _, uid := range []int{1, 4, 5} {
		if Get_Community_Role(10, uid) == CommunityRoleOwner {
			owners++
		}
	}
	if owners != 1 {
		t.Fatalf("tam 1 sahip kalmali, bulunan %d", owners)
	}
}

func TestCommunityAuditRollback(t *testing.T) {
	openCommunityScratchDB(t)

	if _, err := db.Exec("RENAME TABLE `community_role_audit` TO `community_role_audit_x`"); err != nil {
		t.Fatal(err)
	}
	ok, message := Change_Community_Role(1, 10, 2, CommunityRoleAdmin, "audit hatasi")
	if ok || message != "audit failed" {
		t.Fatalf("audit yazilamayinca islem reddedilmeli: %v %s", ok, message)
	}
	var count int
	db.QueryRow("SELECT COUNT(*) FROM `community_user_roles` WHERE `user_id`=2").Scan(&count)
	if count != 0 {
		t.Fatal("audit basarisizken rol degisikligi geri alinmali")
	}
}

func TestCommunityRoleDBErrorFailClosed(t *testing.T) {
	openCommunityScratchDB(t)
	seedCommunityRoles(t)

	if _, err := db.Exec("RENAME TABLE `community_user_roles` TO `community_user_roles_x`"); err != nil {
		t.Fatal(err)
	}
	if got := Get_Community_Role(10, 3); got != "" {
		t.Fatalf("veritabani hatasinda rol bos donmeli, bulunan %q", got)
	}
	if Can_View_Channel(1002, 3) {
		t.Fatal("veritabani hatasinda ozel kanal yetkisi verilmemeli")
	}
	if _, err := db.Exec("RENAME TABLE `community_user_roles_x` TO `community_user_roles`"); err != nil {
		t.Fatal(err)
	}
	if got := Get_Community_Role(10, 3); got != CommunityRoleModerator {
		t.Fatalf("tablo geri gelince rol donmeli, bulunan %q", got)
	}
}

func TestCommunityRestrictFlow(t *testing.T) {
	openCommunityScratchDB(t)
	seedCommunityRoles(t)

	// Moderator uyeyi kisitlayabilir
	if ok, message := Set_Community_Member_Restricted(3, 10, 4, true, "spam"); !ok {
		t.Fatalf("moderator uye kisitlayabilmeli: %s", message)
	}
	if got := Get_Community_Role(10, 4); got != "" {
		t.Fatalf("kisitli uye rol alamamali, bulunan %q", got)
	}
	if Can_View_Channel(1001, 4) {
		t.Fatal("kisitli uye kanallari goruntuleyememeli")
	}
	if ok, _ := Set_Community_Member_Restricted(3, 10, 4, true, "tekrar"); ok {
		t.Fatal("zaten kisitli uye ikinci kez kisitlanamamali")
	}
	// Moderator admini/sahibi kisitlayamaz; admin moderatoru kisitlayabilir
	if ok, _ := Set_Community_Member_Restricted(3, 10, 2, true, "x"); ok {
		t.Fatal("moderator admini kisitlayamamali")
	}
	if ok, _ := Set_Community_Member_Restricted(3, 10, 1, true, "x"); ok {
		t.Fatal("moderator sahibi kisitlayamamali")
	}
	// Kisitlamayi kaldirma (moderator henuz kisitlanmadan once)
	if ok, message := Set_Community_Member_Restricted(3, 10, 4, false, ""); !ok {
		t.Fatalf("kisitlama kaldirilabilmeli: %s", message)
	}
	if ok, message := Set_Community_Member_Restricted(2, 10, 3, true, "uyari"); !ok {
		t.Fatalf("admin moderatoru kisitlayabilmeli: %s", message)
	}
	if ok, _ := Set_Community_Member_Restricted(3, 10, 3, false, "x"); ok {
		t.Fatal("kullanici kendisini etkileyememeli")
	}
	if got := Get_Community_Role(10, 4); got != CommunityRoleMember {
		t.Fatalf("kisitlama kalkinca uye geri gelmeli, bulunan %q", got)
	}
	var audits int
	db.QueryRow("SELECT COUNT(*) FROM `community_role_audit` WHERE `community_id`=10 AND `action`='restrict'").Scan(&audits)
	if audits != 2 {
		t.Fatalf("beklenen 2 restrict auditi, bulunan %d", audits)
	}
}

func TestCommunityKickConsistency(t *testing.T) {
	openCommunityScratchDB(t)
	seedCommunityRoles(t)
	mustCommunityRole(t, 1, 10, 5, CommunityRoleAdmin)

	addSession(t, 2, "admin-token")
	addSession(t, 3, "mod-token")

	admin := sessionRequest(t, "admin-token")
	// Admin baska admini atamaz (esit sira)
	if res := Route_Member_Kick(admin, map[string]interface{}{"group_id": float64(10), "user_id": float64(5)}); res.Status != "error" {
		t.Fatalf("admin esit siradaki admini atamamali: %+v", res)
	}
	// Admin moderatoru atabilir; sabit rol kaydi da temizlenir
	if res := Route_Member_Kick(admin, map[string]interface{}{"group_id": float64(10), "user_id": float64(3)}); res.Status != "success" {
		t.Fatalf("admin moderatoru atabilmeli: %+v", res)
	}
	var roles, members int
	db.QueryRow("SELECT COUNT(*) FROM `community_user_roles` WHERE `community_id`=10 AND `user_id`=3").Scan(&roles)
	db.QueryRow("SELECT COUNT(*) FROM `member` WHERE `group_id`=10 AND `user_id`=3").Scan(&members)
	if roles != 0 || members != 0 {
		t.Fatalf("kick sonrasi rol/uye kaydi kalmamali: rol=%d uye=%d", roles, members)
	}
	if got := Get_Community_Role(20, 3); got != "" {
		t.Fatalf("kick diger toplulugu etkilememeli (uye degil): %q", got)
	}
}

func TestCommunityApiRoutes(t *testing.T) {
	openCommunityScratchDB(t)
	seedCommunityRoles(t)

	addSession(t, 1, "sahip-token")
	addSession(t, 3, "mod-token")
	addSession(t, 4, "uye-token")
	addSession(t, 7, "dis-token")

	owner := sessionRequest(t, "sahip-token")
	uye := sessionRequest(t, "uye-token")
	dis := sessionRequest(t, "dis-token")
	mod := sessionRequest(t, "mod-token")

	// Uye listesi: disaridan kapali toplulukta gorezmez, uye gorebilir
	if res := Route_Community_Members_List(dis, map[string]interface{}{"group_id": float64(10)}); res.Status != "error" {
		t.Fatalf("disaridan uye listesini gorurmemeli: %+v", res)
	}
	res := Route_Community_Members_List(uye, map[string]interface{}{"group_id": float64(10)})
	if res.Status != "success" {
		t.Fatalf("uye listeyi gorebilmeli: %+v", res)
	}
	itemsValue := reflect.ValueOf(res.Data.(map[string]interface{})["items"])
	foundOwner := false
	for i := 0; i < itemsValue.Len(); i++ {
		item := itemsValue.Index(i)
		if item.FieldByName("UserID").Int() == 1 && item.FieldByName("Role").String() == CommunityRoleOwner {
			foundOwner = true
		}
	}
	if !foundOwner {
		t.Fatal("uye listesinde sahip rozeti olmali")
	}

	// Rol atama: uye reddedilir, moderator reddedilir, sahip basarili
	if res := Route_Community_Roles_Assign(uye, map[string]interface{}{"group_id": float64(10), "user_id": float64(5), "role": "moderator"}); res.Status != "error" {
		t.Fatalf("uye rol atayamamali: %+v", res)
	}
	if res := Route_Community_Roles_Assign(mod, map[string]interface{}{"group_id": float64(10), "user_id": float64(5), "role": "moderator"}); res.Status != "error" {
		t.Fatalf("moderator rol atayamamali: %+v", res)
	}
	if res := Route_Community_Roles_Assign(owner, map[string]interface{}{"group_id": float64(10), "user_id": float64(5), "role": "moderator", "reason": "test"}); res.Status != "success" {
		t.Fatalf("sahip rol atayabilmeli: %+v", res)
	}

	// Denetim: uye gorezmez, moderator gorebilir
	if res := Route_Community_Audit_List(uye, map[string]interface{}{"group_id": float64(10)}); res.Status != "error" {
		t.Fatalf("uye denetimi gorurmemeli: %+v", res)
	}
	if res := Route_Community_Audit_List(mod, map[string]interface{}{"group_id": float64(10)}); res.Status != "success" {
		t.Fatalf("moderator denetimi gorebilmeli: %+v", res)
	}

	// Eski uye listesi ucu da kapali toplulukta disariya kapali
	if res := Route_Member_List(dis, map[string]interface{}{"group_id": float64(10)}); res.Status != "error" {
		t.Fatalf("disaridan eski uye listesini gorurmemeli: %+v", res)
	}
}
