package main

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"hash/fnv"
	"log"
	"net"
	"net/http"
	"net/url"
	"os"
	"strconv"
	"strings"
	"sync"
	"time"

	_ "github.com/go-sql-driver/mysql"
	"github.com/gorilla/websocket"
)

func argument(a string) string {
	response := ""
	for _, arg := range os.Args {
		if strings.HasPrefix(arg, a+"=") {
			response = strings.Split(arg, "=")[1]
			response = strings.Trim(response, "\"")
		}
	}
	return response
}

func ToInt(number string) int {
	i, err := strconv.Atoi(number)
	if err != nil {
		return 0
	}
	return i
}
func ToString(number int) string {
	return strconv.Itoa(number)
}
func ToJson(data interface{}) string {
	bytes, err := json.Marshal(data)
	if err != nil {
		return "{}"
	}
	return string(bytes)
}

type Client struct {
	Conn      *websocket.Conn
	Send      chan []byte
	GroupID   int
	ChannelID int
	UserID    int
	UserINFO  *Struct_User
}

var (
	online   = make(map[*websocket.Conn]*Client)
	onlineMu sync.RWMutex
)

func (c *Client) writePump() {
	ticker := time.NewTicker(30 * time.Second)
	defer ticker.Stop()

	for {
		select {
		case msg, ok := <-c.Send:
			if !ok {
				c.Conn.WriteMessage(websocket.CloseMessage, nil)
				return
			}

			err := c.Conn.WriteMessage(websocket.TextMessage, msg)
			if err != nil {
				return
			}

		case <-ticker.C:
			err := c.Conn.WriteMessage(websocket.PingMessage, nil)
			if err != nil {
				return
			}
		}
	}
}
func broadcast(groupID, channelID, userID int, message string) {
	msg := []byte(message)
	onlineMu.RLock()
	targets := make([]*Client, 0, len(online))
	for _, c := range online {
		if (userID == 0 || c.UserID == userID) &&
			(groupID == 0 || c.GroupID == groupID) &&
			(channelID == 0 || c.ChannelID == channelID) {
			targets = append(targets, c)
		}
	}
	onlineMu.RUnlock()
	// Send without holding lock
	for _, c := range targets {
		select {
		case c.Send <- msg:
			// queued successfully
		default:
			// channel full → drop client
			close(c.Send)
			onlineMu.Lock()
			delete(online, c.Conn)
			onlineMu.Unlock()
		}
	}
}

var (
	upgrader = websocket.Upgrader{
		CheckOrigin: func(r *http.Request) bool { return true },
	}

	onlineUsers   = make(map[int]int)
	onlineUsersMu sync.Mutex
	db            *sql.DB

	//groups        = make(map[int][]websocket.Conn)
)

// mysqlDSNFromEnv, MYSQL_DSN ortam degiskeninden surucu DSN'i uretir.
func mysqlDSNFromEnv(dbName string) string {
	v := strings.TrimSpace(os.Getenv("MYSQL_DSN"))
	if v == "" {
		return ""
	}
	if strings.HasPrefix(v, "mysql://") {
		u, err := url.Parse(v)
		if err != nil || u.Host == "" || u.User == nil {
			return ""
		}
		name := strings.TrimPrefix(u.Path, "/")
		if dbName != "" {
			name = dbName
		}
		query := u.RawQuery
		if query == "" {
			query = "parseTime=true"
		}
		return fmt.Sprintf("%s@tcp(%s)/%s?%s", u.User.String(), u.Host, name, query)
	}
	if !strings.Contains(v, "?") {
		v += "?parseTime=true"
	}
	return v
}

func main() {
	var err error
	mainDSN := mysqlDSNFromEnv("")
	if mainDSN == "" {
		log.Fatal("MYSQL_DSN ortam degiskeni tanimli degil (bkz. .env.local); servis baslatilamiyor")
	}
	db, err = sql.Open("mysql", mainDSN)
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()
	db.Exec(`DELETE FROM online`)
	http.HandleFunc("/!online", onlineHandler)
	port := argument("port")
	log.Fatal((&http.Server{Addr: ":" + port, ReadHeaderTimeout: 10 * time.Second, IdleTimeout: 120 * time.Second, MaxHeaderBytes: 1 << 20}).ListenAndServe())
}

