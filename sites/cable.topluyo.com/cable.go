package main

import (
	"strconv"
	"net"
	"net/http"
	"strings"
	"sync/atomic"
	"time"
	"encoding/binary"
	"github.com/gorilla/websocket"
)

/* ================= CONFIG ================= */

const (
	pingInterval = 25 * time.Second
	pongWait     = 60 * time.Second
	sendBuffer   = 64            // daha küçük buffer, RAM dostu
	maxMsgSize   = 1024 * 16     // 6KB maksimum mesaj boyutu
)

/* ================= CABLE ================= */

type Cable struct {
	Hubs           [256]*Hub
	EndPoint       string
	OnJoin         func(roomCODE string, message string,r *http.Request) (int64, *User)
	OnDisconnect   func(roomID int64, user *User) 
	OnKick         func(roomID int64, source *User, target *User) bool 
}

func (c *Cable) Get(roomID int64) *Hub {
	return c.Hubs[int(roomID)&0xFF] // mask with 0xFF = 255
}


func (c *Cable) UserCountInRoom(roomID int64) int64 {
	return atomic.LoadInt64(&c.Get(roomID).Count)
}

func (c *Cable) UserCountInCable() int64 {
	var total int64
	for _, h := range c.Hubs {
		total += atomic.LoadInt64(&h.Count)
	}
	return total
}

func NewCable(
	mux            *http.ServeMux,
	endPoint       string,
	onJoin         func(roomCODE string, message string,r *http.Request) (int64, *User),
	onDisconnect   func(roomID int64, user *User),
	onKick         func(roomID int64, source *User, target *User) bool,
) *Cable {
	c := &Cable{
		EndPoint:      endPoint,
		OnJoin:        onJoin,
		OnDisconnect:  onDisconnect,
		OnKick:        onKick,
	}
	
	write("[.] NewCable Creating")
	for i := 0; i < 256; i++ {
		c.Hubs[i] = c.NewHub()
		go c.Hubs[i].Run()
	}

	upgrader := websocket.Upgrader{
		EnableCompression: true, 
		ReadBufferSize:  1024 * 20,
		WriteBufferSize: 1024 * 20,
		CheckOrigin:     func(r *http.Request) bool { return true },
	}

	
	write("[.] INIT:", endPoint)
	mux.HandleFunc(endPoint, func(w http.ResponseWriter, r *http.Request) {
		roomCODE := strings.TrimPrefix(r.URL.Path, endPoint)
		roomCODE = strings.TrimPrefix(roomCODE, "/")
		
		//write("[SOCKET]", roomCODE)
		

		conn, err := upgrader.Upgrade(w, r, nil)
		if err != nil {
			return
		}

		

		conn.EnableWriteCompression(true)
		conn.SetCompressionLevel(6)
		conn.SetReadDeadline(time.Now().Add(10 * time.Second))
		_, msg, err := conn.ReadMessage()
		if err != nil {
			conn.Close()
			return
		}
		conn.SetReadDeadline(time.Time{})

		roomID, user := onJoin(roomCODE, string(msg),r)
		if user == nil {
			conn.Close()
			return
		}

		user.conn = conn
		user.roomID = roomID
		user.hub = c.Get(roomID)
		user.send = make(chan []byte, sendBuffer)
		user.done = make(chan struct{})



		user.hub.Register(user)

		go user.WritePump()
		go user.ReadPump()
	})

	return c
}

/* ================= HUB ================= */

type Hub struct {
	rooms        map[int64]map[int64]*User
	register     chan *User
	unregister   chan *User
	kick         chan *KickEvent
	Count        int64
	Cable        *Cable
}

type KickEvent struct{
	sourceUser     *User
	targetUserID   int64
}


func (c *Cable) NewHub() *Hub {
	return &Hub{
		rooms:       make(map[int64]map[int64]*User),
		register:    make(chan *User),
		unregister:  make(chan *User),
		kick:        make(chan *KickEvent),
		Count:       0,
		Cable:       c,
	}
}

/* ===== HUB PUBLIC API ===== */

func (h *Hub) Register(u *User) {
	h.register <- u
}

