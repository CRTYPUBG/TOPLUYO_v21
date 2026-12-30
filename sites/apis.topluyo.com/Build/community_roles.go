package main

import (
	"database/sql"
	"log"
	"net/http"
	"strconv"
	"time"
)

// Topluluk (grup) rolleri — platform rollerinden tamamen bagimsizdir.
// Sahip (owner) bilgisi `group.owner_id` alanindan turetilir; tek dogruluk
// kaynagi odur. Bu tabloda yalnizca atanabilir sabit roller (admin/moderator)
// tutulur; normal uye rol kaydi olusturmaz.
const (
	CommunityRoleOwner     = "owner"
	CommunityRoleAdmin     = "admin"
	CommunityRoleModerator = "moderator"
	CommunityRoleMember    = "member"
)

var validCommunityRoles = map[string]bool{
	CommunityRoleOwner:     true,
	CommunityRoleAdmin:     true,
	CommunityRoleModerator: true,
	CommunityRoleMember:    true,
}

// Atanabilir sabit roller (owner yalnizca devir ile gecer).
var validCommunityAssignableRoles = map[string]bool{
	CommunityRoleAdmin:     true,
	CommunityRoleModerator: true,
	CommunityRoleMember:    true,
}

func Community_Role_Rank(role string) int {
	switch role {
	case CommunityRoleOwner:
		return 4
	case CommunityRoleAdmin:
		return 3
	case CommunityRoleModerator:
		return 2
	case CommunityRoleMember:
		return 1
	}
	return 0
}

// Ensure_Community_Tables topluluk rol tablolarini idempotent sekilde kurar.
// Baslangicta bir kez calisir; hata durumunda Get_Community_Role fail-closed
// davrandigi icin yetki verilmez.
func Ensure_Community_Tables() {
	statements := []string{
		"CREATE TABLE IF NOT EXISTS `community_user_roles` (`id` int(11) NOT NULL AUTO_INCREMENT, `community_id` int(11) NOT NULL, `user_id` int(11) NOT NULL, `role` varchar(16) NOT NULL, `assigned_by` int(11) NOT NULL DEFAULT 0, `created_at` datetime NOT NULL DEFAULT current_timestamp(), PRIMARY KEY (`id`), UNIQUE KEY `uniq_community_user_role` (`community_id`,`user_id`), KEY `idx_community_role` (`community_id`,`role`)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
		"CREATE TABLE IF NOT EXISTS `community_role_audit` (`id` int(11) NOT NULL AUTO_INCREMENT, `community_id` int(11) NOT NULL, `actor_user_id` int(11) NOT NULL DEFAULT 0, `target_user_id` int(11) NOT NULL, `action` varchar(16) NOT NULL, `old_role` varchar(16) NOT NULL DEFAULT '', `new_role` varchar(16) NOT NULL DEFAULT '', `reason` varchar(255) NOT NULL DEFAULT '', `created_at` datetime NOT NULL DEFAULT current_timestamp(), PRIMARY KEY (`id`), KEY `idx_community_audit_created` (`created_at`), KEY `idx_community_audit_target` (`community_id`,`target_user_id`), KEY `idx_community_audit_community` (`community_id`,`id`)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
	}
	for attempt := 0; attempt < 30; attempt++ {
		failed := false
		for _, statement := range statements {
			if _, err := db.Exec(statement); err != nil {
				log.Println("Ensure_Community_Tables: ", err)
				failed = true
				break
			}
		}
		if !failed {
			return
		}
		time.Sleep(time.Second)
	}
	log.Println("Ensure_Community_Tables: tablolar kurulamadi, topluluk rolleri kullanilamayacak")
}

type rowQuerier interface {
	QueryRow(query string, args ...interface{}) *sql.Row
}

// fetchCommunityRole, verilen sorgu baglaminda (db veya tx) kullanicinin
// topluluk rolunu dondurur. DB hatasinda bos rol doner (fail closed):
// okunamayan rol verisi uye yetkisi bile uretmez.
func fetchCommunityRole(q rowQuerier, group_id int, user_id int) string {
	if group_id < 1 || user_id < 1 {
		return ""
	}

	var owner_id int
	var group_blocked int
	if err := q.QueryRow("SELECT `owner_id`,`blocked` FROM `group` WHERE `id`=? LIMIT 1", group_id).Scan(&owner_id, &group_blocked); err != nil {
		if err != sql.ErrNoRows {
			log.Println("(fetchCommunityRole) #SQL:  ", err)
		}
		return ""
	}

	var user_blocked int
	if err := q.QueryRow("SELECT `blocked` FROM `user` WHERE `id`=? LIMIT 1", user_id).Scan(&user_blocked); err != nil || user_blocked != 0 {
		if err != nil && err != sql.ErrNoRows {
			log.Println("(fetchCommunityRole) #SQL:  ", err)
		}
		return ""
	}

	var member_block int
	memberErr := q.QueryRow("SELECT `block` FROM `member` WHERE `group_id`=? AND `user_id`=? LIMIT 1", group_id, user_id).Scan(&member_block)
	isMember := memberErr == nil
	if memberErr != nil && memberErr != sql.ErrNoRows {
		log.Println("(fetchCommunityRole) #SQL:  ", memberErr)
		return ""
	}
	if isMember && member_block != 0 {
		return ""
	}

	if owner_id == user_id {
		return CommunityRoleOwner
	}
	if !isMember {
		return ""
	}

	var fixedRole string
	err := q.QueryRow("SELECT `role` FROM `community_user_roles` WHERE `community_id`=? AND `user_id`=? LIMIT 1", group_id, user_id).Scan(&fixedRole)
	if err == sql.ErrNoRows {
		return CommunityRoleMember
	}
	if err != nil {
		log.Println("(fetchCommunityRole) #SQL:  ", err)
		return ""
	}
	if fixedRole == CommunityRoleAdmin || fixedRole == CommunityRoleModerator {
		return fixedRole
	}
	// Tanimlanmayan kayitli rol: fail closed.
	log.Println("(fetchCommunityRole) taninmayan topluluk rolu:", fixedRole)
	return ""
}

