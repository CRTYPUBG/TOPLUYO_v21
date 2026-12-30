package main

import (
	"database/sql"
	"log"
	"net/http"
	"strconv"
	"strings"
	"unicode/utf8"
)

// SafetyLabel, message.info alanindaki sf1 etiketinin ayristirilmis halidir.
// Yardimci bir sinyaldir; ihlal veya suçluluk kaniti degildir.
type SafetyLabel struct {
	Score   int      `json:"score"`
	Flags   []string `json:"flags"`
	Ok      bool     `json:"ok"`
	Partial bool     `json:"partial"`
	Source  string   `json:"source"`
}

var allowedSafetyFlags = map[string]bool{
	"link_spam":      true,
	"mention_spam":   true,
	"char_flood":     true,
	"repeated_text":  true,
	"zero_width":     true,
	"excessive_caps": true,
}

// ParseSafetyInfo: "sf1:<0-100>(:<flag>[,<flag>]*)?" bicimini ayristirir.
// Bos etiket -> nil ("analiz yok"). Bozuk/taninmayan surum -> Ok=false.
// Bilinmeyen bayraklar atilir ve Partial=true olur.
func ParseSafetyInfo(info string) *SafetyLabel {
	info = strings.TrimSpace(info)
	if info == "" {
		return nil
	}
	label := &SafetyLabel{Flags: []string{}, Source: "message.info"}
	parts := strings.SplitN(info, ":", 3)
	if len(parts) < 2 || parts[0] != "sf1" {
		return label
	}
	score, err := strconv.Atoi(parts[1])
	if err != nil || score < 0 || score > 100 {
		return label
	}
	label.Score = score
	label.Ok = true
	if len(parts) == 3 {
		for _, flag := range strings.Split(parts[2], ",") {
			flag = strings.TrimSpace(flag)
			if flag == "" {
				continue
			}
			if allowedSafetyFlags[flag] {
				label.Flags = append(label.Flags, flag)
			} else {
				label.Partial = true
			}
		}
	}
	return label
}

// # Abuse/Route_Abuse_Message
func Route_Abuse_Message(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}

	if !Limiter("abuse/message", user_id, 5, 60*60) {
		return Error(nil, "rate limit error")
	}

	message_id := Int(param, "message_id")
	if message_id < 1 {
		return Error(nil, "message not found")
	}

	reason := strings.TrimSpace(String(param, "reason_text"))
	if reason == "" {
		return Error(nil, "please write a reason")
	}
	if utf8.RuneCountInString(reason) > 500 {
		return Error(nil, "reason text too long")
	}

	var source_id, target_id int
	if err := db.QueryRow("SELECT `source_user_id`,`target_user_id` FROM `message` WHERE `id`=? LIMIT 1", message_id).Scan(&source_id, &target_id); err != nil {
		return Error(nil, "message not found")
	}

	// Yalnizca mesajin taraflari (veya moderasyon) sikayet edebilir.
	if user_id != source_id && user_id != target_id && !Is_Moderator(user_id) {
		return Error(nil, "you can not report this message")
	}

	already := SelectInt("SELECT `id` FROM `abuse` WHERE `type`='message' AND `post_id`=? AND `reporter_user_id`=? LIMIT 1", message_id, user_id)
	if already > 0 {
		return Error(nil, "already reported")
	}

	id := Add_Abuse("message", message_id, user_id, reason)
	if id < 1 {
		return Error(nil, "system error")
	}
	return Success(id, "report sent")
}

// # Moderation/Abuse_List_Item
type AbuseListItem struct {
	ID               int          `json:"id"`
	Type             string       `json:"type"`
	SourceID         int          `json:"source_id"`
	ReporterUserID   int          `json:"reporter_user_id"`
	ReporterUserText string       `json:"reporter_user_text"`
	Status           string       `json:"status"`
	CreatedAt        int64        `json:"created_at"`
	Safety           *SafetyLabel `json:"safety"`
	SourceExists     bool         `json:"source_exists"`
}

