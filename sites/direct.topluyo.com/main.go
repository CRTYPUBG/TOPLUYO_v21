package main

import (
	"crypto/subtle"
	"database/sql"
	"fmt"
	"hash/fnv"
	"log"
	"net"
	"net/http"
	"strings"
	"strconv"
	"sync"
	"sync/atomic"
	"time"
	"os"
	"encoding/json"
	"net/url"
	_ "github.com/go-sql-driver/mysql"
	"github.com/gorilla/websocket"
	"github.com/hashicorp/go-memdb"
)

// Connection — go-memdb'de saklanan bağlantı kaydı
type Connection struct {
	ID           string          // ws pointer adresi ("%p")
	WS           *websocket.Conn
	WriteMu      sync.Mutex      // ws yazma kilidi (concurrent write koruması)
	UserID       int
	GroupID      int
	ChannelID    int
	ChannelGroup string          // "channelID,groupID" compound index
}

// safeWrite — concurrent write panic'i önlemek için mutex ile yazma
func (c *Connection) safeWrite(messageType int, data []byte) error {
	c.WriteMu.Lock()
	defer c.WriteMu.Unlock()
	return c.WS.WriteMessage(messageType, data)
}

var (
	upgrader = websocket.Upgrader{
		CheckOrigin: func(r *http.Request) bool { return true },
	}
	mdb           *memdb.MemDB
	db            *sql.DB
	testMode      bool
	testUserSeq   atomic.Int64
)

// go-memdb schema tanımı
func createSchema() *memdb.DBSchema {
	return &memdb.DBSchema{
		Tables: map[string]*memdb.TableSchema{
			"connections": {
				Name: "connections",
				Indexes: map[string]*memdb.IndexSchema{
					// Primary index — ws pointer adresi
					"id": {
						Name:    "id",
						Unique:  true,
						Indexer: &memdb.StringFieldIndex{Field: "ID"},
					},
					// UserID index
					"user_id": {
						Name:         "user_id",
						Unique:       false,
						AllowMissing: true,
						Indexer:      &memdb.IntFieldIndex{Field: "UserID"},
					},
					// ChannelID index
					"channel_id": {
						Name:         "channel_id",
						Unique:       false,
						AllowMissing: true,
						Indexer:      &memdb.IntFieldIndex{Field: "ChannelID"},
					},
					// GroupID index
					"group_id": {
						Name:         "group_id",
						Unique:       false,
						AllowMissing: true,
						Indexer:      &memdb.IntFieldIndex{Field: "GroupID"},
					},
					// Compound index: channel_id + group_id
					"channel_group": {
						Name:         "channel_group",
						Unique:       false,
						AllowMissing: true,
						Indexer:      &memdb.StringFieldIndex{Field: "ChannelGroup"},
					},
				},
			},
		},
	}
}

// ── Connection CRUD ──────────────────────────────────────────────

func connID(ws *websocket.Conn) string {
	return fmt.Sprintf("%p", ws)
}

func setConn(ws *websocket.Conn, userID, groupID, channelID int) {
	txn := mdb.Txn(true)
	c := &Connection{
		ID:           connID(ws),
		WS:           ws,
		UserID:       userID,
		GroupID:       groupID,
		ChannelID:    channelID,
		ChannelGroup: fmt.Sprintf("%d,%d", channelID, groupID),
	}
	txn.Insert("connections", c)
	txn.Commit()
}

func delConn(ws *websocket.Conn) {
	txn := mdb.Txn(true)
	raw, err := txn.First("connections", "id", connID(ws))
	if err == nil && raw != nil {
		txn.Delete("connections", raw)
	}
	txn.Commit()
}

func getConn(ws *websocket.Conn) (*Connection, bool) {
	txn := mdb.Txn(false)
	defer txn.Abort()
	raw, err := txn.First("connections", "id", connID(ws))
	if err != nil || raw == nil {
		return nil, false
	}
	return raw.(*Connection), true
}

// broadcast — hedefli mesaj gönderimi
// group_id, channel_id, user_id = 0 ise o filtreyi atla (herkese gönder)
func broadcast(group_id int, channel_id int, user_id int, msg string) {
	txn := mdb.Txn(false)
	defer txn.Abort()

	var it memdb.ResultIterator
	var err error

	// En verimli index'i seç
	if channel_id != 0 && group_id != 0 {
		// Compound index kullan
		key := fmt.Sprintf("%d,%d", channel_id, group_id)
		it, err = txn.Get("connections", "channel_group", key)
	} else if group_id != 0 {
		it, err = txn.Get("connections", "group_id", group_id)
	} else if channel_id != 0 {
		it, err = txn.Get("connections", "channel_id", channel_id)
	} else if user_id != 0 {
		it, err = txn.Get("connections", "user_id", user_id)
	} else {
		// Tüm bağlantılar
		it, err = txn.Get("connections", "id")
	}

	if err != nil {
		log.Println("broadcast query error:", err)
		return
	}

	msgBytes := []byte(msg)
	for obj := it.Next(); obj != nil; obj = it.Next() {
		c := obj.(*Connection)
		// İndex ile daraltılamayan filtreleri burada uygula
		if user_id != 0 && c.UserID != user_id {
			continue
		}
		if group_id != 0 && c.GroupID != group_id {
			continue
		}
		if channel_id != 0 && c.ChannelID != channel_id {
			continue
		}
		c.safeWrite(websocket.TextMessage, msgBytes)
	}
}

