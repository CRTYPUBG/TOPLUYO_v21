package main

import (
	"bufio"
	"fmt"
	"log"
	"net/http"
	"os"
	"strconv"
	"strings"
)

const adminPageLimit = 50

// Admin API'leri: her istekte oturum + sunucu tarafinda Is_Admin kontrolu.
// Istemciden gelen rol/is_admin alanlari yetki kaniti sayilmaz.

type AdminUserRow struct {
	ID      int      `json:"id"`
	Nick    string   `json:"nick"`
	Name    string   `json:"name"`
	Image   string   `json:"image"`
	Blocked int      `json:"blocked"`
	Turbo   float64  `json:"turbo"`
	Roles   []string `json:"roles"`
}

// # Admin/Route_Admin_Users_List
func Route_Admin_Users_List(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if !Is_Admin(user_id) {
		return Error(nil, "permission denied")
	}
	if !Limiter("admin/users", user_id, 30, 10) {
		return Error(nil, "rate limit error")
	}

	search := String(param, "q")
	page := Int(param, "page")
	if page < 1 {
		page = 1
	}
	limit := Int(param, "limit")
	if limit < 1 {
		limit = 20
	}
	if limit > adminPageLimit {
		limit = adminPageLimit
	}

	where := "1=1"
	args := []interface{}{}
	if search != "" {
		where += " AND (`id`=? OR `nick` LIKE ? OR `name` LIKE ?)"
		args = append(args, StringToInt(search), "%"+search+"%", "%"+search+"%")
	}

	total := SelectInt("SELECT COUNT(*) FROM `user` WHERE "+where, args...)
	offset := (page - 1) * limit

	rows, err := db.Query("SELECT `id`,`nick`,`name`,`image`,`blocked`,`turbo` FROM `user` WHERE "+where+
		" ORDER BY `id` DESC LIMIT "+strconv.Itoa(limit)+" OFFSET "+strconv.Itoa(offset), args...)
	if err != nil {
		log.Println("(Route_Admin_Users_List) #SQL:  ", err)
		return Error(nil, "system error")
	}
	defer rows.Close()

	items := []AdminUserRow{}
	for rows.Next() {
		var item AdminUserRow
		if err := rows.Scan(&item.ID, &item.Nick, &item.Name, &item.Image, &item.Blocked, &item.Turbo); err == nil {
			item.Roles = Get_Platform_Roles(item.ID)
			items = append(items, item)
		}
	}

	return Success(map[string]interface{}{
		"items":    items,
		"total":    total,
		"page":     page,
		"limit":    limit,
		"has_more": offset+len(items) < total,
	})
}

// # Admin/Route_Admin_Roles_List
func Route_Admin_Roles_List(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if !Is_Admin(user_id) {
		return Error(nil, "permission denied")
	}
	if !Limiter("admin/roles", user_id, 30, 10) {
		return Error(nil, "rate limit error")
	}
	target_id := Int(param, "user_id")
	if target_id < 1 || Model_Private_User(target_id) == nil {
		return Error(nil, "user not found")
	}
	return Success(map[string]interface{}{
		"user_id": target_id,
		"roles":   Get_Platform_Roles(target_id),
	})
}

func adminRoleChange(r *http.Request, param map[string]interface{}, remove bool) Response {
	user_id := Func_User_ID(r)
	if !Is_Admin(user_id) {
		return Error(nil, "permission denied")
	}
	if !Limiter("admin/role", user_id, 10, 10) {
		return Error(nil, "rate limit error")
	}

	target_id := Int(param, "user_id")
	role := String(param, "role")
	reason := String(param, "reason")
	if target_id < 1 {
		return Error(nil, "user not found")
	}
	if !validPlatformRoles[role] {
		return Error(nil, "invalid role")
	}

	ok, message := Change_Platform_Role(user_id, target_id, role, remove, reason)
	if !ok {
		return Error(nil, message)
	}
	return Success(map[string]interface{}{
		"user_id": target_id,
		"role":    role,
		"roles":   Get_Platform_Roles(target_id),
	})
}

// # Admin/Route_Admin_Roles_Assign
func Route_Admin_Roles_Assign(r *http.Request, param map[string]interface{}) Response {
	return adminRoleChange(r, param, false)
}

// # Admin/Route_Admin_Roles_Revoke
func Route_Admin_Roles_Revoke(r *http.Request, param map[string]interface{}) Response {
	return adminRoleChange(r, param, true)
}