// Get_Community_Role kullanicinin topluluktaki sabit rolunu dondurur:
// "owner" | "admin" | "moderator" | "member" | "" (uye degil / erisim yok).
func Get_Community_Role(group_id int, user_id int) string {
	return fetchCommunityRole(db, group_id, user_id)
}

func Is_Community_Owner(group_id int, user_id int) bool {
	return Get_Community_Role(group_id, user_id) == CommunityRoleOwner
}

func Is_Community_Admin(group_id int, user_id int) bool {
	return Community_Role_Rank(Get_Community_Role(group_id, user_id)) >= Community_Role_Rank(CommunityRoleAdmin)
}

func Is_Community_Moderator(group_id int, user_id int) bool {
	return Community_Role_Rank(Get_Community_Role(group_id, user_id)) >= Community_Role_Rank(CommunityRoleModerator)
}

// Can_View_Community toplulugu goruntuleme iznini denetler. Acik topluluklar
// (everyone_member=1) uyeler tarafindan goruntulenebilir; kapali toplulukta
// yalnizca uyeler gorebilir. Engellenmis (blocked) toplulugu yalnizca sahibi
// gorebilir. Platform rolleri hicbir sekilde topluluk goruntuleme yetkisi vermez.
func Can_View_Community(group_id int, user_id int) bool {
	if group_id < 1 {
		return false
	}
	var owner_id, everyone_member, blocked int
	if err := db.QueryRow("SELECT `owner_id`,`everyone_member`,`blocked` FROM `group` WHERE `id`=? LIMIT 1", group_id).Scan(&owner_id, &everyone_member, &blocked); err != nil {
		if err != sql.ErrNoRows {
			log.Println("(Can_View_Community) #SQL:  ", err)
		}
		return false
	}
	if blocked != 0 {
		return user_id >= 1 && user_id == owner_id
	}
	if Get_Community_Role(group_id, user_id) != "" {
		return true
	}
	return everyone_member == 1
}

func communityGroupOfChannel(channel_id int) (int, bool) {
	if channel_id < 1 {
		return 0, false
	}
	group_id := SelectInt("SELECT `group_id` FROM `channel` WHERE `id`=? LIMIT 1", channel_id)
	return group_id, group_id >= 1
}

// Can_View_Channel kanal goruntuleme iznini denetler. Sabit topluluk rolleri
// (owner/admin/moderator) topluluk icindeki tum kanallari gorebilir;
// diger uyeler mevcut kanal rol/eslesme kurallarina (Func_Permission_Channel)
// tabidir. Kanal kimligini bilmek tek basina yetki saglamaz.
func Can_View_Channel(channel_id int, user_id int) bool {
	group_id, ok := communityGroupOfChannel(channel_id)
	if !ok {
		return false
	}
	if Community_Role_Rank(Get_Community_Role(group_id, user_id)) >= Community_Role_Rank(CommunityRoleModerator) {
		return true
	}
	return Func_Permission_Channel(channel_id, user_id)&1 != 0
}

// Can_Send_Channel_Message kanal mesaj gonderme iznini denetler.
func Can_Send_Channel_Message(channel_id int, user_id int) bool {
	group_id, ok := communityGroupOfChannel(channel_id)
	if !ok || user_id < 1 {
		return false
	}
	role := Get_Community_Role(group_id, user_id)
	if role == CommunityRoleOwner || role == CommunityRoleAdmin {
		return true
	}
	if role == "" {
		return false
	}
	return Func_Permission_Channel(channel_id, user_id)&2 != 0
}

// Can_Control_Channel kanal ici moderasyon (mesaj sil/duzenle) iznini denetler.
func Can_Control_Channel(channel_id int, user_id int) bool {
	group_id, ok := communityGroupOfChannel(channel_id)
	if !ok {
		return false
	}
	if Community_Role_Rank(Get_Community_Role(group_id, user_id)) >= Community_Role_Rank(CommunityRoleModerator) {
		return true
	}
	return Func_Permission_Channel(channel_id, user_id)&4 != 0
}

// Can_Manage_Community topluluk ayarlarini yonetme iznini denetler (owner/admin).
func Can_Manage_Community(group_id int, user_id int) bool {
	return Is_Community_Admin(group_id, user_id)
}

