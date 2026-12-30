package main

import (
	//"encoding/json"
	"bufio"
	"database/sql"
	"encoding/json"
	"fmt"
	"log"
	"net"
	"net/http"
	"net/url"
	"os"
	"runtime"
	"strconv"
	"strings"
	"sync"
	"sync/atomic"
	"time"
	"unicode"
)

type UserState struct {
	Permission int
}

func (u *User) SetState(state UserState) {
	u.state = state
}
func (u User) GetState() UserState {
	return u.state.(UserState)
}

var kick sync.Map

// ==================================================================================
var nextUserID int64
var PUBLIC_CABLE *Cable

func PUBLIC_ON_JOIN(roomCODE string, message string, r *http.Request) (int64, *User) {

	// Create a roomID
	roomID := Hash(roomCODE, 1071)
	// Create a userID
	id := atomic.AddInt64(&nextUserID, 1)
	userID := GetIPInt64(GetIPString(r))

	if _, ok := kick.Load(ToString(roomID) + "@" + ToString(userID)); ok {
		return 0, nil
	}

	var permission byte = 0
	if PUBLIC_CABLE.UserCountInRoom(roomID) == 0 {
		permission = 7
	}

	message = strings.TrimPrefix(message, "\"")
	message = strings.TrimSuffix(message, "\"")
	parts := strings.Split(message, ";;")

	name := ""
	nick := ""
	image := ""
	if len(parts) == 2 {
		name = parts[0]
		nick = parts[0]
		image = parts[1]
	}

	user := &User{
		id:         id,
		name:       name,
		nick:       nick,
		image:      image,
		userID:     userID,
		permission: permission,
		state:      "online",
	}

	state := UserState{Permission: int(permission)}
	user.SetState(state)

	go client.Request("public/cable/connect,sID=" + ToString(user.id) + ",rID=" + ToString(int64(roomID)) + ",uID=" + ToString(int64(userID)) + ",ip=" + TOPLUYO_User_IP_Address(r))
	return roomID, user
}

func PUBLIC_ON_DISCONNECT(roomID int64, user *User) {
	write("Cable.UserCountInRoom(", roomID, ") =", PUBLIC_CABLE.UserCountInRoom(roomID))
	write("Cable.UserCountInCable() =", PUBLIC_CABLE.UserCountInCable())
	go client.Request("public/cable/disconnect,sID=" + ToString(user.id) + ",rID=" + ToString(int64(roomID)) + ",uID=" + ToString(int64(user.userID)))
	go func() {
		time.Sleep(1 * time.Second)
		write("Cable.UserCountInRoom(", roomID, ") =", PUBLIC_CABLE.UserCountInRoom(roomID))
		write("Cable.UserCountInCable() =", PUBLIC_CABLE.UserCountInCable())
	}()
}

func PUBLIC_ON_KICK(roomID int64, source *User, target *User) bool {
	write(source.GetState().Permission)
	if source.GetState().Permission == 1 {
		go client.Request("public/cable/kick,sID=" + ToString(target.id) + ",rID=" + ToString(int64(roomID)) + ",mID=" + ToString(int64(source.userID)) + ",kID=" + ToString(int64(target.userID)))
		kick.Store(ToString(roomID)+"@"+ToString(target.userID), "1")
		return true
	}
	return false
}

//------------------------------------------------------------------------

//=========== PRIVATE CABLE ==============================================

var PRIVATE_NEXT_UserID int64
var PRIVATE_CABLE *Cable