// # Admin/Route_Admin_Roles_Audit
// Salt okunur: audit kayitlari API uzerinden degistirilemez veya silinemez.
func Route_Admin_Roles_Audit(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if !Is_Admin(user_id) {
		return Error(nil, "permission denied")
	}
	if !Limiter("admin/audit", user_id, 30, 10) {
		return Error(nil, "rate limit error")
	}

	page := Int(param, "page")
	if page < 1 {
		page = 1
	}
	limit := Int(param, "limit")
	if limit < 1 {
		limit = 20
	}
	if limit > adminPageLimit {
		limit = adminPageLimit
	}

	where := "1=1"
	args := []interface{}{}
	if target := Int(param, "target_user_id"); target > 0 {
		where += " AND `target_user_id`=?"
		args = append(args, target)
	}
	if actor := Int(param, "actor_user_id"); actor > 0 {
		where += " AND `actor_user_id`=?"
		args = append(args, actor)
	}
	if action := String(param, "action"); action != "" {
		where += " AND `action`=?"
		args = append(args, action)
	}

	total := SelectInt("SELECT COUNT(*) FROM `platform_role_audit` WHERE "+where, args...)
	offset := (page - 1) * limit

	rows, err := db.Query("SELECT `id`,`actor_user_id`,`target_user_id`,`action`,`role`,`old_role`,`new_role`,`reason`,CAST(UNIX_TIMESTAMP(`created_at`) AS SIGNED) "+
		"FROM `platform_role_audit` WHERE "+where+" ORDER BY `id` DESC LIMIT "+strconv.Itoa(limit)+" OFFSET "+strconv.Itoa(offset), args...)
	if err != nil {
		log.Println("(Route_Admin_Roles_Audit) #SQL:  ", err)
		return Error(nil, "system error")
	}
	defer rows.Close()

	type AuditRow struct {
		ID           int    `json:"id"`
		ActorUserID  int    `json:"actor_user_id"`
		TargetUserID int    `json:"target_user_id"`
		Action       string `json:"action"`
		Role         string `json:"role"`
		OldRole      string `json:"old_role"`
		NewRole      string `json:"new_role"`
		Reason       string `json:"reason"`
		CreatedAt    int64  `json:"created_at"`
	}
	items := []AuditRow{}
	for rows.Next() {
		var item AuditRow
		if err := rows.Scan(&item.ID, &item.ActorUserID, &item.TargetUserID, &item.Action, &item.Role,
			&item.OldRole, &item.NewRole, &item.Reason, &item.CreatedAt); err == nil {
			items = append(items, item)
		}
	}

	return Success(map[string]interface{}{
		"items":    items,
		"total":    total,
		"page":     page,
		"limit":    limit,
		"has_more": offset+len(items) < total,
	})
}