// Can_Manage_Community_Members uye yonetimi iznini denetler (owner/admin).
func Can_Manage_Community_Members(group_id int, user_id int) bool {
	return Is_Community_Admin(group_id, user_id)
}

// Can_Manage_Community_Roles rol yonetimi giris denetimidir; hangi rolun
// atanabilecegi Can_Change_Community_Role ile ayrica denetlenir.
func Can_Manage_Community_Roles(group_id int, user_id int) bool {
	return Is_Community_Admin(group_id, user_id)
}

// Can_Change_Community_Role saf kural degerlendirmesidir (DB'siz test edilir).
// new_role: "admin" | "moderator" | "member" (uye = sabit rolun kaldirilmasi).
// Owner atamasi bu fonksiyonla yapilamaz; yalnizca sahiplik devri gecerlidir.
func Can_Change_Community_Role(actor_id int, actor_role string, target_id int, target_role string, new_role string) (bool, string) {
	if !validCommunityAssignableRoles[new_role] {
		return false, "invalid role"
	}
	if actor_id < 1 || target_id < 1 {
		return false, "invalid user"
	}
	actorRank := Community_Role_Rank(actor_role)
	if actorRank < Community_Role_Rank(CommunityRoleAdmin) {
		return false, "permission denied"
	}
	if actor_id == target_id {
		return false, "you can not change your own role"
	}
	if target_role == CommunityRoleOwner {
		return false, "community owner can not be changed"
	}
	if target_role == new_role {
		if new_role == CommunityRoleMember {
			return false, "user has no fixed community role"
		}
		return false, "user already has role"
	}
	switch new_role {
	case CommunityRoleAdmin:
		// Admin rolunu yalnizca sahip atayabilir.
		if actor_role != CommunityRoleOwner {
			return false, "permission denied"
		}
	case CommunityRoleModerator:
		// Sahip ve admin moderator atayabilir; ancak admin hedefini
		// degistirmek (moderatore indirmek dahil) yalnizca sahip hakkidir.
		if target_role == CommunityRoleAdmin && actor_role != CommunityRoleOwner {
			return false, "permission denied"
		}
	case CommunityRoleMember:
		// Admini yalnizca sahip uye yapabilir; moderatoru sahip/admin yapabilir.
		if target_role == CommunityRoleAdmin && actor_role != CommunityRoleOwner {
			return false, "permission denied"
		}
	}
	return true, ""
}

// Change_Community_Role topluluk rolunu degistirir. Topluluk satiri
// FOR UPDATE ile kilitlenir; rol degisikligi ve audit ayni transaction'da
// yazilir, audit yazilamazsa islem geri alinir.
func Change_Community_Role(actor_id int, group_id int, target_id int, new_role string, reason string) (bool, string) {
	if !validCommunityAssignableRoles[new_role] {
		return false, "invalid role"
	}
	if group_id < 1 {
		return false, "group not found"
	}
	if target_id < 1 || actor_id < 1 {
		return false, "user not found"
	}
	if len(reason) > 255 {
		reason = reason[:255]
	}

	tx, err := db.Begin()
	if err != nil {
		log.Println("(Change_Community_Role) #TX:  ", err)
		return false, "system error"
	}
	defer tx.Rollback()

	var owner_id int
	if err := tx.QueryRow("SELECT `owner_id` FROM `group` WHERE `id`=? FOR UPDATE", group_id).Scan(&owner_id); err != nil {
		if err == sql.ErrNoRows {
			return false, "group not found"
		}
		log.Println("(Change_Community_Role) #SQL:  ", err)
		return false, "system error"
	}

	var targetExists int
	if err := tx.QueryRow("SELECT COUNT(*) FROM `user` WHERE `id`=?", target_id).Scan(&targetExists); err != nil {
		log.Println("(Change_Community_Role) #SQL:  ", err)
		return false, "system error"
	}
	if targetExists == 0 {
		return false, "user not found"
	}

	var targetBlock int
	memberErr := tx.QueryRow("SELECT `block` FROM `member` WHERE `group_id`=? AND `user_id`=? LIMIT 1", group_id, target_id).Scan(&targetBlock)
	if memberErr == sql.ErrNoRows {
		return false, "user is not a community member"
	}
	if memberErr != nil {
		log.Println("(Change_Community_Role) #SQL:  ", memberErr)
		return false, "system error"
	}
	if targetBlock != 0 {
		return false, "user is restricted in this community"
	}

	actor_role := fetchCommunityRole(tx, group_id, actor_id)
	target_role := fetchCommunityRole(tx, group_id, target_id)
	if target_role == "" {
		return false, "user is not a community member"
	}

	allowed, message := Can_Change_Community_Role(actor_id, actor_role, target_id, target_role, new_role)
	if !allowed {
		return false, message
	}

	action := "assign"
	if new_role == CommunityRoleMember {
		action = "revoke"
		if _, err := tx.Exec("DELETE FROM `community_user_roles` WHERE `community_id`=? AND `user_id`=?", group_id, target_id); err != nil {
			log.Println("(Change_Community_Role) #SQL:  ", err)
			return false, "system error"
		}
	} else {
		if _, err := tx.Exec("INSERT INTO `community_user_roles` (`community_id`,`user_id`,`role`,`assigned_by`) VALUES (?,?,?,?) "+
			"ON DUPLICATE KEY UPDATE `role`=VALUES(`role`), `assigned_by`=VALUES(`assigned_by`)",
			group_id, target_id, new_role, actor_id); err != nil {
			log.Println("(Change_Community_Role) #SQL:  ", err)
			return false, "system error"
		}
	}

	if _, err := tx.Exec("INSERT INTO `community_role_audit` (`community_id`,`actor_user_id`,`target_user_id`,`action`,`old_role`,`new_role`,`reason`) VALUES (?,?,?,?,?,?,?)",
		group_id, actor_id, target_id, action, target_role, new_role, reason); err != nil {
		log.Println("(Change_Community_Role) audit:  ", err)
		return false, "audit failed"
	}

	if err := tx.Commit(); err != nil {
		log.Println("(Change_Community_Role) #TX commit:  ", err)
		return false, "system error"
	}
	return true, ""
}