func PRIVATE_ON_JOIN(roomCODE string, message string, r *http.Request) (int64, *User) {

	message = strings.TrimPrefix(message, "\"")
	message = strings.TrimSuffix(message, "\"")

	parts := strings.Split(message, ";;")
	if len(parts) < 4 {
		return 0, nil
	}

	roomID := ToNumber(parts[0])
	token := ""
	name := parts[2]
	nick := parts[2]
	image := parts[3]

	if cookie, err := r.Cookie("TopluyoACCESS"); err == nil {
		token = cookie.Value
	}
	if token == "" && len(parts) >= 2 {
		token = parts[1]
	}

	userID := TOPLUYO_User_ID(db, r, token)
	if userID > 0 {
		topluyo_user := TOPLUYO_User_Get(db, userID)
		name = topluyo_user.Name
		nick = topluyo_user.Nick
		image = topluyo_user.Image
	}
	permission := TOPLUYO_User_Permission_IN_Channel(db, userID, roomID)

	if permission == 0 {
		return 0, nil
	}

	id := atomic.AddInt64(&PRIVATE_NEXT_UserID, 1)

	user := &User{
		id:         id,
		name:       name,
		nick:       nick,
		image:      image,
		userID:     int64(userID),
		permission: byte(permission),
		state:      "online",
	}

	go client.Request("private/cable/connect,sID=" + ToString(user.id) + ",rID=" + ToString(int64(roomID)) + ",uID=" + ToString(int64(userID)) + ",ip=" + TOPLUYO_User_IP_Address(r))
	return int64(roomID), user
}

func PRIVATE_ON_DISCONNECT(roomID int64, user *User) {
	write("Cable.UserCountInRoom(", roomID, ") =", PRIVATE_CABLE.UserCountInRoom(roomID))
	write("Cable.UserCountInCable() =", PRIVATE_CABLE.UserCountInCable())

	go client.Request("private/cable/disconnect,sID=" + ToString(user.id) + ",rID=" + ToString(int64(roomID)) + ",uID=" + ToString(int64(user.userID)))

	go func() {
		time.Sleep(1 * time.Second)
		write("Cable.UserCountInRoom(", roomID, ") =", PRIVATE_CABLE.UserCountInRoom(roomID))
		write("Cable.UserCountInCable() =", PRIVATE_CABLE.UserCountInCable())
	}()
}

func PRIVATE_ON_KICK(roomID int64, source *User, target *User) bool {
	write(roomID, source, target)
	if source.permission&4 != 0 {
		go client.Request("private/cable/kick,sID=" + ToString(target.id) + ",rID=" + ToString(int64(roomID)) + ",mID=" + ToString(int64(source.userID)) + ",kID=" + ToString(int64(target.userID)))
		return true
	}
	return false
}

//-----------------------------------------------------------------------------------

var client *UnixSocketClient

var db *sql.DB

func main() {
	table("CABLE")
	PORT := argument("port")
	BASE := argument("base")
	write("port", PORT)
	write("base", BASE)

	var err error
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

	client = UnixSocketClientInit("/app/.socket/cable.topluyo.com.client_log.sock")
	//var response string = client.Request("UserCount")

	mux := http.NewServeMux()
	PUBLIC_CABLE = NewCable(mux, BASE+"/!public/", PUBLIC_ON_JOIN, PUBLIC_ON_DISCONNECT, PUBLIC_ON_KICK)
	PRIVATE_CABLE = NewCable(mux, BASE+"/!private/", PRIVATE_ON_JOIN, PRIVATE_ON_DISCONNECT, PRIVATE_ON_KICK)

	// Statik dosyalar: yol birlestirme yerine FileServer kullan (path traversal korumasi dahil).
	mux.Handle("/", http.FileServer(http.Dir("test")))

	// --- REQUEST LOGGING MIDDLEWARE ---
	// Gelen tüm HTTP isteklerini yakalayıp loglayan sarmalayıcı (wrapper)
	loggedMux := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// İstediğiniz log formatı
		//write("[REQUEST] " + r.Method + " " + r.URL.Path)
		mux.ServeHTTP(w, r)
	})
	// ----------------------------------

	server := &http.Server{
		Addr:         ":" + PORT,
		Handler:      loggedMux, // Handler olarak log mekanizmalı mux'u veriyoruz
		ReadTimeout:       15 * time.Second,
		WriteTimeout:      15 * time.Second,
		ReadHeaderTimeout: 10 * time.Second,
		IdleTimeout:       120 * time.Second,
		MaxHeaderBytes:    1 << 20,
	}

	write("Server listening on http://localhost:" + PORT)

	go UnixSocketServer("/app/.socket/cable.topluyo.com.server_log.sock", func(request string) string {
		// Socket isteklerini loglamak isterseniz buraya da ekleyebilirsiniz:
		if request == "UserCount" {
			return ToString(PUBLIC_CABLE.UserCountInCable() + PRIVATE_CABLE.UserCountInCable())
		}
		return "NOT FOUND ACTION"
	})

	server.ListenAndServe()
	select {}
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

