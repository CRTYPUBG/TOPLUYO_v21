package main

import (
	"log"
	"time"
)

// Platform rolleri. Topluluk (grup) rolleri ayri bir sistemdir; buradakiler
// site genelindeki yetkilerdir.
const (
	PlatformRoleMember    = "member"
	PlatformRoleModerator = "moderator"
	PlatformRoleAdmin     = "admin"
)

var validPlatformRoles = map[string]bool{
	PlatformRoleMember:    true,
	PlatformRoleModerator: true,
	PlatformRoleAdmin:     true,
}

// Eski @mod geleneğinin temsil ettiği kullanıcı kimliği (yalnızca migration için).
const legacyModeratorUserID = 11

// Get_Platform_Roles veritabanından rolleri okur.
// Hata veya okunamayan veri durumunda boş liste döner (fail closed).
func Get_Platform_Roles(user_id int) []string {
	roles := []string{}
	if user_id < 1 {
		return roles
	}
	rows, err := db.Query("SELECT `role` FROM `platform_user_roles` WHERE `user_id`=?", user_id)
	if err != nil {
		log.Println("(Get_Platform_Roles) #SQL:  ", err)
		return roles
	}
	defer rows.Close()
	for rows.Next() {
		var role string
		if err := rows.Scan(&role); err == nil && validPlatformRoles[role] {
			roles = append(roles, role)
		}
	}
	return roles
}

func HasPlatformRole(user_id int, role string) bool {
	if !validPlatformRoles[role] {
		return false
	}
	for _, current := range Get_Platform_Roles(user_id) {
		if current == role {
			return true
		}
	}
	return false
}

// Platform_Permissions rolleri tek sorguda okuyup (moderator, admin) dondurur.
func Platform_Permissions(user_id int) (bool, bool) {
	isModerator, isAdmin := false, false
	for _, role := range Get_Platform_Roles(user_id) {
		if role == PlatformRoleAdmin {
			isAdmin, isModerator = true, true
		} else if role == PlatformRoleModerator {
			isModerator = true
		}
	}
	return isModerator, isAdmin
}

// Is_Moderator: platform moderatörü veya yöneticisi.
func Is_Moderator(user_id int) bool {
	isModerator, _ := Platform_Permissions(user_id)
	return isModerator
}

func Is_Admin(user_id int) bool {
	_, isAdmin := Platform_Permissions(user_id)
	return isAdmin
}

// Can_Change_Platform_Role saf kural değerlendirmesidir (DB'siz test edilebilir).
// Yalnızca admin rol değiştirebilir; kimse kendi rolünü değiştiremez ve son
// admin kaldırılamaz.
func Can_Change_Platform_Role(actor_id int, actor_roles []string, target_id int, target_roles []string, total_admins int, role string, remove bool) (bool, string) {
	if !validPlatformRoles[role] {
		return false, "invalid role"
	}
	if total_admins < 0 {
		return false, "invalid admin count"
	}
	actorIsAdmin := false
	for _, current := range actor_roles {
		if current == PlatformRoleAdmin {
			actorIsAdmin = true
			break
		}
	}
	if !actorIsAdmin {
		return false, "permission denied"
	}

	hasRole := false
	for _, current := range target_roles {
		if current == role {
			hasRole = true
			break
		}
	}

	if actor_id == target_id {
		// Kendine rol veremez; son admin degilse kendi rolunu birakabilir.
		if !remove {
			return false, "you can not assign a role to yourself"
		}
		if !hasRole {
			return false, "role not found"
		}
		if role == PlatformRoleAdmin && total_admins <= 1 {
			return false, "last admin can not be removed"
		}
		return true, ""
	}

	if remove {
		if !hasRole {
			return false, "role not found"
		}
		if role == PlatformRoleAdmin && total_admins <= 1 {
			return false, "last admin can not be removed"
		}
	} else if hasRole {
		return false, "user already has role"
	}
	return true, ""
}