// Transfer_Community_Ownership sahipligi transaction icinde devreder.
// Topluluk satiri kilitlenir; hicbir ara durumda sahipsiz kalinamaz.
func Transfer_Community_Ownership(actor_id int, group_id int, target_id int, reason string) (bool, string) {
	if group_id < 1 {
		return false, "group not found"
	}
	if actor_id < 1 || target_id < 1 {
		return false, "user not found"
	}
	if actor_id == target_id {
		return false, "you are already the community owner"
	}
	if len(reason) > 255 {
		reason = reason[:255]
	}

	tx, err := db.Begin()
	if err != nil {
		log.Println("(Transfer_Community_Ownership) #TX:  ", err)
		return false, "system error"
	}
	defer tx.Rollback()

	var owner_id int
	if err := tx.QueryRow("SELECT `owner_id` FROM `group` WHERE `id`=? FOR UPDATE", group_id).Scan(&owner_id); err != nil {
		if err == sql.ErrNoRows {
			return false, "group not found"
		}
		log.Println("(Transfer_Community_Ownership) #SQL:  ", err)
		return false, "system error"
	}
	if owner_id != actor_id {
		return false, "permission denied"
	}

	var targetExists int
	if err := tx.QueryRow("SELECT COUNT(*) FROM `user` WHERE `id`=?", target_id).Scan(&targetExists); err != nil {
		log.Println("(Transfer_Community_Ownership) #SQL:  ", err)
		return false, "system error"
	}
	if targetExists == 0 {
		return false, "user not found"
	}

	var targetBlock int
	memberErr := tx.QueryRow("SELECT `block` FROM `member` WHERE `group_id`=? AND `user_id`=? LIMIT 1", group_id, target_id).Scan(&targetBlock)
	if memberErr == sql.ErrNoRows {
		return false, "user is not a community member"
	}
	if memberErr != nil {
		log.Println("(Transfer_Community_Ownership) #SQL:  ", memberErr)
		return false, "system error"
	}
	if targetBlock != 0 {
		return false, "user is restricted in this community"
	}

	target_role := fetchCommunityRole(tx, group_id, target_id)
	if target_role == "" || target_role == CommunityRoleOwner {
		return false, "invalid transfer target"
	}

	res, err := tx.Exec("UPDATE `group` SET `owner_id`=? WHERE `id`=? AND `owner_id`=?", target_id, group_id, actor_id)
	if err != nil {
		log.Println("(Transfer_Community_Ownership) #SQL:  ", err)
		return false, "system error"
	}
	if rows, _ := res.RowsAffected(); rows != 1 {
		return false, "permission denied"
	}

	// Yeni sahibin sabit rol satiri artik gereksizdir (sahiplik turetilir).
	if _, err := tx.Exec("DELETE FROM `community_user_roles` WHERE `community_id`=? AND `user_id`=?", group_id, target_id); err != nil {
		log.Println("(Transfer_Community_Ownership) #SQL:  ", err)
		return false, "system error"
	}

	if _, err := tx.Exec("INSERT INTO `community_role_audit` (`community_id`,`actor_user_id`,`target_user_id`,`action`,`old_role`,`new_role`,`reason`) VALUES (?,?,?,?,?,?,?)",
		group_id, actor_id, target_id, "transfer", target_role, CommunityRoleOwner, reason); err != nil {
		log.Println("(Transfer_Community_Ownership) audit:  ", err)
		return false, "audit failed"
	}
	// Eski sahip sabit rol kazanmaz; normal uye olarak kalir.
	if _, err := tx.Exec("INSERT INTO `community_role_audit` (`community_id`,`actor_user_id`,`target_user_id`,`action`,`old_role`,`new_role`,`reason`) VALUES (?,?,?,?,?,?,?)",
		group_id, actor_id, actor_id, "transfer", CommunityRoleOwner, CommunityRoleMember, reason); err != nil {
		log.Println("(Transfer_Community_Ownership) audit:  ", err)
		return false, "audit failed"
	}

	if err := tx.Commit(); err != nil {
		log.Println("(Transfer_Community_Ownership) #TX commit:  ", err)
		return false, "system error"
	}
	return true, ""
}