func onlineHandler(w http.ResponseWriter, r *http.Request) {
	ws, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Println("Upgrade error:", err)
		return
	}
	defer ws.Close()

	// Set read deadlines and pong handler
	ws.SetReadLimit(512)
	ws.SetReadDeadline(time.Now().Add(60 * time.Second))
	ws.SetPongHandler(func(string) error {
		ws.SetReadDeadline(time.Now().Add(60 * time.Second))
		return nil
	})

	var userID int
	var userIP string = Func_User_IP_Address(r)
	for {
		_, message, err := ws.ReadMessage()
		if err != nil {
			break
		}
		userID = Func_User_ID(r, string(message))
		addUserOnline(userID, userIP)
		break
	}

	userINFO := Func_User_Info(userID)

	groupID := 0
	channelID := 0

	client := &Client{
		Conn:      ws,
		Send:      make(chan []byte, 256),
		UserID:    userID,
		GroupID:   0,
		ChannelID: 0,
		UserINFO:  userINFO,
	}
	onlineMu.Lock()
	online[ws] = client
	onlineMu.Unlock()
	go client.writePump()

	for {
		_, message, err := ws.ReadMessage()
		if err != nil {
			break
		}
		request := string(message)
		if request == "info" {
			onlineMu.Lock()
			online[ws].Send <- []byte(ToString(online[ws].GroupID) + "," + ToString(online[ws].ChannelID) + "," + ToString(online[ws].UserID))
			onlineMu.Unlock()
			continue
		}

		parts := strings.Split(request, ",")
		if len(parts) == 2 {
			_groupID := ToInt(parts[0])
			_channelID := ToInt(parts[1])
			// Kanal/gruba abonelik yalnizca yetkili kullaniciya acilir;
			// kanal kimligini bilmek yetki saglamaz.
			if _channelID != 0 && !CanSubscribeChannel(userID, _groupID, _channelID) {
				continue
			}
			if _channelID == 0 && _groupID != 0 && !CanViewGroupWS(userID, _groupID) {
				continue
			}
			if groupID != _groupID || _channelID != channelID {

				// online map'teki mevcut client'ı güncelle
				onlineMu.Lock()
				if c, ok := online[ws]; ok {
					c.GroupID = _groupID
					c.ChannelID = _channelID
				}
				onlineMu.Unlock()

				broadcast(groupID, 0, 0, "-$room."+ToString(channelID)+"."+ToString(userID))
				if groupID != _groupID {
					onlineMu.RLock()
					usersInGroup := make([]string, 0)
					for _, c := range online {
						if c.GroupID == _groupID {
							usersInGroup = append(usersInGroup, "=$room."+ToString(c.ChannelID)+"."+ToString(c.UserID)+" "+ToJson(c.UserINFO))
						}
					}
					onlineMu.RUnlock()
					for _, msg := range usersInGroup {
						client.Send <- []byte(msg)
					}
				}

				groupID = _groupID
				channelID = _channelID
				replaceUserOnline(userID, userIP, groupID, channelID)
				broadcast(groupID, 0, 0, "=$room."+ToString(channelID)+"."+ToString(userID)+" "+ToJson(userINFO))
			}
		}
	}

	removeUserOnline(userID)

	broadcast(groupID, 0, 0, "-$room."+ToString(channelID)+"."+ToString(userID))

	onlineMu.Lock()
	delete(online, ws)
	onlineMu.Unlock()

}

func addUserOnline(userID int, ip string) {
	onlineUsersMu.Lock()
	defer onlineUsersMu.Unlock()

	onlineUsers[userID]++
	if onlineUsers[userID] == 1 {
		if _, err := db.Exec("INSERT IGNORE INTO online (id,ip) VALUES (?,?)", userID, ip); err != nil {
			log.Println("DB insert error:", err)
		}
	}
}