func (h *Hub) UnRegister(u *User) {
	h.unregister <- u
}

func (h *Hub) Kick(u *User, targetID int64) {
	kickEvent := KickEvent{ sourceUser:      u, targetUserID:    targetID }
	h.kick <- &kickEvent
}



// Broadcast direkt kullanıcı kanallarına gönderiyor, kanal kullanımı yok
func (h *Hub) Broadcast(roomID int64, message []byte) {
	if room, ok := h.rooms[roomID]; ok {
		for _, u := range room {
			u.Send(clone(message))
		}
	}
}

func (h *Hub) Direct(roomID, userID int64, message []byte) {
	if room, ok := h.rooms[roomID]; ok {
		if u, ok := room[userID]; ok {
			u.Send(message)
		}
	}
}

/* ================= USER ================= */

type User struct {
	id           int64								`json:"id"`
	name         string								`json:"name"`
	nick         string								`json:"nick"`
	image        string								`json:"image"`
	permission   byte								  `json:"permission"`
	state        interface{}					
	roomID       int64								`json:"roomID"`
	userID       int64								`json:"userID"`
	conn         *websocket.Conn			
	hub          *Hub								  
	send         chan []byte					
	done         chan struct{}				
}



var (
	op_ping   					= byte(0) 
	op_connected   			= byte(1) 
	op_disconnected   	= byte(2) 
	op_user   					= byte(3) 
	op_room   			    = byte(4) 
	op_broadcast   		  = byte(5) 
	op_direct   				= byte(6) 
	op_info   				  = byte(7) 
	op_kick             = byte(8)
	op_kicked           = byte(9)
	op_message   				= byte(10) 
)


func (u *User) ReadPump() {
	defer func() {
		u.hub.UnRegister(u)
		u.conn.Close()
	}()

	u.conn.SetReadLimit(maxMsgSize)
	u.conn.SetReadDeadline(time.Now().Add(pongWait))
	u.conn.SetPongHandler(func(string) error {
		u.conn.SetReadDeadline(time.Now().Add(pongWait))
		return nil
	})

	for {
		_, msg, err := u.conn.ReadMessage()
		if err != nil {
			return
		}

		op := msg[0]
		switch op {
		case op_direct:
			targetID := int64(binary.BigEndian.Uint64(msg[1:9]))
			msg[0] = op_message
			binary.BigEndian.PutUint64(msg[1:9], uint64(u.id))
			u.hub.Direct(u.roomID, targetID, msg)

		case op_broadcast:
			msg[0] = op_message
			binary.BigEndian.PutUint64(msg[1:9], uint64(u.id))			
			u.hub.Broadcast(u.roomID, msg)

		case op_kick:
		  targetID := int64(binary.BigEndian.Uint64(msg[1:9]))
			u.hub.Kick(u,targetID)
		}
	}
}


func (h *Hub) Run() {
	for {
		select {
		case u := <-h.register:
			room := h.rooms[u.roomID]
			if room == nil {
				room = make(map[int64]*User)
				h.rooms[u.roomID] = room
			}
			room[u.id] = u
			
			h.Direct(u.roomID, u.id, encodeMessage(op_user, u.id, JsonUser(u)) )
			h.Broadcast(u.roomID, encodeMessage(op_connected, u.id, JsonUser(u)) )
			h.Broadcast(u.roomID, encodeMessage(op_room, 0, JsonUsers(room)) )
			atomic.AddInt64(&h.Count, 1)
		case u := <-h.unregister:
			room := h.rooms[u.roomID]
			if room!=nil {
				delete(room, u.id)
				if len(room) == 0 {
					delete(h.rooms, u.roomID)
				}
			}
			h.Broadcast(u.roomID, encodeMessage(op_disconnected, u.id, JsonUser(u)) )
			h.Broadcast(u.roomID, encodeMessage(op_room, 0, JsonUsers(room)) )

			close(u.send)
			atomic.AddInt64(&h.Count, -1)
			go h.Cable.OnDisconnect(u.roomID,u)
		
		case kickEvent := <-h.kick:
			roomID := kickEvent.sourceUser.roomID
			room := h.rooms[roomID]
			if(room!=nil){
				targetUser := room[kickEvent.targetUserID]
				if(targetUser!=nil){
					if( h.Cable.OnKick(roomID,kickEvent.sourceUser,targetUser) ){
						    
						targetUser.conn.SetWriteDeadline(time.Now().Add(2 * time.Second))
						_ = targetUser.conn.WriteMessage(websocket.BinaryMessage, encodeMessage(op_kicked,kickEvent.targetUserID,JsonUser(targetUser)))

						targetUser.conn.Close()

						h.Broadcast(targetUser.roomID,encodeMessage(op_kicked, kickEvent.targetUserID, JsonUser(targetUser) ))
					}
				}
			}
		}
	}
}