// Set_Community_Member_Restricted uyelenin topluluk erisimini gecici olarak
// kisitlar/kaldirir (member.block=1/0). moderator ve ustu, yalnizca kendinden
// dusuk siradaki uyelere uygulayabilir. Degisiklik audit ile kaydedilir.
func Set_Community_Member_Restricted(actor_id int, group_id int, target_id int, restrict bool, reason string) (bool, string) {
	if group_id < 1 {
		return false, "group not found"
	}
	if actor_id < 1 || target_id < 1 {
		return false, "user not found"
	}
	if actor_id == target_id {
		return false, "you can not restrict yourself"
	}
	if len(reason) > 255 {
		reason = reason[:255]
	}

	tx, err := db.Begin()
	if err != nil {
		log.Println("(Set_Community_Member_Restricted) #TX:  ", err)
		return false, "system error"
	}
	defer tx.Rollback()

	var owner_id int
	if err := tx.QueryRow("SELECT `owner_id` FROM `group` WHERE `id`=? FOR UPDATE", group_id).Scan(&owner_id); err != nil {
		if err == sql.ErrNoRows {
			return false, "group not found"
		}
		log.Println("(Set_Community_Member_Restricted) #SQL:  ", err)
		return false, "system error"
	}

	actor_role := fetchCommunityRole(tx, group_id, actor_id)
	if Community_Role_Rank(actor_role) < Community_Role_Rank(CommunityRoleModerator) {
		return false, "permission denied"
	}

	var targetBlock int
	memberErr := tx.QueryRow("SELECT `block` FROM `member` WHERE `group_id`=? AND `user_id`=? LIMIT 1", group_id, target_id).Scan(&targetBlock)
	if memberErr == sql.ErrNoRows {
		return false, "user is not a community member"
	}
	if memberErr != nil {
		log.Println("(Set_Community_Member_Restricted) #SQL:  ", memberErr)
		return false, "system error"
	}

	// Kisitli uye icin rol tanimi bos doner; gercek siralamayi sabit rol satirindan oku.
	target_role := CommunityRoleMember
	var fixedRole string
	fixedErr := tx.QueryRow("SELECT `role` FROM `community_user_roles` WHERE `community_id`=? AND `user_id`=? LIMIT 1", group_id, target_id).Scan(&fixedRole)
	if fixedErr != nil && fixedErr != sql.ErrNoRows {
		log.Println("(Set_Community_Member_Restricted) #SQL:  ", fixedErr)
		return false, "system error"
	}
	if fixedErr == nil && (fixedRole == CommunityRoleAdmin || fixedRole == CommunityRoleModerator) {
		target_role = fixedRole
	}
	if owner_id == target_id {
		target_role = CommunityRoleOwner
	}
	if Community_Role_Rank(target_role) >= Community_Role_Rank(actor_role) {
		return false, "permission denied"
	}

	alreadyRestricted := targetBlock == 1
	if restrict && alreadyRestricted {
		return false, "user is already restricted"
	}
	if !restrict && !alreadyRestricted {
		return false, "user is not restricted"
	}

	newBlock := 0
	action := "unrestrict"
	if restrict {
		newBlock = 1
		action = "restrict"
	}
	if _, err := tx.Exec("UPDATE `member` SET `block`=? WHERE `group_id`=? AND `user_id`=?", newBlock, group_id, target_id); err != nil {
		log.Println("(Set_Community_Member_Restricted) #SQL:  ", err)
		return false, "system error"
	}
	if _, err := tx.Exec("INSERT INTO `community_role_audit` (`community_id`,`actor_user_id`,`target_user_id`,`action`,`old_role`,`new_role`,`reason`) VALUES (?,?,?,?,?,?,?)",
		group_id, actor_id, target_id, action, target_role, target_role, reason); err != nil {
		log.Println("(Set_Community_Member_Restricted) audit:  ", err)
		return false, "audit failed"
	}

	if err := tx.Commit(); err != nil {
		log.Println("(Set_Community_Member_Restricted) #TX commit:  ", err)
		return false, "system error"
	}
	return true, ""
}

// ── Community API rotalari ──────────────────────────────────────────
// Tum rotalarda yetki oturum kullanicisindan ve veritabanindan dogrulanir;
// istemciden gelen rol alanlarina guvenilmez.

const communityPageLimit = 50

func communityGroupID(param map[string]interface{}) int {
	return Func_Group_ID(param)
}