// Change_Platform_Role rol atar/kaldırır. Rol değişikliği ve audit kaydı aynı
// transaction içinde yazılır; audit yazılamazsa işlem geri alınır.
func Change_Platform_Role(actor_id int, target_id int, role string, remove bool, reason string) (bool, string) {
	if !validPlatformRoles[role] {
		return false, "invalid role"
	}
	if target_id < 1 {
		return false, "user not found"
	}
	if len(reason) > 255 {
		reason = reason[:255]
	}

	tx, err := db.Begin()
	if err != nil {
		log.Println("(Change_Platform_Role) #TX:  ", err)
		return false, "system error"
	}
	defer tx.Rollback()

	var targetExists int
	if err := tx.QueryRow("SELECT COUNT(*) FROM `user` WHERE `id`=?", target_id).Scan(&targetExists); err != nil {
		log.Println("(Change_Platform_Role) #SQL:  ", err)
		return false, "system error"
	}
	if targetExists == 0 {
		return false, "user not found"
	}

	// Yönetici sayımı ve aktör/hedef satırları kilitlenir: eşzamanlı iki işlem
	// son admini kaldıramaz.
	rows, err := tx.Query("SELECT `user_id`,`role` FROM `platform_user_roles` WHERE `role`=? OR `user_id` IN (?,?) FOR UPDATE",
		PlatformRoleAdmin, actor_id, target_id)
	if err != nil {
		log.Println("(Change_Platform_Role) #SQL:  ", err)
		return false, "system error"
	}
	rolesByUser := map[int][]string{}
	adminCount := 0
	for rows.Next() {
		var uid int
		var current string
		if err := rows.Scan(&uid, &current); err == nil {
			rolesByUser[uid] = append(rolesByUser[uid], current)
			if current == PlatformRoleAdmin {
				adminCount++
			}
		}
	}
	rows.Close()

	allowed, message := Can_Change_Platform_Role(actor_id, rolesByUser[actor_id], target_id, rolesByUser[target_id], adminCount, role, remove)
	if !allowed {
		return false, message
	}

	action, oldRole, newRole := "assign", "", role
	if remove {
		action, oldRole, newRole = "revoke", role, ""
	}

	if remove {
		if _, err := tx.Exec("DELETE FROM `platform_user_roles` WHERE `user_id`=? AND `role`=?", target_id, role); err != nil {
			log.Println("(Change_Platform_Role) #SQL:  ", err)
			return false, "system error"
		}
	} else {
		if _, err := tx.Exec("INSERT INTO `platform_user_roles` (`user_id`,`role`,`assigned_by`) VALUES (?,?,?)", target_id, role, actor_id); err != nil {
			log.Println("(Change_Platform_Role) #SQL:  ", err)
			return false, "system error"
		}
	}

	if _, err := tx.Exec("INSERT INTO `platform_role_audit` (`actor_user_id`,`target_user_id`,`action`,`role`,`old_role`,`new_role`,`reason`) VALUES (?,?,?,?,?,?,?)",
		actor_id, target_id, action, role, oldRole, newRole, reason); err != nil {
		log.Println("(Change_Platform_Role) audit:  ", err)
		return false, "audit failed"
	}

	if err := tx.Commit(); err != nil {
		log.Println("(Change_Platform_Role) #TX commit:  ", err)
		return false, "system error"
	}
	return true, ""
}

// Bootstrap_Admin yalnızca CLI'dan çağrılır; ilk admini atar. Idempotenttir.
func Bootstrap_Admin(target_id int, reason string) (bool, string) {
	tx, err := db.Begin()
	if err != nil {
		return false, "system error"
	}
	defer tx.Rollback()

	var nick string
	if err := tx.QueryRow("SELECT `nick` FROM `user` WHERE `id`=?", target_id).Scan(&nick); err != nil {
		return false, "user not found"
	}

	var existing int
	if err := tx.QueryRow("SELECT COUNT(*) FROM `platform_user_roles` WHERE `user_id`=? AND `role`=?", target_id, PlatformRoleAdmin).Scan(&existing); err != nil {
		return false, "system error"
	}
	if existing > 0 {
		return true, "already admin"
	}

	if _, err := tx.Exec("INSERT INTO `platform_user_roles` (`user_id`,`role`,`assigned_by`) VALUES (?,?,0)", target_id, PlatformRoleAdmin); err != nil {
		return false, "system error"
	}
	if _, err := tx.Exec("INSERT INTO `platform_role_audit` (`actor_user_id`,`target_user_id`,`action`,`role`,`old_role`,`new_role`,`reason`) VALUES (0,?,?,?,?,?,?)",
		target_id, "bootstrap", PlatformRoleAdmin, "", PlatformRoleAdmin, reason); err != nil {
		return false, "audit failed"
	}
	if err := tx.Commit(); err != nil {
		return false, "system error"
	}
	return true, ""
}

// Migrate_Legacy_Moderator, eski @mod kullanıcısının yetkisini bir kez role
// tablosuna aktarır. Kullanıcı yoksa kimseye yetki vermez; tekrar çalıştırılırsa
// yinelenen kayıt oluşturmaz.
func Migrate_Legacy_Moderator() {
	var exists int
	var err error
	for attempt := 0; attempt < 30; attempt++ {
		err = db.QueryRow("SELECT COUNT(*) FROM `user` WHERE `id`=?", legacyModeratorUserID).Scan(&exists)
		if err == nil {
			break
		}
		time.Sleep(time.Second)
	}
	if err != nil {
		log.Println("Migrate_Legacy_Moderator: veritabani hatasi, atlandi:", err)
		return
	}
	if exists == 0 {
		log.Println("Migrate_Legacy_Moderator: eski moderator kullanicisi bulunamadi, atlandi")
		return
	}
	assigned := Insert("INSERT IGNORE INTO `platform_user_roles` (`user_id`,`role`,`assigned_by`) VALUES (?,?,?)",
		legacyModeratorUserID, PlatformRoleModerator, 0)
	if assigned > 0 {
		log.Println("Migrate_Legacy_Moderator: moderator rolu aktarildi (user id", legacyModeratorUserID, ")")
	}
}