func (u *User) WritePump() {
	ticker := time.NewTicker(pingInterval)
	defer func() {
		close(u.done) 
		ticker.Stop()
		u.conn.Close()
	}()


	for {
		select {
		case msg, ok := <-u.send:
			if !ok {
				return
			}
			u.conn.WriteMessage(websocket.BinaryMessage, msg)

		case <-ticker.C:
			u.conn.WriteMessage(websocket.PingMessage, nil)

		case <-u.done:
			return
		}
	}

}

// Send artık doluysa mesaj atlıyor, RAM şişmez
func (u *User) Send(msg []byte) {
	select {
	case u.send <- msg:
	default:
		// Kanal dolu, mesaj atlanıyor
	}
}

/* ================= JSON ================= */

func JsonUser(u *User) string {
	if u == nil {
		return "{}"
	}

	var sb strings.Builder
	sb.WriteString("{")
	sb.WriteString(`"id":"` + strconv.FormatInt(u.id, 10) + "\",")
	sb.WriteString(`"userID":"` + strconv.FormatInt(u.userID, 10) + "\",")
	sb.WriteString(`"name":"` + u.name + `",`)
	sb.WriteString(`"nick":"` + u.nick + `",`)
	sb.WriteString(`"image":"` + u.image + `"`)
	sb.WriteString("}")
	return sb.String()
}

func JsonUsers(l map[int64]*User) string {
	if len(l) == 0 {
		return "[]"
	}

	var sb strings.Builder
	sb.WriteString("[")
	first := true
	for _, u := range l {
		if !first {
			sb.WriteString(",")
		}
		first = false
		sb.WriteString(JsonUser(u))
	}
	sb.WriteString("]")
	return sb.String()
}


func encodeMessage(msgType byte, target int64, message string) []byte {
	jsonBytes := []byte(message)
	msg := make([]byte, 1+8+len(jsonBytes)) // 1 byte type + 8 byte target + json
	msg[0] = msgType                         // mesaj tipi
	binary.BigEndian.PutUint64(msg[1:9], uint64(target)) // int64 -> BigEndian
	copy(msg[9:], jsonBytes)                 // JSON string byte olarak ekle
	return msg
}

func clone(b []byte) []byte {
	c := make([]byte, len(b))
	copy(c, b)
	return c
}


func GetIPString(r *http.Request) string{
	if v := r.Header.Get("X-Connecting-IP"); v != "" {
		return v
	}
	return ""
}


func GetIPInt64(ipString string) int64 {
	var v uint64
	ip := net.ParseIP(ipString)

	if ip4 := ip.To4(); ip4 != nil {
		// IPv4 -> üst 32 bit dolu, alt 32 bit sıfır
		v = uint64(ip4[0])<<56 |
			uint64(ip4[1])<<48 |
			uint64(ip4[2])<<40 |
			uint64(ip4[3])<<32
	} else {
		// IPv6 -> high 64 bit
		ip16 := ip.To16()
		if ip16 == nil {
			return -1 // geçersiz IP için negatif sabit
		}

		v = uint64(ip16[0])<<56 |
			uint64(ip16[1])<<48 |
			uint64(ip16[2])<<40 |
			uint64(ip16[3])<<32 |
			uint64(ip16[4])<<24 |
			uint64(ip16[5])<<16 |
			uint64(ip16[6])<<8 |
			uint64(ip16[7])
	}

	// İşaret bitini zorla 1 yap (her zaman negatif olsun)
	v |= 1 << 63

	return int64(v)
}