// # Community/Route_Community_Members_List
func Route_Community_Members_List(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	group_id := communityGroupID(param)
	if group_id < 1 {
		return Error(nil, "group not found")
	}
	if !Can_View_Community(group_id, user_id) {
		return Error(nil, "permission denied")
	}
	if user_id >= 1 && !Limiter("community/members", user_id, 60, 10) {
		return Error(nil, "rate limit error")
	}

	search := String(param, "q")
	page := Int(param, "page")
	if page < 1 {
		page = 1
	}
	if page > 100000 {
		page = 100000
	}
	limit := Int(param, "limit")
	if limit < 1 {
		limit = 20
	}
	if limit > communityPageLimit {
		limit = communityPageLimit
	}

	owner_id := SelectInt("SELECT `owner_id` FROM `group` WHERE `id`=?", group_id)

	where := "`member`.`group_id`=?"
	args := []interface{}{group_id}
	if search != "" {
		where += " AND (`member`.`user_id`=? OR `user`.`nick` LIKE ? OR `user`.`name` LIKE ?)"
		args = append(args, StringToInt(search), "%"+escapeLike(search)+"%", "%"+escapeLike(search)+"%")
	}

	total := SelectInt("SELECT COUNT(*) FROM `member` LEFT JOIN `user` ON `member`.`user_id`=`user`.`id` WHERE "+where, args...)
	offset := (page - 1) * limit

	rows, err := db.Query("SELECT `member`.`user_id`,`user`.`nick`,`user`.`name`,`user`.`image`,`member`.`block`,`member`.`role_ids`,COALESCE(`community_user_roles`.`role`,'') "+
		"FROM `member` LEFT JOIN `user` ON `member`.`user_id`=`user`.`id` "+
		"LEFT JOIN `community_user_roles` ON `community_user_roles`.`community_id`=`member`.`group_id` AND `community_user_roles`.`user_id`=`member`.`user_id` "+
		"WHERE "+where+" AND `member`.`block`!=2 ORDER BY `member`.`user_id` LIMIT "+strconv.Itoa(limit)+" OFFSET "+strconv.Itoa(offset), args...)
	if err != nil {
		log.Println("(Route_Community_Members_List) #SQL:  ", err)
		return Error(nil, "system error")
	}
	defer rows.Close()

	type MemberItem struct {
		UserID  int    `json:"user_id"`
		Nick    string `json:"nick"`
		Name    string `json:"name"`
		Image   string `json:"image"`
		Role    string `json:"role"`
		RoleIDS string `json:"role_ids"`
		Block   int    `json:"block"`
	}
	items := []MemberItem{}
	for rows.Next() {
		var item MemberItem
		var fixedRole string
		if err := rows.Scan(&item.UserID, &item.Nick, &item.Name, &item.Image, &item.Block, &item.RoleIDS, &fixedRole); err == nil {
			switch {
			case item.UserID == owner_id:
				item.Role = CommunityRoleOwner
			case fixedRole == CommunityRoleAdmin || fixedRole == CommunityRoleModerator:
				item.Role = fixedRole
			default:
				item.Role = CommunityRoleMember
			}
			items = append(items, item)
		}
	}

	return Success(map[string]interface{}{
		"items":    items,
		"total":    total,
		"page":     page,
		"limit":    limit,
		"has_more": offset+len(items) < total,
		"my_role":  Get_Community_Role(group_id, user_id),
	})
}

// # Community/Route_Community_Roles_List
func Route_Community_Roles_List(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	group_id := communityGroupID(param)
	if group_id < 1 {
		return Error(nil, "group not found")
	}
	if !Is_Community_Moderator(group_id, user_id) {
		return Error(nil, "permission denied")
	}
	if !Limiter("community/roles", user_id, 30, 10) {
		return Error(nil, "rate limit error")
	}

	type RoleUser struct {
		UserID int    `json:"user_id"`
		Nick   string `json:"nick"`
		Name   string `json:"name"`
		Image  string `json:"image"`
		Role   string `json:"role"`
	}
	collect := func(role string) []RoleUser {
		list := []RoleUser{}
		rows, err := db.Query("SELECT `community_user_roles`.`user_id`,`user`.`nick`,`user`.`name`,`user`.`image` "+
			"FROM `community_user_roles` LEFT JOIN `user` ON `user`.`id`=`community_user_roles`.`user_id` "+
			"WHERE `community_user_roles`.`community_id`=? AND `community_user_roles`.`role`=? ORDER BY `community_user_roles`.`user_id`", group_id, role)
		if err != nil {
			log.Println("(Route_Community_Roles_List) #SQL:  ", err)
			return list
		}
		defer rows.Close()
		for rows.Next() {
			var item RoleUser
			if err := rows.Scan(&item.UserID, &item.Nick, &item.Name, &item.Image); err == nil {
				item.Role = role
				list = append(list, item)
			}
		}
		return list
	}

	owner_id := SelectInt("SELECT `owner_id` FROM `group` WHERE `id`=?", group_id)
	owner := RoleUser{UserID: owner_id, Role: CommunityRoleOwner}
	db.QueryRow("SELECT `nick`,`name`,`image` FROM `user` WHERE `id`=? LIMIT 1", owner_id).Scan(&owner.Nick, &owner.Name, &owner.Image)

	return Success(map[string]interface{}{
		"group_id":   group_id,
		"owner":      owner,
		"admins":     collect(CommunityRoleAdmin),
		"moderators": collect(CommunityRoleModerator),
		"my_role":    Get_Community_Role(group_id, user_id),
	})
}