func replaceUserOnline(userID int, ip string, groupID int, channelID int) {
	db.Exec("REPLACE INTO online (id,ip,group_id,channel_id) VALUES (?,?,?,?)", userID, ip, groupID, channelID)
}

func removeUserOnline(userID int) {
	onlineUsersMu.Lock()
	defer onlineUsersMu.Unlock()

	if count, ok := onlineUsers[userID]; ok {
		if count <= 1 {
			delete(onlineUsers, userID)
			if _, err := db.Exec("DELETE FROM online WHERE id = ?", userID); err != nil {
				log.Println("DB delete error:", err)
			}
		} else {
			onlineUsers[userID]--
		}
	}
}

// ── Topluluk kanal aboneligi yetkilendirmesi ─────────────────────
// Kurallar direct servisindeki CanSubscribeChannel ile aynidir.

func SplitIntsWS(s string) []int {
	list := []int{}
	for _, part := range strings.Split(s, ",") {
		part = strings.TrimSpace(part)
		if part == "" {
			continue
		}
		if v, err := strconv.Atoi(part); err == nil {
			list = append(list, v)
		}
	}
	return list
}

func ContainsIntWS(list []int, value int) bool {
	for _, item := range list {
		if item == value {
			return true
		}
	}
	return false
}

func IntersectWS(a []int, b []int) bool {
	for _, x := range a {
		if ContainsIntWS(b, x) {
			return true
		}
	}
	return false
}

func CommunityRoleWS(groupID int, userID int) string {
	if groupID < 1 || userID < 1 {
		return ""
	}
	var ownerID int
	if err := db.QueryRow("SELECT `owner_id` FROM `group` WHERE `id`=? LIMIT 1", groupID).Scan(&ownerID); err != nil {
		return ""
	}
	var userBlocked int
	if err := db.QueryRow("SELECT `blocked` FROM `user` WHERE `id`=? LIMIT 1", userID).Scan(&userBlocked); err != nil || userBlocked != 0 {
		return ""
	}
	var memberBlock int
	if err := db.QueryRow("SELECT `block` FROM `member` WHERE `group_id`=? AND `user_id`=? LIMIT 1", groupID, userID).Scan(&memberBlock); err != nil || memberBlock != 0 {
		return ""
	}
	if ownerID == userID {
		return "owner"
	}
	var role string
	err := db.QueryRow("SELECT `role` FROM `community_user_roles` WHERE `community_id`=? AND `user_id`=? LIMIT 1", groupID, userID).Scan(&role)
	if err != nil {
		if err == sql.ErrNoRows {
			return "member"
		}
		return ""
	}
	if role == "admin" || role == "moderator" {
		return role
	}
	return ""
}

func CanViewGroupWS(userID int, groupID int) bool {
	if groupID < 1 {
		return false
	}
	var ownerID, everyoneMember, blocked int
	if err := db.QueryRow("SELECT `owner_id`,`everyone_member`,`blocked` FROM `group` WHERE `id`=? LIMIT 1", groupID).Scan(&ownerID, &everyoneMember, &blocked); err != nil {
		return false
	}
	if blocked != 0 {
		return userID >= 1 && userID == ownerID
	}
	if CommunityRoleWS(groupID, userID) != "" {
		return true
	}
	return everyoneMember == 1
}

