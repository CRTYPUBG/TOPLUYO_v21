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

// Is_Moderator: platform moderatörü veya yöneticisi.
func Is_Moderator(user_id int) bool {
	for _, role := range Get_Platform_Roles(user_id) {
		if role == PlatformRoleModerator || role == PlatformRoleAdmin {
			return true
		}
	}
	return false
}

func Is_Admin(user_id int) bool {
	for _, role := range Get_Platform_Roles(user_id) {
		if role == PlatformRoleAdmin {
			return true
		}
	}
	return false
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
	if actor_id == target_id {
		return false, "you can not change your own role"
	}
	hasRole := false
	for _, current := range target_roles {
		if current == role {
			hasRole = true
			break
		}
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

// Set_Platform_Role rol atar/kaldırır. Genel API'si yoktur; ileride güvenli
// bir yönetim arayüzü bu fonksiyonu çağırabilir.
func Set_Platform_Role(actor_id int, target_id int, role string, remove bool) (bool, string) {
	actor_roles := Get_Platform_Roles(actor_id)
	target_roles := Get_Platform_Roles(target_id)
	total_admins := SelectInt("SELECT COUNT(*) FROM `platform_user_roles` WHERE `role`=?", PlatformRoleAdmin)

	ok, reason := Can_Change_Platform_Role(actor_id, actor_roles, target_id, target_roles, total_admins, role, remove)
	if !ok {
		return false, reason
	}

	if remove {
		Delete("DELETE FROM `platform_user_roles` WHERE `user_id`=? AND `role`=?", target_id, role)
	} else {
		Insert("INSERT INTO `platform_user_roles` (`user_id`,`role`,`assigned_by`) VALUES (?,?,?)", target_id, role, actor_id)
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