func communityRoleChangeRoute(r *http.Request, param map[string]interface{}, remove bool) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}
	if !Limiter("community/role", user_id, 10, 10) {
		return Error(nil, "rate limit error")
	}

	group_id := communityGroupID(param)
	if group_id < 1 {
		return Error(nil, "group not found")
	}
	target_id := Int(param, "user_id")
	role := String(param, "role")
	reason := String(param, "reason")
	if target_id < 1 {
		return Error(nil, "user not found")
	}
	if !validCommunityAssignableRoles[role] {
		return Error(nil, "invalid role")
	}

	new_role := role
	if remove {
		new_role = CommunityRoleMember
	}

	ok, message := Change_Community_Role(user_id, group_id, target_id, new_role, reason)
	if !ok {
		return Error(nil, message)
	}

	go Signal(0, 0, target_id, "?groups."+IntegerToString(group_id)+".>permission /!api/permission/power {\"group_id\":"+IntegerToString(group_id)+"} setify")
	go Signal(group_id, 0, 0, ">groups."+IntegerToString(group_id)+".$member."+IntegerToString(target_id)+" "+ToJson(Model_Member(group_id, target_id)))

	return Success(map[string]interface{}{
		"group_id": group_id,
		"user_id":  target_id,
		"role":     Get_Community_Role(group_id, target_id),
	})
}

// # Community/Route_Community_Roles_Assign
func Route_Community_Roles_Assign(r *http.Request, param map[string]interface{}) Response {
	return communityRoleChangeRoute(r, param, false)
}

// # Community/Route_Community_Roles_Revoke
func Route_Community_Roles_Revoke(r *http.Request, param map[string]interface{}) Response {
	return communityRoleChangeRoute(r, param, true)
}

// # Community/Route_Community_Ownership_Transfer
func Route_Community_Ownership_Transfer(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}
	if !Limiter("community/transfer", user_id, 5, 10) {
		return Error(nil, "rate limit error")
	}

	group_id := communityGroupID(param)
	if group_id < 1 {
		return Error(nil, "group not found")
	}
	target_id := Int(param, "user_id")
	reason := String(param, "reason")
	if target_id < 1 {
		return Error(nil, "user not found")
	}

	ok, message := Transfer_Community_Ownership(user_id, group_id, target_id, reason)
	if !ok {
		return Error(nil, message)
	}

	go Signal(0, 0, target_id, "?groups."+IntegerToString(group_id)+".>permission /!api/permission/power {\"group_id\":"+IntegerToString(group_id)+"} setify")
	go Signal(0, 0, user_id, "?groups."+IntegerToString(group_id)+".>permission /!api/permission/power {\"group_id\":"+IntegerToString(group_id)+"} setify")
	go Signal(group_id, 0, 0, ">groups."+IntegerToString(group_id)+".owner "+IntegerToString(target_id))

	return Success(map[string]interface{}{
		"group_id": group_id,
		"user_id":  target_id,
		"role":     CommunityRoleOwner,
	})
}

// # Community/Route_Community_Members_Restrict
func Route_Community_Members_Restrict(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}
	if !Limiter("community/restrict", user_id, 10, 10) {
		return Error(nil, "rate limit error")
	}

	group_id := communityGroupID(param)
	if group_id < 1 {
		return Error(nil, "group not found")
	}
	target_id := Int(param, "user_id")
	restrict := Int(param, "restrict") == 1
	reason := String(param, "reason")
	if target_id < 1 {
		return Error(nil, "user not found")
	}

	ok, message := Set_Community_Member_Restricted(user_id, group_id, target_id, restrict, reason)
	if !ok {
		return Error(nil, message)
	}

	go Signal(0, 0, target_id, "?groups."+IntegerToString(group_id)+".>permission /!api/permission/power {\"group_id\":"+IntegerToString(group_id)+"} setify")
	go Signal(group_id, 0, 0, ">groups."+IntegerToString(group_id)+".$member."+IntegerToString(target_id)+" "+ToJson(Model_Member(group_id, target_id)))

	return Success(map[string]interface{}{
		"group_id": group_id,
		"user_id":  target_id,
		"block":    BoolToInt(restrict),
	})
}