// ── Helpers ──────────────────────────────────────────────────────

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

// ── Main ─────────────────────────────────────────────────────────

func main() {
	// go-memdb oluştur
	schema := createSchema()
	var err error
	mdb, err = memdb.NewMemDB(schema)
	if err != nil {
		log.Fatal("memdb init error:", err)
	}

	// Test modu kontrolü
	testMode = argument("env") == "test"
	if testMode {
		log.Println("⚠ TEST MODE — auth bypass aktif")
	}
  
  
  mainDSN := mysqlDSNFromEnv("")
  if mainDSN == "" {
      log.Fatal("MYSQL_DSN ortam degiskeni tanimli degil (bkz. .env.local); servis baslatilamiyor")
  }
  db, err = sql.Open("mysql", mainDSN)

  db.SetMaxOpenConns(50)
  db.SetMaxIdleConns(50)
  db.SetConnMaxLifetime(5 * time.Minute)

  if err != nil {
      log.Fatal(err)
  }
  defer db.Close()


	http.HandleFunc("/!direct-signal", directSignalHandler(broadcast))
	http.HandleFunc("/!direct", onlineHandler)
	port := argument("port")
	log.Println("Server started at :" + port)
	log.Fatal((&http.Server{Addr: ":" + port, ReadHeaderTimeout: 10 * time.Second, IdleTimeout: 120 * time.Second, MaxHeaderBytes: 1 << 20}).ListenAndServe())
}

// directSignalHandler: apis -> direct sinyal yayin ucu. Yalnizca apis
// surecinin bildigi paylasimli anahtarla yayin yapilir; anahtar yoksa ucu
// fail-closed kapanir (server.ps1 anahtari uretir).
func directSignalHandler(signal func(groupID, channelID, userID int, message string)) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		secret := strings.TrimSpace(os.Getenv("DIRECT_SIGNAL_SECRET"))
		if secret == "" || subtle.ConstantTimeCompare([]byte(r.Header.Get("X-Signal-Secret")), []byte(secret)) != 1 {
			http.Error(w, "unauthorized", http.StatusUnauthorized)
			return
		}
		query := r.URL.Query()
		part := query.Get("part")
		parts := strings.Split(part, ",")
		if len(parts) < 3 {
			http.Error(w, "bad part", http.StatusBadRequest)
			return
		}
		group_id := ToInt(parts[0])
		channel_id := ToInt(parts[1])
		user_id := ToInt(parts[2])
		message := query.Get("message")
		signal(group_id, channel_id, user_id, message)
	}
}

// ── WebSocket Handler ────────────────────────────────────────────

func onlineHandler(w http.ResponseWriter, r *http.Request) {
	ws, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Println("Upgrade error:", err)
		return
	}
	defer ws.Close()
	defer delConn(ws)

	// Read deadlines ve pong handler
	ws.SetReadLimit(512)
	ws.SetReadDeadline(time.Now().Add(60 * time.Second))
	ws.SetPongHandler(func(string) error {
		ws.SetReadDeadline(time.Now().Add(60 * time.Second))
		return nil
	})

	// Ping ticker — bağlantıyı canlı tut
	go func() {
		ticker := time.NewTicker(30 * time.Second)
		defer ticker.Stop()
		for range ticker.C {
			conn, ok := getConn(ws)
			if !ok {
				return
			}
			if err := conn.safeWrite(websocket.PingMessage, nil); err != nil {
				return
			}
		}
	}()

	// İlk mesaj: auth token
	_, message, err := ws.ReadMessage()
	if err != nil {
		return
	}
	userID := Func_User_ID(r, string(message))

	setConn(ws, userID, 0, 0)

	for {
		_, message, err := ws.ReadMessage()
		if err != nil {
			break
		}
		request := string(message)
		parts := strings.Split(request, ",")
		if(len(parts)>1){
			gid := ToInt(parts[0])
			cid := ToInt(parts[1])
			if cid != 0 {
				// Kanal aboneligi yalnizca yetkili kullaniciya acilir;
				// kanal kimligini bilmek yetki saglamaz.
				if CanSubscribeChannel(userID, gid, cid) {
					setConn(ws, userID, gid, cid)
				} else {
					log.Println("WS kanal aboneligi reddedildi user:", userID, "group:", gid, "channel:", cid)
				}
			} else if gid != 0 {
				if CanViewGroupWS(userID, gid) {
					setConn(ws, userID, gid, 0)
				}
			} else {
				setConn(ws, userID, 0, 0)
			}
		}
	}
}

// ── Topluluk kanal aboneligi yetkilendirmesi ─────────────────────
// Kurallar apis servisindeki Func_Permission_Channel ile aynidir:
// sahip tum kanallari, topluluk yoneticisi/moderatoru tum kanallari,
// diger uyeler read_role_ids/read_plus kurallarini kullanir.
// Acik yasak (read_minus) listesi sabit rol yetkisini de engeller.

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

// ── User Identification ──────────────────────────────────────────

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
	if testMode {
		return int(testUserSeq.Add(1))
	}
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
	return &s
}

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