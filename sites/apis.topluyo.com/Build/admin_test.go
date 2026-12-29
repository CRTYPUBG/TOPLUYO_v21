package main

import (
	"database/sql"
	"net/http"
	"net/http/httptest"
	"sync"
	"testing"
)

// openScratchDB, canli veriye dokunmadan gecici bir MariaDB veritabaninda
// test semasini kurar ve global db baglantisini ona yonlendirir.
func openScratchDB(t *testing.T) {
	t.Helper()
	root, err := sql.Open("mysql", "root:@tcp(127.0.0.1:3306)/")
	if err != nil || root.Ping() != nil {
		t.Skip("yerel MariaDB root erisimi yok")
	}
	defer root.Close()

	const scratch = "db_admin_test"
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
		"CREATE TABLE `user` (`id` int NOT NULL AUTO_INCREMENT, `nick` varchar(64) NOT NULL DEFAULT '', `name` varchar(128) NOT NULL DEFAULT '', `image` varchar(255) NOT NULL DEFAULT '', `blocked` int NOT NULL DEFAULT 0, `turbo` decimal(7,3) NOT NULL DEFAULT 0.000, PRIMARY KEY (`id`)) ENGINE=InnoDB",
		"CREATE TABLE `turbo_transfer_history` (`id` int NOT NULL AUTO_INCREMENT, `source_user_id` int NOT NULL DEFAULT 0, `target_user_id` int NOT NULL DEFAULT 3, `target_group_id` int NOT NULL DEFAULT 0, `quantity` decimal(7,2) NOT NULL DEFAULT 0, `message` varchar(256) NOT NULL DEFAULT '', `created_at` datetime NOT NULL DEFAULT current_timestamp(), PRIMARY KEY (`id`)) ENGINE=InnoDB",
		"CREATE TABLE `group` (`id` int NOT NULL AUTO_INCREMENT, PRIMARY KEY (`id`)) ENGINE=InnoDB",
		"CREATE TABLE `abuse` (`id` int NOT NULL AUTO_INCREMENT, `type` varchar(32) NOT NULL DEFAULT '', `post_id` int NOT NULL DEFAULT 0, `reporter_user_id` int NOT NULL DEFAULT 0, `reporter_user_text` text NOT NULL, `status` varchar(16) NOT NULL DEFAULT 'open', `created_at` datetime NOT NULL DEFAULT current_timestamp(), PRIMARY KEY (`id`)) ENGINE=InnoDB",
		"CREATE TABLE `session` (`id` int NOT NULL AUTO_INCREMENT, `user_id` int NOT NULL, `token` varchar(128) NOT NULL, `expire` int NOT NULL, PRIMARY KEY (`id`)) ENGINE=InnoDB",
		"CREATE TABLE `platform_user_roles` (`id` int NOT NULL AUTO_INCREMENT, `user_id` int NOT NULL, `role` varchar(32) NOT NULL, `assigned_by` int NOT NULL DEFAULT 0, `created_at` datetime NOT NULL DEFAULT current_timestamp(), PRIMARY KEY (`id`), UNIQUE KEY `uniq_platform_user_role` (`user_id`,`role`), KEY `idx_platform_role` (`role`)) ENGINE=InnoDB",
		"CREATE TABLE `platform_role_audit` (`id` int NOT NULL AUTO_INCREMENT, `actor_user_id` int NOT NULL DEFAULT 0, `target_user_id` int NOT NULL, `action` varchar(16) NOT NULL, `role` varchar(32) NOT NULL, `old_role` varchar(32) NOT NULL DEFAULT '', `new_role` varchar(32) NOT NULL DEFAULT '', `reason` varchar(255) NOT NULL DEFAULT '', `created_at` datetime NOT NULL DEFAULT current_timestamp(), PRIMARY KEY (`id`), KEY `idx_audit_created` (`created_at`), KEY `idx_audit_target` (`target_user_id`), KEY `idx_audit_actor` (`actor_user_id`)) ENGINE=InnoDB",
	}
	for _, statement := range statements {
		if _, err := scratchDB.Exec(statement); err != nil {
			t.Fatal(err)
		}
	}
	for _, id := range []int{5, 6, 7, 8} {
		if _, err := scratchDB.Exec("INSERT INTO `user` (`id`,`nick`,`name`) VALUES (?,?,?)", id, "user"+string(rune('0'+id)), "User "+string(rune('0'+id))); err != nil {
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

func sessionRequest(t *testing.T, token string) *http.Request {
	t.Helper()
	request := httptest.NewRequest("POST", "/!api/admin/roles/audit", nil)
	request.AddCookie(&http.Cookie{Name: "TopluyoACCESS", Value: token})
	return request
}

func addSession(t *testing.T, userID int, token string) {
	t.Helper()
	if _, err := db.Exec("INSERT INTO `session` (`user_id`,`token`,`expire`) VALUES (?,?,UNIX_TIMESTAMP()+3600)", userID, token); err != nil {
		t.Fatal(err)
	}
}

func TestBootstrapAdmin(t *testing.T) {
	openScratchDB(t)

	if ok, _ := Bootstrap_Admin(5, "test"); !ok {
		t.Fatal("bootstrap basarisiz")
	}
	if ok, message := Bootstrap_Admin(5, "test"); !ok || message != "already admin" {
		t.Fatalf("ikinci bootstrap idempotent olmali: %v %s", ok, message)
	}
	var roles, audits int
	db.QueryRow("SELECT COUNT(*) FROM `platform_user_roles` WHERE `user_id`=5 AND `role`='admin'").Scan(&roles)
	db.QueryRow("SELECT COUNT(*) FROM `platform_role_audit` WHERE `target_user_id`=5 AND `action`='bootstrap'").Scan(&audits)
	if roles != 1 || audits != 1 {
		t.Fatalf("beklenen 1 rol ve 1 audit, bulunan %d / %d", roles, audits)
	}
	if ok, _ := Bootstrap_Admin(999, "test"); ok {
		t.Fatal("olmayan kullaniciya bootstrap yapilmamali")
	}
}

func TestAssignAndRevokeWithAudit(t *testing.T) {
	openScratchDB(t)
	Bootstrap_Admin(5, "test")

	if ok, message := Change_Platform_Role(5, 6, PlatformRoleModerator, false, "test atama"); !ok {
		t.Fatalf("moderator atanamadi: %s", message)
	}
	if ok, _ := Change_Platform_Role(5, 6, PlatformRoleModerator, false, "tekrar"); ok {
		t.Fatal("ayni rol tekrar atanmamali")
	}
	if ok, _ := Change_Platform_Role(5, 6, PlatformRoleModerator, true, "test kaldirma"); !ok {
		t.Fatal("moderator kaldirilamadi")
	}
	if ok, _ := Change_Platform_Role(5, 6, PlatformRoleModerator, true, "tekrar"); ok {
		t.Fatal("olmayan rol ikinci kez kaldirilmamali")
	}
	if ok, _ := Change_Platform_Role(5, 6, "root", false, "x"); ok {
		t.Fatal("gecersiz rol reddedilmeli")
	}

	var assign, revoke int
	db.QueryRow("SELECT COUNT(*) FROM `platform_role_audit` WHERE `action`='assign' AND `target_user_id`=6").Scan(&assign)
	db.QueryRow("SELECT COUNT(*) FROM `platform_role_audit` WHERE `action`='revoke' AND `target_user_id`=6").Scan(&revoke)
	if assign != 1 || revoke != 1 {
		t.Fatalf("audit kayitlari beklenen 1/1, bulunan %d/%d", assign, revoke)
	}
}

func TestSelfEscalationAndLastAdmin(t *testing.T) {
	openScratchDB(t)
	Bootstrap_Admin(5, "test")

	if ok, _ := Change_Platform_Role(5, 5, PlatformRoleAdmin, false, "x"); ok {
		t.Fatal("kendine admin atanamamali")
	}
	if ok, _ := Change_Platform_Role(5, 5, PlatformRoleAdmin, true, "x"); ok {
		t.Fatal("son admin kendini dusurememeli")
	}
}

func TestConcurrentAdminRemoval(t *testing.T) {
	openScratchDB(t)
	Bootstrap_Admin(5, "test")
	if ok, message := Change_Platform_Role(5, 6, PlatformRoleAdmin, false, "ikinci admin"); !ok {
		t.Fatalf("ikinci admin atanamadi: %s", message)
	}

	var wg sync.WaitGroup
	results := make([]bool, 2)
	wg.Add(2)
	go func() {
		defer wg.Done()
		ok, _ := Change_Platform_Role(5, 6, PlatformRoleAdmin, true, "yaris 1")
		results[0] = ok
	}()
	go func() {
		defer wg.Done()
		ok, _ := Change_Platform_Role(6, 5, PlatformRoleAdmin, true, "yaris 2")
		results[1] = ok
	}()
	wg.Wait()

	success := 0
	for _, ok := range results {
		if ok {
			success++
		}
	}
	if success != 1 {
		t.Fatalf("tam olarak 1 basarili islem beklenirdi, bulunan %d (%v)", success, results)
	}
	var admins int
	db.QueryRow("SELECT COUNT(*) FROM `platform_user_roles` WHERE `role`='admin'").Scan(&admins)
	if admins != 1 {
		t.Fatalf("son admin korunmali, kalan admin %d", admins)
	}
}

func TestAuditRollbackWhenAuditFails(t *testing.T) {
	openScratchDB(t)
	Bootstrap_Admin(5, "test")

	if _, err := db.Exec("RENAME TABLE `platform_role_audit` TO `platform_role_audit_x`"); err != nil {
		t.Fatal(err)
	}
	ok, message := Change_Platform_Role(5, 6, PlatformRoleModerator, false, "audit hatasi")
	if ok || message != "audit failed" {
		t.Fatalf("audit yazilamayinca islem reddedilmeli: %v %s", ok, message)
	}
	var count int
	db.QueryRow("SELECT COUNT(*) FROM `platform_user_roles` WHERE `user_id`=6 AND `role`='moderator'").Scan(&count)
	if count != 0 {
		t.Fatal("audit basarisizken rol degisikligi geri alinmali")
	}
}

func TestAuditSurvivesUserDeletion(t *testing.T) {
	openScratchDB(t)
	Bootstrap_Admin(5, "test")
	Change_Platform_Role(5, 6, PlatformRoleModerator, false, "silinecek kullanici")

	db.Exec("DELETE FROM `user` WHERE `id`=6")

	var count int
	db.QueryRow("SELECT COUNT(*) FROM `platform_role_audit` WHERE `target_user_id`=6").Scan(&count)
	if count == 0 {
		t.Fatal("kullanici silinse de audit kaydi korunmali")
	}
}

func TestAdminTurboLoad(t *testing.T) {
	openScratchDB(t)
	Bootstrap_Admin(5, "test")
	addSession(t, 5, "admin-token")
	addSession(t, 7, "member-token")

	admin := sessionRequest(t, "admin-token")
	member := sessionRequest(t, "member-token")

	if res := Route_Admin_Turbo_Load(member, map[string]interface{}{"user_id": float64(6), "quantity": float64(10)}); res.Status != "error" || res.Message != "permission denied" {
		t.Fatalf("normal uye turbo yukleyememeli: %+v", res)
	}
	if res := Route_Admin_Turbo_Load(admin, map[string]interface{}{"user_id": float64(6), "quantity": float64(0)}); res.Status != "error" || res.Message != "quantity must great then 0" {
		t.Fatalf("sifir miktar reddedilmeli: %+v", res)
	}
	if res := Route_Admin_Turbo_Load(admin, map[string]interface{}{"user_id": float64(6), "quantity": float64(10000)}); res.Status != "error" || res.Message != "quantity too large" {
		t.Fatalf("asiri miktar reddedilmeli: %+v", res)
	}
	if res := Route_Admin_Turbo_Load(admin, map[string]interface{}{"user_id": float64(999), "quantity": float64(10)}); res.Status != "error" || res.Message != "user not found" {
		t.Fatalf("olmayan kullanici reddedilmeli: %+v", res)
	}

	res := Route_Admin_Turbo_Load(admin, map[string]interface{}{"user_id": float64(6), "quantity": float64(25.5), "reason": "test yukleme"})
	if res.Status != "success" {
		t.Fatalf("admin turbo yukleyebilmeli: %+v", res)
	}
	data := res.Data.(map[string]interface{})
	if data["turbo"].(float64) != 25.5 || data["old_turbo"].(float64) != 0 {
		t.Fatalf("beklenen turbo 25.5, gelen %+v", data)
	}

	var turbo float64
	if err := db.QueryRow("SELECT `turbo` FROM `user` WHERE `id`=6").Scan(&turbo); err != nil || turbo != 25.5 {
		t.Fatalf("kullanici turbosu 25.5 olmali: %v %v", turbo, err)
	}
	var historyCount int
	var message string
	if err := db.QueryRow("SELECT COUNT(*), MAX(`message`) FROM `turbo_transfer_history` WHERE `target_user_id`=6 AND `source_user_id`=0").Scan(&historyCount, &message); err != nil || historyCount != 1 {
		t.Fatalf("gecmis kaydi 1 olmali: %d %v", historyCount, err)
	}
	if message != "admin turbo load: test yukleme" {
		t.Fatalf("gecmis mesaji beklenmedik: %q", message)
	}
	var actor, target int
	var action, role, oldRole, newRole, reason string
	if err := db.QueryRow("SELECT `actor_user_id`,`target_user_id`,`action`,`role`,`old_role`,`new_role`,`reason` FROM `platform_role_audit` WHERE `action`='turbo_load'").Scan(&actor, &target, &action, &role, &oldRole, &newRole, &reason); err != nil {
		t.Fatalf("audit kaydi bulunamadi: %v", err)
	}
	if actor != 5 || target != 6 || role != "turbo" || oldRole != "0.00" || newRole != "25.50" || reason != "test yukleme" {
		t.Fatalf("audit alanlari beklenmedik: %d %d %s %s %s %s %s", actor, target, action, role, oldRole, newRole, reason)
	}

	if res := Route_Admin_Turbo_Load(admin, map[string]interface{}{"user_id": float64(6), "quantity": float64(4.25)}); res.Status != "success" {
		t.Fatalf("ikinci yukleme basarisiz: %+v", res)
	}
	if err := db.QueryRow("SELECT `turbo` FROM `user` WHERE `id`=6").Scan(&turbo); err != nil || turbo != 29.75 {
		t.Fatalf("kullanici turbosu 29.75 olmali: %v %v", turbo, err)
	}

	if _, err := db.Exec("UPDATE `user` SET `turbo`=9990 WHERE `id`=8"); err != nil {
		t.Fatal(err)
	}
	if res := Route_Admin_Turbo_Load(admin, map[string]interface{}{"user_id": float64(8), "quantity": float64(20)}); res.Status != "error" || res.Message != "turbo limit exceeded" {
		t.Fatalf("ust sinir asimi reddedilmeli: %+v", res)
	}
	if err := db.QueryRow("SELECT `turbo` FROM `user` WHERE `id`=8").Scan(&turbo); err != nil || turbo != 9990 {
		t.Fatalf("reddedilen yukleme bakiyeyi degistirmemeli: %v %v", turbo, err)
	}

	if list := Route_Admin_Users_List(admin, map[string]interface{}{"q": "user6"}); list.Status != "success" {
		t.Fatalf("kullanici listesi basarisiz: %+v", list)
	}
}

func TestAdminApiAuthorization(t *testing.T) {
	openScratchDB(t)
	Bootstrap_Admin(5, "test")
	Change_Platform_Role(5, 6, PlatformRoleModerator, false, "moderator test")

	addSession(t, 7, "member-token")
	addSession(t, 6, "moderator-token")
	addSession(t, 5, "admin-token")

	member := sessionRequest(t, "member-token")
	if res := Route_Admin_Roles_Audit(member, map[string]interface{}{}); res.Status != "error" || res.Message != "permission denied" {
		t.Fatalf("normal uye reddedilmeli: %+v", res)
	}
	moderator := sessionRequest(t, "moderator-token")
	if res := Route_Admin_Roles_Audit(moderator, map[string]interface{}{}); res.Status != "error" {
		t.Fatalf("moderator reddedilmeli: %+v", res)
	}
	admin := sessionRequest(t, "admin-token")
	res := Route_Admin_Roles_Audit(admin, map[string]interface{}{"limit": float64(999)})
	if res.Status != "success" {
		t.Fatalf("admin audit okuyabilmeli: %+v", res)
	}
	data := res.Data.(map[string]interface{})
	if data["limit"].(int) != adminPageLimit {
		t.Fatalf("limit ust siniri uygulanmali: %v", data["limit"])
	}

	if assign := Route_Admin_Roles_Assign(moderator, map[string]interface{}{"user_id": float64(8), "role": "admin"}); assign.Status != "error" {
		t.Fatalf("moderator rol atayamamali: %+v", assign)
	}
	if assign := Route_Admin_Roles_Assign(admin, map[string]interface{}{"user_id": float64(8), "role": "moderator", "reason": "test"}); assign.Status != "success" {
		t.Fatalf("admin rol atayabilmeli: %+v", assign)
	}
}