// # Community/Route_Community_Audit_List
// Salt okunur: topluluk audit kayitlari API uzerinden degistirilemez.
func Route_Community_Audit_List(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	group_id := communityGroupID(param)
	if group_id < 1 {
		return Error(nil, "group not found")
	}
	if !Is_Community_Moderator(group_id, user_id) {
		return Error(nil, "permission denied")
	}
	if !Limiter("community/audit", user_id, 30, 10) {
		return Error(nil, "rate limit error")
	}

	page := Int(param, "page")
	if page < 1 {
		page = 1
	}
	if page > 100000 {
		page = 100000
	}
	limit := Int(param, "limit")
	if limit < 1 {
		limit = 20
	}
	if limit > communityPageLimit {
		limit = communityPageLimit
	}

	where := "`community_id`=?"
	args := []interface{}{group_id}
	if target := Int(param, "target_user_id"); target > 0 {
		where += " AND `target_user_id`=?"
		args = append(args, target)
	}
	if action := String(param, "action"); action != "" {
		where += " AND `action`=?"
		args = append(args, action)
	}

	total := SelectInt("SELECT COUNT(*) FROM `community_role_audit` WHERE "+where, args...)
	offset := (page - 1) * limit

	rows, err := db.Query("SELECT `id`,`actor_user_id`,`target_user_id`,`action`,`old_role`,`new_role`,`reason`,CAST(UNIX_TIMESTAMP(`created_at`) AS SIGNED) "+
		"FROM `community_role_audit` WHERE "+where+" ORDER BY `id` DESC LIMIT "+strconv.Itoa(limit)+" OFFSET "+strconv.Itoa(offset), args...)
	if err != nil {
		log.Println("(Route_Community_Audit_List) #SQL:  ", err)
		return Error(nil, "system error")
	}
	defer rows.Close()

	type AuditRow struct {
		ID           int    `json:"id"`
		ActorUserID  int    `json:"actor_user_id"`
		TargetUserID int    `json:"target_user_id"`
		Action       string `json:"action"`
		OldRole      string `json:"old_role"`
		NewRole      string `json:"new_role"`
		Reason       string `json:"reason"`
		CreatedAt    int64  `json:"created_at"`
	}
	items := []AuditRow{}
	for rows.Next() {
		var item AuditRow
		if err := rows.Scan(&item.ID, &item.ActorUserID, &item.TargetUserID, &item.Action,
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

// # Community/Route_Community_Channel_Permission
// Yalnizca oturum kullanicisinin kendi kanal iznini dondurur.
func Route_Community_Channel_Permission(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	channel_id := Int(param, "channel_id")
	if channel_id < 1 {
		return Error(nil, "channel not found")
	}
	group_id, ok := communityGroupOfChannel(channel_id)
	if !ok {
		return Error(nil, "channel not found")
	}
	return Success(map[string]interface{}{
		"channel_id":  channel_id,
		"group_id":    group_id,
		"role":        Get_Community_Role(group_id, user_id),
		"can_view":    Can_View_Channel(channel_id, user_id),
		"can_send":    Can_Send_Channel_Message(channel_id, user_id),
		"can_control": Can_Control_Channel(channel_id, user_id),
	})
}

// # Community/Route_Community_Moderation_Abuse_List
// Topluluga ait kanal gonderisi sikayetleri; yalnizca o toplulugun
// moderator+ uyeleri veya platform moderatoru gorebilir.
func Route_Community_Moderation_Abuse_List(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	group_id := communityGroupID(param)
	if group_id < 1 {
		return Error(nil, "group not found")
	}
	if !Is_Community_Moderator(group_id, user_id) && !Is_Moderator(user_id) {
		return Error(nil, "permission denied")
	}
	if !Limiter("community/moderation", user_id, 30, 10) {
		return Error(nil, "rate limit error")
	}

	status := String(param, "status")
	if status != "" && status != "all" && !allowedAbuseStatus[status] {
		return Error(nil, "invalid status")
	}

	page := Int(param, "page")
	if page < 1 {
		page = 1
	}
	if page > 100000 {
		page = 100000
	}
	limit := Int(param, "limit")
	if limit < 1 {
		limit = 20
	}
	if limit > 50 {
		limit = 50
	}

	where := "a.`type`='post' AND EXISTS (SELECT 1 FROM `post` p LEFT JOIN `channel` c ON c.`id`=p.`channel_id` WHERE p.`id`=a.`post_id` AND c.`group_id`=?)"
	args := []interface{}{group_id}
	if status != "" && status != "all" {
		where += " AND a.`status`=?"
		args = append(args, status)
	}

	total := SelectInt("SELECT COUNT(*) FROM `abuse` a WHERE "+where, args...)
	offset := (page - 1) * limit

	rows, err := db.Query(
		"SELECT a.`id`,a.`type`,a.`post_id`,a.`reporter_user_id`,a.`reporter_user_text`,a.`status`,CAST(UNIX_TIMESTAMP(a.`created_at`) AS SIGNED) "+
			"FROM `abuse` a WHERE "+where+" ORDER BY a.`id` DESC LIMIT "+strconv.Itoa(limit)+" OFFSET "+strconv.Itoa(offset), args...)
	if err != nil {
		log.Println("(Route_Community_Moderation_Abuse_List) #SQL:  ", err)
		return Error(nil, "system error")
	}
	defer rows.Close()

	items := []AbuseListItem{}
	for rows.Next() {
		var item AbuseListItem
		if err := rows.Scan(&item.ID, &item.Type, &item.SourceID, &item.ReporterUserID,
			&item.ReporterUserText, &item.Status, &item.CreatedAt); err != nil {
			log.Println("(Route_Community_Moderation_Abuse_List) scan: ", err)
			continue
		}
		item.SourceExists = SelectInt("SELECT COUNT(*) FROM `post` WHERE `id`=?", item.SourceID) > 0
		items = append(items, item)
	}

	return Success(map[string]interface{}{
		"items":    items,
		"total":    total,
		"page":     page,
		"limit":    limit,
		"has_more": offset+len(items) < total,
	})
}

// BoolToInt, restrict yanitlari icin 1/0 dondurur.
func BoolToInt(value bool) int {
	if value {
		return 1
	}
	return 0
}