var allowedAbuseStatus = map[string]bool{
	"open": true, "reviewing": true, "resolved": true, "rejected": true,
}

// # Moderation/Route_Moderation_Abuse_List
func Route_Moderation_Abuse_List(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if !Is_Moderator(user_id) {
		return Error(nil, "permission denied")
	}

	status := String(param, "status")
	if status != "" && status != "all" && !allowedAbuseStatus[status] {
		return Error(nil, "invalid status")
	}
	abuse_type := String(param, "type")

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

	where := "1=1"
	args := []interface{}{}
	if status != "" && status != "all" {
		where += " AND a.`status`=?"
		args = append(args, status)
	}
	if abuse_type != "" {
		where += " AND a.`type`=?"
		args = append(args, abuse_type)
	}

	total := SelectInt("SELECT COUNT(*) FROM `abuse` a WHERE "+where, args...)

	offset := (page - 1) * limit
	// LIMIT/OFFSET dogrulanmis tamsayilardir; MariaDB hazirlanmis ifadede
	// yer tutucu ile dogru sonuc vermedigi icin dogrudan yazilir.
	rows, err := db.Query(
		"SELECT a.`id`,a.`type`,a.`post_id`,a.`reporter_user_id`,a.`reporter_user_text`,a.`status`,CAST(UNIX_TIMESTAMP(a.`created_at`) AS SIGNED),m.`info` "+
			"FROM `abuse` a LEFT JOIN `message` m ON a.`type`='message' AND m.`id`=a.`post_id` "+
			"WHERE "+where+" ORDER BY a.`id` DESC LIMIT "+strconv.Itoa(limit)+" OFFSET "+strconv.Itoa(offset), args...)
	if err != nil {
		log.Println("(Route_Moderation_Abuse_List) #SQL:  ", err)
		return Error(nil, "system error")
	}
	defer rows.Close()

	items := []AbuseListItem{}
	for rows.Next() {
		var item AbuseListItem
		var messageInfo sql.NullString
		if err := rows.Scan(&item.ID, &item.Type, &item.SourceID, &item.ReporterUserID,
			&item.ReporterUserText, &item.Status, &item.CreatedAt, &messageInfo); err != nil {
			log.Println("(Route_Moderation_Abuse_List) scan: ", err)
			continue
		}
		if item.Type == "message" {
			item.SourceExists = messageInfo.Valid
			item.Safety = ParseSafetyInfo(messageInfo.String)
		} else {
			item.SourceExists = true
		}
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

// # Moderation/Route_Moderation_Abuse_Set
// Platform moderatoru tum kayitlari; topluluk moderatoru yalnizca kendi
// toplulugundaki gonderi sikayetlerini isleyebilir.
func Route_Moderation_Abuse_Set(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	id := Int(param, "id")
	status := String(param, "status")
	if id < 1 {
		return Error(nil, "report not found")
	}
	if !allowedAbuseStatus[status] {
		return Error(nil, "invalid status")
	}
	if !Is_Moderator(user_id) {
		var abuse_type string
		var post_id int
		if err := db.QueryRow("SELECT `type`,`post_id` FROM `abuse` WHERE `id`=? LIMIT 1", id).Scan(&abuse_type, &post_id); err != nil {
			return Error(nil, "report not found")
		}
		allowed := false
		if abuse_type == "post" {
			group_id := SelectInt("SELECT c.`group_id` FROM `post` p LEFT JOIN `channel` c ON c.`id`=p.`channel_id` WHERE p.`id`=? LIMIT 1", post_id)
			allowed = group_id >= 1 && Is_Community_Moderator(group_id, user_id)
		}
		if !allowed {
			return Error(nil, "permission denied")
		}
	}
	if Update("UPDATE `abuse` SET `status`=? WHERE `id`=?", status, id) < 1 {
		return Error(nil, "report not found")
	}
	return Success(map[string]interface{}{"id": id, "status": status})
}