func CanSubscribeChannel(userID int, groupID int, channelID int) bool {
	if channelID < 1 {
		return false
	}
	var channelGroupID int
	var readRoles, readPlusUsers, readMinusUsers string
	if err := db.QueryRow("SELECT `group_id`,`read_role_ids`,`read_plus_user_ids`,`read_minus_user_ids` FROM `channel` WHERE `id`=? LIMIT 1", channelID).
		Scan(&channelGroupID, &readRoles, &readPlusUsers, &readMinusUsers); err != nil {
		return false
	}
	if groupID != 0 && channelGroupID != groupID {
		return false
	}
	groupID = channelGroupID

	if userID >= 1 {
		var userBlocked int
		if err := db.QueryRow("SELECT `blocked` FROM `user` WHERE `id`=? LIMIT 1", userID).Scan(&userBlocked); err != nil || userBlocked != 0 {
			return false
		}
	}

	var ownerID int
	if err := db.QueryRow("SELECT `owner_id` FROM `group` WHERE `id`=? LIMIT 1", groupID).Scan(&ownerID); err != nil {
		return false
	}

	var roleIDs string
	var memberBlock int
	memberErr := db.QueryRow("SELECT `role_ids`,`block` FROM `member` WHERE `group_id`=? AND `user_id`=? LIMIT 1", groupID, userID).Scan(&roleIDs, &memberBlock)
	isMember := memberErr == nil
	if isMember && memberBlock != 0 {
		return false
	}

	if userID >= 1 && ownerID == userID {
		return true
	}
	if ContainsIntWS(SplitIntsWS(readMinusUsers), userID) {
		return false
	}

	role := CommunityRoleWS(groupID, userID)
	if role == "admin" || role == "moderator" {
		return true
	}
	if ContainsIntWS(SplitIntsWS(readPlusUsers), userID) {
		return true
	}

	readList := SplitIntsWS(readRoles)
	if ContainsIntWS(readList, -1) {
		return true
	}
	if isMember && ContainsIntWS(readList, 0) {
		return true
	}
	if isMember && IntersectWS(SplitIntsWS(roleIDs), readList) {
		return true
	}
	return false
}

// Func_User_IP_Address: ilerletilmis istemci IP basliklari yalnizca baglanti
// yerel/ozel agdan (guvenilir ters proxy) geliyorsa dikkate alinir.
func Func_User_IP_Address(r *http.Request) string {
	if isTrustedProxyRemote(r.RemoteAddr) {
		for _, h := range []string{"CF-Connecting-IP", "X-Forwarded-For", "X-Real-IP"} {
			ips := r.Header.Get(h)
			if ips != "" {
				if parsed := net.ParseIP(strings.TrimSpace(strings.Split(ips, ",")[0])); parsed != nil {
					return parsed.String()
				}
			}
		}
	}
	ip, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return ip
}

func isTrustedProxyRemote(remote string) bool {
	host := remote
	if h, _, err := net.SplitHostPort(remote); err == nil {
		host = h
	}
	ip := net.ParseIP(strings.TrimSpace(host))
	if ip == nil {
		return false
	}
	return ip.IsLoopback() || ip.IsPrivate()
}

func Func_User_New_Negative_Hash_Number(s string) int {
	h := fnv.New32a()
	h.Write([]byte(s))
	return -int(h.Sum32() & 0x7FFFFFFF)
}

func Func_User_ID(r *http.Request, tokenMessage string) int {
	token := ""
	if cookie, err := r.Cookie("TopluyoACCESS"); err == nil && cookie.Value != "" {
		token = cookie.Value
	}
	if token == "" {
		token = strings.Trim(tokenMessage, "\"\n\r ")
	}

	var user_id int
	if token != "" {
		db.QueryRow("SELECT `user_id` FROM `session` WHERE `token` = ? AND `expire` > UNIX_TIMESTAMP()", token).Scan(&user_id)
	}
	if user_id == 0 {
		user_id = Func_User_New_Negative_Hash_Number(Func_User_IP_Address(r))
	}
	return user_id
}

type Struct_User struct {
	ID    int    `db:"id" json:"id"`
	Name  string `db:"name" json:"name"`
	Nick  string `db:"nick" json:"nick"`
	Image string `db:"image" json:"image"`
}

var user_query string = "SELECT id,name,nick,image FROM `user` WHERE id=? AND blocked=0"

func Func_User_Info(id int) *Struct_User {
	var s Struct_User
	db.QueryRow(user_query, id).Scan(
		&s.ID,
		&s.Name,
		&s.Nick,
		&s.Image,
	)
	s.ID = id
	return &s
}