// # Admin/Route_Admin_Turbo_Load
// Admin panelden bir kullaniciya TURBO yukler. Bakiye, transfer gecmisi ve
// denetim kaydi ayni transaction icinde yazilir; hata olursa hepsi geri alinir.
func Route_Admin_Turbo_Load(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if !Is_Admin(user_id) {
		return Error(nil, "permission denied")
	}
	if !Limiter("admin/turbo", user_id, 10, 10) {
		return Error(nil, "rate limit error")
	}

	target_id := Int(param, "user_id")
	if target_id < 1 {
		return Error(nil, "user not found")
	}
	quantity := Float(param, "quantity")
	if quantity < 0.01 {
		return Error(nil, "quantity must great then 0")
	}
	// turbo_transfer_history.quantity decimal(7,2); iki haneye yuvarla.
	quantity = float64(int(quantity*100+0.5)) / 100
	if quantity > 9999.99 {
		return Error(nil, "quantity too large")
	}
	reason := FirstString(String(param, "reason"), 255)

	tx, err := db.Begin()
	if err != nil {
		return Error(nil, "system error")
	}
	defer tx.Rollback()

	var old_turbo float64
	if err := tx.QueryRow("SELECT `turbo` FROM `user` WHERE `id`=? FOR UPDATE", target_id).Scan(&old_turbo); err != nil {
		return Error(nil, "user not found")
	}
	new_turbo := old_turbo + quantity
	if new_turbo > 9999.999 {
		return Error(nil, "turbo limit exceeded")
	}

	if _, err := tx.Exec("UPDATE `user` SET `turbo`=? WHERE `id`=?", new_turbo, target_id); err != nil {
		log.Println("(Route_Admin_Turbo_Load) #UPDATE:  ", err)
		return Error(nil, "system error")
	}
	message := FirstString("admin turbo load: "+reason, 255)
	if reason == "" {
		message = "admin turbo load"
	}
	if _, err := tx.Exec("INSERT INTO `turbo_transfer_history` (`source_user_id`,`target_user_id`,`quantity`,`message`) VALUES (?,?,?,?)",
		0, target_id, quantity, message); err != nil {
		log.Println("(Route_Admin_Turbo_Load) #HISTORY:  ", err)
		return Error(nil, "system error")
	}
	old_text := strconv.FormatFloat(old_turbo, 'f', 2, 64)
	new_text := strconv.FormatFloat(new_turbo, 'f', 2, 64)
	if _, err := tx.Exec("INSERT INTO `platform_role_audit` (`actor_user_id`,`target_user_id`,`action`,`role`,`old_role`,`new_role`,`reason`) VALUES (?,?,?,?,?,?,?)",
		user_id, target_id, "turbo_load", "turbo", old_text, new_text, reason); err != nil {
		log.Println("(Route_Admin_Turbo_Load) #AUDIT:  ", err)
		return Error(nil, "audit failed")
	}

	if err := tx.Commit(); err != nil {
		return Error(nil, "system error")
	}
	go Signal(0, 0, target_id, "=user.turbo "+SelectString("SELECT turbo FROM `user` WHERE `id`=? LIMIT 1", target_id))
	return Success(map[string]interface{}{
		"user_id":   target_id,
		"quantity":  quantity,
		"old_turbo": old_turbo,
		"turbo":     new_turbo,
	}, "turbo load success")
}

// # Admin/Route_Admin_Summary
func Route_Admin_Summary(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if !Is_Admin(user_id) {
		return Error(nil, "permission denied")
	}
	if !Limiter("admin/summary", user_id, 30, 10) {
		return Error(nil, "rate limit error")
	}
	return Success(map[string]interface{}{
		"users":        SelectInt("SELECT COUNT(*) FROM `user`"),
		"groups":       SelectInt("SELECT COUNT(*) FROM `group`"),
		"moderators":   SelectInt("SELECT COUNT(*) FROM `platform_user_roles` WHERE `role`=?", PlatformRoleModerator),
		"admins":       SelectInt("SELECT COUNT(*) FROM `platform_user_roles` WHERE `role`=?", PlatformRoleAdmin),
		"open_reports": SelectInt("SELECT COUNT(*) FROM `abuse` WHERE `status`='open'"),
	})
}

// RunBootstrapAdmin yalnizca CLI'dan calisir; HTTP uzerinden erisilemez.
func RunBootstrapAdmin(args []string) {
	if len(args) < 1 {
		fmt.Println("kullanim: apis --bootstrap-admin <USER_ID>")
		return
	}
	target_id, err := strconv.Atoi(strings.TrimSpace(args[0]))
	if err != nil || target_id < 1 {
		fmt.Println("gecersiz kullanici id:", args[0])
		return
	}
	var nick, name string
	if err := db.QueryRow("SELECT `nick`,`name` FROM `user` WHERE `id`=? LIMIT 1", target_id).Scan(&nick, &name); err != nil {
		fmt.Println("kullanici bulunamadi:", target_id)
		return
	}
	fmt.Printf("Kullanici: #%d %s (@%s)\nBu kullaniciya ADMIN rolu verilecek. Onayliyor musunuz? [evet/hayir]: ", target_id, name, nick)
	answer, _ := bufio.NewReader(os.Stdin).ReadString('\n')
	answer = strings.ToLower(strings.TrimSpace(answer))
	if answer != "evet" && answer != "e" && answer != "yes" && answer != "y" {
		fmt.Println("iptal edildi")
		return
	}
	ok, message := Bootstrap_Admin(target_id, "cli bootstrap")
	if !ok {
		fmt.Println("BASARISIZ:", message)
		os.Exit(1)
	}
	if message == "already admin" {
		fmt.Println("Bu kullanici zaten admin; degisiklik yapilmadi.")
		return
	}
	fmt.Println("BASARILI: admin rolu verildi ve audit kaydi yazildi.")
}