func argument(key string, defaults ...string) string {
	response := ""
	for _, arg := range os.Args {
		if strings.HasPrefix(arg, key+"=") {
			response = strings.SplitN(arg, "=", 2)[1]
			response = strings.Trim(response, "\"")
			return response
		}
	}
	if len(defaults) > 0 {
		return defaults[0]
	}
	return ""
}
func write(values ...interface{}) {
	originalFlags := log.Flags()
	log.SetFlags(0)
	log.Println(values...)
	log.SetFlags(originalFlags)
}
func center(text string) string {
	const width = 48
	if len(text) >= width {
		return text // return as-is if longer than width
	}
	padding := (width - len(text)) / 2
	return strings.Repeat(" ", padding) + text + strings.Repeat(" ", width-len(text)-padding)
}
func table(name string) {
	// █
	write("╔════════════════════════════════════════════════╗") // 50 Char
	write("║" + center(name) + "║")
	write("╚════════════════════════════════════════════════╝") // 50 Char
}
func row(name string) {
	// █
	write("┌────────────────────────────────────────────────┐") // 50 Char
	write("│" + center(name) + "│")
	write("└────────────────────────────────────────────────┘") // 50 Char
}

func ToNumber(number string) int {
	numStr := ""
	for _, r := range number {
		if unicode.IsDigit(r) {
			numStr += string(r)
		} else {
			break
		}
	}
	if numStr == "" {
		return 0
	}
	num, err := strconv.Atoi(numStr)
	if err != nil {
		return 0
	}
	return num
}

func ToString(number int64) string {
	return strconv.FormatInt(number, 10)
}

func ToJson(v any) string {
	data, err := json.Marshal(v)
	if err != nil {
		return "{}" // or you could return "{}" or log the error
	}
	return string(data)
}

func Hash(text string, random int64) int64 {
	const (
		offset int64 = 1469598103934665603
		prime  int64 = 1099511628211
	)

	h := offset ^ random

	for i := 0; i < len(text); i++ {
		h ^= int64(text[i])
		h *= prime
	}

	return h
}

func printMemUsage() {
	var m runtime.MemStats
	runtime.ReadMemStats(&m)

	fmt.Printf("Alloc = %.2f MB\n", float64(m.Alloc)/1024/1024)
	fmt.Printf("TotalAlloc = %.2f MB\n", float64(m.TotalAlloc)/1024/1024)
	fmt.Printf("Sys = %.2f MB\n", float64(m.Sys)/1024/1024)
	fmt.Printf("NumGC = %d\n", m.NumGC)
}

/*
UnixSocketServer: Basic UnixSocket Server

for test:
___________________________
printf 'HELLO\0' | socat - UNIX-CONNECT:/tmp/socket.sock

Usage:
___________________________

	go UnixSocketServer("/web/sockets/"+PORT+"-LOG.sock", func(request string) string {
		if(request=="UserCount"){
			return ToString( "1" )
		}
		return "NOT FOUND ACTION"
	})
*/
func UnixSocketServer(socketPath string, callback func(string) string) {

	write("Initing", socketPath)
	if _, err := os.Stat(socketPath); err == nil {
		os.Remove(socketPath)
	}

	listener, err := net.Listen("unix", socketPath)
	if err != nil {
		write("UnixSocketServer:: Listen error:", err)
		return
	}
	defer listener.Close()

	for {
		conn, err := listener.Accept()
		if err != nil {
			write("UnixSocketServer:: Accept error:", err)
			continue
		}

		go func(conn net.Conn) {
			defer conn.Close()
			reader := bufio.NewReader(conn)
			for {
				message, err := reader.ReadString('\x00')
				if err != nil {
					return
				}
				message = strings.TrimSuffix(message, "\x00")

				response := callback(message)
				_, err = conn.Write([]byte(response))
				if err != nil {
					fmt.Println("UnixSocketServer:: Yazma hatası:", err)
					return
				}
			}
		}(conn)
	}
}

//-----------------------------------------------------------------
