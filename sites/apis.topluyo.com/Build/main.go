package main

import (
	"bytes"
	"crypto/aes"
	"crypto/cipher"
	"crypto/md5"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"fmt"
	"math/rand"
	"regexp"

	"context"
	"crypto/ecdsa"
	"crypto/elliptic"
	crand "crypto/rand"
	"crypto/subtle"
	"database/sql"
	"encoding/json"
	"hash/fnv"
	"io"
	"log"
	"mime/multipart"
	"net"
	"net/http"
	"net/mail"
	"net/url"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"time"
	"unicode"
	"unicode/utf8"

	"github.com/SherClockHolmes/webpush-go"
	_ "github.com/go-sql-driver/mysql"
	"github.com/microcosm-cc/bluemonday"
	"github.com/pquerna/otp/totp"
	"golang.org/x/crypto/bcrypt"
	"golang.org/x/text/unicode/norm"
)

var db *sql.DB
var dblog *sql.DB
var dbPark *sql.DB

// joinReads: Asama 4 okuma gecisi anahtari. JOIN_READS=1 ise secili okuma
// yollari join tablolarindan yapilir; varsayilan kapali (CSV yolu birebir korunur).
var joinReads = strings.TrimSpace(os.Getenv("JOIN_READS")) == "1"

var htmlReplacer = strings.NewReplacer(
	"&", "&amp;",
	"<", "&lt;",
	">", "&gt;",
	`"`, "&quot;",
	"'", "&#39;",
)

func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {

		origin := r.Header.Get("Origin")
		originAllowed := false
		if origin != "" {
			// Yalnızca aynı köken (aynı host) için kimlik bilgili CORS'a izin ver.
			if parsed, err := url.Parse(origin); err == nil && parsed.Host != "" &&
				strings.EqualFold(parsed.Host, r.Host) {
				originAllowed = true
			}
		}
		if originAllowed {
			w.Header().Set("Access-Control-Allow-Origin", origin)
			w.Header().Set("Access-Control-Allow-Credentials", "true")
		}

		w.Header().Set("Vary", "Origin")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With")
		w.Header().Set("Access-Control-Expose-Headers", "Content-Length, Content-Type")
		w.Header().Set("Access-Control-Max-Age", "86400")

		// Preflight isteği burada bitir
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}

		next.ServeHTTP(w, r)
	})
}

func main() {
	var err error

	//db, err = sql.Open("mysql", "master:master@tcp(127.0.0.1:3306)/db_crty")
	db, err = sql.Open(
		"mysql",
		"master:master@tcp(127.0.0.1:3306)/db_crty?parseTime=true",
	)

	db.SetMaxOpenConns(50)
	db.SetMaxIdleConns(50)
	db.SetConnMaxLifetime(5 * time.Minute)

	dblog, _ = sql.Open(
		"mysql",
		"master:master@tcp(127.0.0.1:3306)/log_crty?parseTime=true",
	)
	dblog.SetMaxOpenConns(50)
	dblog.SetMaxIdleConns(50)
	dblog.SetConnMaxLifetime(5 * time.Minute)

	dbPark, _ = sql.Open(
		"mysql",
		"master:master@tcp(127.0.0.1:3306)/park_crty?parseTime=true",
	)
	dbPark.SetMaxOpenConns(50)
	dbPark.SetMaxIdleConns(50)
	dbPark.SetConnMaxLifetime(5 * time.Minute)

	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()

	// CLI: ilk admini guvenli sekilde ata (HTTP uzerinden cagrilamaz).
	if len(os.Args) > 1 && os.Args[1] == "--bootstrap-admin" {
		RunBootstrapAdmin(os.Args[2:])
		return
	}

	// Eski MD5 parola ozetlerini bcrypt ile sar (arka planda)
	go Wrap_Legacy_Passwords()

	// Eski @mod yetkisini rol tablosuna aktar (idempotent)
	go Migrate_Legacy_Moderator()

	// Topluluk rol tablolarini kur (idempotent)
	go Ensure_Community_Tables()

	Init_Svg_Policy()

	mux := http.NewServeMux()

	mux.HandleFunc("/!upload", Upload)

	mux.HandleFunc("/!api", func(w http.ResponseWriter, r *http.Request) {
		r.Header.Del("Cookie")
		w.Header().Del("Set-Cookie")
		http.ServeFile(w, r, "./api.html")
	})
	mux.HandleFunc("/!api/", func(w http.ResponseWriter, r *http.Request) {
		r.Header.Del("Cookie")
		w.Header().Del("Set-Cookie")
		http.ServeFile(w, r, "./api.html")
	})

	mux.HandleFunc("/!api/abuse/market", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Abuse_Market(r, request))
	})
	mux.HandleFunc("/!api/abuse/post", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Abuse_Post(r, request))
	})
	mux.HandleFunc("/!api/abuse/get", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		if !checkCSRF(r, "/!api/abuse/get") {
			AnswerResponse(w, Error(nil, "csrf token invalid"))
			return
		}
		AnswerModerationResponse(w, Route_Abuse_Get(r, request))
	})
	mux.HandleFunc("/!api/abuse/message", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Abuse_Message(r, request))
	})
	mux.HandleFunc("/!api/abuse/list", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		if !checkCSRF(r, "/!api/abuse/list") {
			AnswerResponse(w, Error(nil, "csrf token invalid"))
			return
		}
		AnswerModerationResponse(w, Route_Abuse_List(r, request))
	})
	mux.HandleFunc("/!api/moderation/abuse/list", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Moderation_Abuse_List(r, request))
	})
	mux.HandleFunc("/!api/abuse/set", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		if !checkCSRF(r, "/!api/abuse/set") {
			AnswerResponse(w, Error(nil, "csrf token invalid"))
			return
		}
		AnswerModerationResponse(w, Route_Abuse_Set(r, request))
	})
	mux.HandleFunc("/!api/moderation/abuse/set", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Moderation_Abuse_Set(r, request))
	})
	mux.HandleFunc("/!api/admin/summary", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Admin_Summary(r, request))
	})
	mux.HandleFunc("/!api/admin/users/list", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Admin_Users_List(r, request))
	})
	mux.HandleFunc("/!api/admin/roles/list", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Admin_Roles_List(r, request))
	})
	mux.HandleFunc("/!api/admin/roles/assign", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Admin_Roles_Assign(r, request))
	})
	mux.HandleFunc("/!api/admin/roles/revoke", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Admin_Roles_Revoke(r, request))
	})
	mux.HandleFunc("/!api/admin/roles/audit", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Admin_Roles_Audit(r, request))
	})
	mux.HandleFunc("/!api/admin/turbo/load", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Admin_Turbo_Load(r, request))
	})
	mux.HandleFunc("/!api/community/members/list", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Community_Members_List(r, request))
	})
	mux.HandleFunc("/!api/community/members/restrict", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Community_Members_Restrict(r, request))
	})
	mux.HandleFunc("/!api/community/roles/list", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Community_Roles_List(r, request))
	})
	mux.HandleFunc("/!api/community/roles/assign", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Community_Roles_Assign(r, request))
	})
	mux.HandleFunc("/!api/community/roles/revoke", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Community_Roles_Revoke(r, request))
	})
	mux.HandleFunc("/!api/community/ownership/transfer", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Community_Ownership_Transfer(r, request))
	})
	mux.HandleFunc("/!api/community/audit/list", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Community_Audit_List(r, request))
	})
	mux.HandleFunc("/!api/community/channel/permission", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Community_Channel_Permission(r, request))
	})
	mux.HandleFunc("/!api/community/moderation/abuse/list", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Community_Moderation_Abuse_List(r, request))
	})
	mux.HandleFunc("/!api/badge/add", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Badge_Add(r, request))
	})
	mux.HandleFunc("/!api/badge/all", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Badge_All(r, request))
	})
	mux.HandleFunc("/!api/badge/give", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Badge_Give(r, request))
	})
	mux.HandleFunc("/!api/badge/list", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Badge_List(r, request))
	})
	mux.HandleFunc("/!api/channel/add", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Channel_Add(r, request))
	})
	mux.HandleFunc("/!api/channel/del", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Channel_Del(r, request))
	})
	mux.HandleFunc("/!api/channel/detail", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Channel_Detail(r, request))
	})
	mux.HandleFunc("/!api/channel/get", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Channel_Get(r, request))
	})
	mux.HandleFunc("/!api/channel/list", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Channel_List(r, request))
	})
	mux.HandleFunc("/!api/channel/options/set", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Channel_Options_Set(r, request))
	})
	mux.HandleFunc("/!api/channel/set", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Channel_Set(r, request))
	})
	mux.HandleFunc("/!api/channel/show", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Channel_Show(r, request))
	})
	mux.HandleFunc("/!api/channel/show/info", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Channel_Show_Info(r, request))
	})
	mux.HandleFunc("/!api/channel/sort", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Channel_Sort(r, request))
	})
	mux.HandleFunc("/!api/crew/add", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Crew_Add(r, request))
	})
	mux.HandleFunc("/!api/crew/del", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Crew_Del(r, request))
	})
	mux.HandleFunc("/!api/crew/get", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Crew_Get(r, request))
	})
	mux.HandleFunc("/!api/crew/join", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Crew_Join(r, request))
	})
	mux.HandleFunc("/!api/crew/leave", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Crew_Leave(r, request))
	})
	mux.HandleFunc("/!api/crew/list", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Crew_List(r, request))
	})
	mux.HandleFunc("/!api/crew/set", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Crew_Set(r, request))
	})
	mux.HandleFunc("/!api/crew/sort", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Crew_Sort(r, request))
	})
	mux.HandleFunc("/!api/favorite/list", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Favorite_List(r, request))
	})
	mux.HandleFunc("/!api/favorite/toggle", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Favorite_Toggle(r, request))
	})
	mux.HandleFunc("/!api/friend/add", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Friend_Add(r, request))
	})
	mux.HandleFunc("/!api/friend/del", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Friend_Del(r, request))
	})
	mux.HandleFunc("/!api/friend/status", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Friend_Status(r, request))
	})
	mux.HandleFunc("/!api/group/add", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Group_Add(r, request))
	})
	mux.HandleFunc("/!api/group/del", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Group_Del(r, request))
	})
	mux.HandleFunc("/!api/group/founder", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Group_Founder(r, request))
	})
	mux.HandleFunc("/!api/group/get", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Group_Get(r, request))
	})
	mux.HandleFunc("/!api/group/join", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Group_Join(r, request))
	})
	mux.HandleFunc("/!api/group/joinlist", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Group_JoinList(r, request))
	})
	mux.HandleFunc("/!api/group/leave", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Group_Leave(r, request))
	})
	mux.HandleFunc("/!api/group/list", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Group_List(r, request))
	})
	mux.HandleFunc("/!api/group/online", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Group_Online(r, request))
	})
	mux.HandleFunc("/!api/group/partner/apply", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Group_Partner_Apply(r, request))
	})
	mux.HandleFunc("/!api/group/popular", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Group_Popular(r, request))
	})
	mux.HandleFunc("/!api/group/set", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Group_Set(r, request))
	})
	mux.HandleFunc("/!api/group/set/home", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Group_Set_Home(r, request))
	})
	mux.HandleFunc("/!api/group/set/permissions", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Group_Set_Permissions(r, request))
	})
	mux.HandleFunc("/!api/group/set/profile", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Group_Set_Profile(r, request))
	})
	mux.HandleFunc("/!api/group/set/socials", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Group_Set_Socials(r, request))
	})
	mux.HandleFunc("/!api/group/sort", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Group_Sort(r, request))
	})
	mux.HandleFunc("/!api/market/api/get", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Market_API_Get(r, request))
	})
	mux.HandleFunc("/!api/market/api/reset", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Market_API_Reset(r, request))
	})
	mux.HandleFunc("/!api/market/add", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Market_Add(r, request))
	})
	mux.HandleFunc("/!api/market/app/install", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Market_App_Install(r, request))
	})
	mux.HandleFunc("/!api/market/comment/add", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Market_Comment_Add(r, request))
	})
	mux.HandleFunc("/!api/market/comment/list", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Market_Comment_List(r, request))
	})
	mux.HandleFunc("/!api/market/get", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Market_Get(r, request))
	})
	mux.HandleFunc("/!api/market/hide", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Market_Hide(r, request))
	})
	mux.HandleFunc("/!api/market/library/add", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Market_Library_Add(r, request))
	})
	mux.HandleFunc("/!api/market/library/del", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Market_Library_Del(r, request))
	})
	mux.HandleFunc("/!api/market/library/list", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Market_Library_List(r, request))
	})
	mux.HandleFunc("/!api/market/list", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Market_List(r, request))
	})
	mux.HandleFunc("/!api/market/myapps", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Market_MyApps(r, request))
	})
	mux.HandleFunc("/!api/market/publisher/get", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Market_Publisher_Get(r, request))
	})
	mux.HandleFunc("/!api/market/revision/get", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Market_Revision_Get(r, request))
	})
	mux.HandleFunc("/!api/market/revision/publish", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Market_Revision_Publish(r, request))
	})
	mux.HandleFunc("/!api/market/revision/set/content", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Market_Revision_Set_Content(r, request))
	})
	mux.HandleFunc("/!api/market/revision/set/detail", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Market_Revision_Set_Detail(r, request))
	})
	mux.HandleFunc("/!api/member/get", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Member_Get(r, request))
	})
	mux.HandleFunc("/!api/member/info", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Member_Info(r, request))
	})
	mux.HandleFunc("/!api/member/kick", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Member_Kick(r, request))
	})
	mux.HandleFunc("/!api/member/list", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Member_List(r, request))
	})
	mux.HandleFunc("/!api/member/role/set", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Member_Role_Set(r, request))
	})
	mux.HandleFunc("/!api/member/waiter/accept", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Member_Waiter_Accept(r, request))
	})
	mux.HandleFunc("/!api/member/waiter/reject", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Member_Waiter_Reject(r, request))
	})
	mux.HandleFunc("/!api/message/get", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Message_Get(r, request))
	})
	mux.HandleFunc("/!api/message/get/user", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Message_Get_User(r, request))
	})
	mux.HandleFunc("/!api/message/list/user", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Message_List_User(r, request))
	})
	mux.HandleFunc("/!api/message/read", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Message_Read(r, request))
	})
	mux.HandleFunc("/!api/message/send", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Message_Send(r, request))
	})
	mux.HandleFunc("/!api/notification/get/push/key", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Notification_Get_Push_Key(r, request))
	})
	mux.HandleFunc("/!api/notification/list", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Notification_List(r, request))
	})
	mux.HandleFunc("/!api/notification/read", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Notification_Read(r, request))
	})
	mux.HandleFunc("/!api/notification/read/all", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Notification_Read_All(r, request))
	})
	mux.HandleFunc("/!api/notification/set/push/endpoint", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Notification_Set_Push_Endpoint(r, request))
	})
	mux.HandleFunc("/!api/park/del", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Park_Del(r, request))
	})
	mux.HandleFunc("/!api/park/list", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Park_List(r, request))
	})
	mux.HandleFunc("/!api/park/set", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Park_Set(r, request))
	})
	mux.HandleFunc("/!api/pass/get", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Pass_Get(r, request))
	})
	mux.HandleFunc("/!api/pass/use", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Pass_Use(r, request))
	})
	mux.HandleFunc("/!api/permission/channel", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Permission_Channel(r, request))
	})
	mux.HandleFunc("/!api/permission/power", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Permission_Power(r, request))
	})
	mux.HandleFunc("/!api/post/add", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Post_Add(r, request))
	})
	mux.HandleFunc("/!api/post/bumote", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Post_Bumote(r, request))
	})
	mux.HandleFunc("/!api/post/del", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Post_Del(r, request))
	})
	mux.HandleFunc("/!api/post/get", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Post_Get(r, request))
	})
	mux.HandleFunc("/!api/post/list", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Post_List(r, request))
	})
	mux.HandleFunc("/!api/post/reaction/set", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Post_Reaction_Set(r, request))
	})
	mux.HandleFunc("/!api/post/set", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Post_Set(r, request))
	})
	mux.HandleFunc("/!api/public/search", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Public_Search(r, request))
	})
	mux.HandleFunc("/!api/public/usernickavailable", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Public_UserNickAvailable(r, request))
	})
	mux.HandleFunc("/!api/role/add", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Role_Add(r, request))
	})
	mux.HandleFunc("/!api/role/del", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Role_Del(r, request))
	})
	mux.HandleFunc("/!api/role/get", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Role_Get(r, request))
	})
	mux.HandleFunc("/!api/role/list", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Role_List(r, request))
	})
	mux.HandleFunc("/!api/role/set", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Role_Set(r, request))
	})
	mux.HandleFunc("/!api/role/sort", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Role_Sort(r, request))
	})
	mux.HandleFunc("/!api/team/list", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Team_List(r, request))
	})
	mux.HandleFunc("/!api/test/ip", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Test_IP(r, request))
	})
	mux.HandleFunc("/!api/test/time", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Test_Time(r, request))
	})
	mux.HandleFunc("/!api/turbo/history/list", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Turbo_History_List(r, request))
	})
	mux.HandleFunc("/!api/turbo/transfer", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Turbo_Transfer(r, request))
	})
	mux.HandleFunc("/!api/user/2fa/get", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_User_2FA_Get(r, request))
	})
	mux.HandleFunc("/!api/user/2fa/verify", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_User_2FA_Verify(r, request))
	})
	mux.HandleFunc("/!api/user/auth", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_User_Auth(r, request))
	})
	mux.HandleFunc("/!api/user/block", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_User_Block(r, request))
	})
	mux.HandleFunc("/!api/user/blocked/users", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_User_Blocked_Users(r, request))
	})
	mux.HandleFunc("/!api/user/devices", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_User_Devices(r, request))
	})
	mux.HandleFunc("/!api/user/friends", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_User_Friends(r, request))
	})
	mux.HandleFunc("/!api/user/groups", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_User_Groups(r, request))
	})
	mux.HandleFunc("/!api/user/id", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_User_ID(r, request))
	})
	mux.HandleFunc("/!api/user/info", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_User_Info(r, request))
	})
	mux.HandleFunc("/!api/user/lang/set", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_User_Lang_Set(r, request))
	})
	mux.HandleFunc("/!api/safety/analyze", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_Safety_Analyze(r, request))
	})
	mux.HandleFunc("/!api/user/list", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_User_List(r, request))
	})
	mux.HandleFunc("/!api/user/login", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		res := Route_User_Login(r, request)
		maybeSetAuthSessionCookie(w, r, res)
		AnswerResponse(w, res)
	})
	mux.HandleFunc("/!api/user/logout", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_User_Logout(r, request))
	})
	mux.HandleFunc("/!api/user/notification/info", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_User_Notification_Info(r, request))
	})
	mux.HandleFunc("/!api/user/notification/set", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_User_Notification_Set(r, request))
	})
	mux.HandleFunc("/!api/user/pass", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		res := Route_User_Pass(r, request)
		maybeSetAuthSessionCookie(w, r, res)
		AnswerResponse(w, res)
	})
	mux.HandleFunc("/!api/user/qr/get", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		res := Route_User_QR_Get(r, request)
		maybeSetAuthSessionCookie(w, r, res)
		AnswerResponse(w, res)
	})
	mux.HandleFunc("/!api/user/qr/set", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		res := Route_User_QR_Set(r, request)
		maybeSetAuthSessionCookie(w, r, res)
		AnswerResponse(w, res)
	})
	mux.HandleFunc("/!api/user/register", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_User_Register(r, request))
	})
	mux.HandleFunc("/!api/user/register/verify", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		res := Route_User_Register_Verify(r, request)
		maybeSetAuthSessionCookie(w, r, res)
		AnswerResponse(w, res)
	})
	mux.HandleFunc("/!api/user/register/resend", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_User_Register_Resend(r, request))
	})
	mux.HandleFunc("/!api/user/set/privacy", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_User_Set_Privacy(r, request))
	})
	mux.HandleFunc("/!api/user/set/profile", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_User_Set_Profile(r, request))
	})
	mux.HandleFunc("/!api/user/set/slide", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_User_Set_Slide(r, request))
	})
	mux.HandleFunc("/!api/user/set/socials", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_User_Set_Socials(r, request))
	})
	mux.HandleFunc("/!api/user/unblock", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_User_UnBlock(r, request))
	})
	mux.HandleFunc("/!api/user/waiting/list", func(w http.ResponseWriter, r *http.Request) {
		var request map[string]interface{}
		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}
		AnswerResponse(w, Route_User_Waiting_List(r, request))
	})

	mux.HandleFunc("/!apis", func(w http.ResponseWriter, r *http.Request) {
		var requests []Request
		err := json.NewDecoder(r.Body).Decode(&requests)
		if err != nil {
			AnswerResponse(w, Error(0, "Invalid JSON"))
			return
		}

		if len(requests) > 30 {
			AnswerResponse(w, Error(nil, "too long request"))
			return
		}

		response := make(map[int]Response)
		response_start := time.Now()
		for index, req := range requests {

			if !checkCSRF(r, req.API) {
				response[index] = Error(nil, "csrf token invalid")
				continue
			}

			if 0 == 1 {
			} else if req.API == "/!api/abuse/market" {
				response[index] = Route_Abuse_Market(r, req.Data)
			} else if req.API == "/!api/abuse/post" {
				response[index] = Route_Abuse_Post(r, req.Data)
			} else if req.API == "/!api/abuse/get" {
				response[index] = Route_Abuse_Get(r, req.Data)
			} else if req.API == "/!api/abuse/list" {
				response[index] = Route_Abuse_List(r, req.Data)
			} else if req.API == "/!api/abuse/set" {
				response[index] = Route_Abuse_Set(r, req.Data)
			} else if req.API == "/!api/abuse/message" {
				response[index] = Route_Abuse_Message(r, req.Data)
			} else if req.API == "/!api/moderation/abuse/list" {
				response[index] = Route_Moderation_Abuse_List(r, req.Data)
			} else if req.API == "/!api/moderation/abuse/set" {
				response[index] = Route_Moderation_Abuse_Set(r, req.Data)
			} else if req.API == "/!api/admin/summary" {
				response[index] = Route_Admin_Summary(r, req.Data)
			} else if req.API == "/!api/admin/users/list" {
				response[index] = Route_Admin_Users_List(r, req.Data)
			} else if req.API == "/!api/admin/roles/list" {
				response[index] = Route_Admin_Roles_List(r, req.Data)
			} else if req.API == "/!api/admin/roles/assign" {
				response[index] = Route_Admin_Roles_Assign(r, req.Data)
			} else if req.API == "/!api/admin/roles/revoke" {
				response[index] = Route_Admin_Roles_Revoke(r, req.Data)
			} else if req.API == "/!api/admin/roles/audit" {
				response[index] = Route_Admin_Roles_Audit(r, req.Data)
			} else if req.API == "/!api/admin/turbo/load" {
				response[index] = Route_Admin_Turbo_Load(r, req.Data)
			} else if req.API == "/!api/community/members/list" {
				response[index] = Route_Community_Members_List(r, req.Data)
			} else if req.API == "/!api/community/members/restrict" {
				response[index] = Route_Community_Members_Restrict(r, req.Data)
			} else if req.API == "/!api/community/roles/list" {
				response[index] = Route_Community_Roles_List(r, req.Data)
			} else if req.API == "/!api/community/roles/assign" {
				response[index] = Route_Community_Roles_Assign(r, req.Data)
			} else if req.API == "/!api/community/roles/revoke" {
				response[index] = Route_Community_Roles_Revoke(r, req.Data)
			} else if req.API == "/!api/community/ownership/transfer" {
				response[index] = Route_Community_Ownership_Transfer(r, req.Data)
			} else if req.API == "/!api/community/audit/list" {
				response[index] = Route_Community_Audit_List(r, req.Data)
			} else if req.API == "/!api/community/channel/permission" {
				response[index] = Route_Community_Channel_Permission(r, req.Data)
			} else if req.API == "/!api/community/moderation/abuse/list" {
				response[index] = Route_Community_Moderation_Abuse_List(r, req.Data)
			} else if req.API == "/!api/badge/add" {
				response[index] = Route_Badge_Add(r, req.Data)
			} else if req.API == "/!api/badge/all" {
				response[index] = Route_Badge_All(r, req.Data)
			} else if req.API == "/!api/badge/give" {
				response[index] = Route_Badge_Give(r, req.Data)
			} else if req.API == "/!api/badge/list" {
				response[index] = Route_Badge_List(r, req.Data)
			} else if req.API == "/!api/channel/add" {
				response[index] = Route_Channel_Add(r, req.Data)
			} else if req.API == "/!api/channel/del" {
				response[index] = Route_Channel_Del(r, req.Data)
			} else if req.API == "/!api/channel/detail" {
				response[index] = Route_Channel_Detail(r, req.Data)
			} else if req.API == "/!api/channel/get" {
				response[index] = Route_Channel_Get(r, req.Data)
			} else if req.API == "/!api/channel/list" {
				response[index] = Route_Channel_List(r, req.Data)
			} else if req.API == "/!api/channel/options/set" {
				response[index] = Route_Channel_Options_Set(r, req.Data)
			} else if req.API == "/!api/channel/set" {
				response[index] = Route_Channel_Set(r, req.Data)
			} else if req.API == "/!api/channel/show" {
				response[index] = Route_Channel_Show(r, req.Data)
			} else if req.API == "/!api/channel/show/info" {
				response[index] = Route_Channel_Show_Info(r, req.Data)
			} else if req.API == "/!api/channel/sort" {
				response[index] = Route_Channel_Sort(r, req.Data)
			} else if req.API == "/!api/crew/add" {
				response[index] = Route_Crew_Add(r, req.Data)
			} else if req.API == "/!api/crew/del" {
				response[index] = Route_Crew_Del(r, req.Data)
			} else if req.API == "/!api/crew/get" {
				response[index] = Route_Crew_Get(r, req.Data)
			} else if req.API == "/!api/crew/join" {
				response[index] = Route_Crew_Join(r, req.Data)
			} else if req.API == "/!api/crew/leave" {
				response[index] = Route_Crew_Leave(r, req.Data)
			} else if req.API == "/!api/crew/list" {
				response[index] = Route_Crew_List(r, req.Data)
			} else if req.API == "/!api/crew/set" {
				response[index] = Route_Crew_Set(r, req.Data)
			} else if req.API == "/!api/crew/sort" {
				response[index] = Route_Crew_Sort(r, req.Data)
			} else if req.API == "/!api/favorite/list" {
				response[index] = Route_Favorite_List(r, req.Data)
			} else if req.API == "/!api/favorite/toggle" {
				response[index] = Route_Favorite_Toggle(r, req.Data)
			} else if req.API == "/!api/friend/add" {
				response[index] = Route_Friend_Add(r, req.Data)
			} else if req.API == "/!api/friend/del" {
				response[index] = Route_Friend_Del(r, req.Data)
			} else if req.API == "/!api/friend/status" {
				response[index] = Route_Friend_Status(r, req.Data)
			} else if req.API == "/!api/group/add" {
				response[index] = Route_Group_Add(r, req.Data)
			} else if req.API == "/!api/group/del" {
				response[index] = Route_Group_Del(r, req.Data)
			} else if req.API == "/!api/group/founder" {
				response[index] = Route_Group_Founder(r, req.Data)
			} else if req.API == "/!api/group/get" {
				response[index] = Route_Group_Get(r, req.Data)
			} else if req.API == "/!api/group/join" {
				response[index] = Route_Group_Join(r, req.Data)
			} else if req.API == "/!api/group/joinlist" {
				response[index] = Route_Group_JoinList(r, req.Data)
			} else if req.API == "/!api/group/leave" {
				response[index] = Route_Group_Leave(r, req.Data)
			} else if req.API == "/!api/group/list" {
				response[index] = Route_Group_List(r, req.Data)
			} else if req.API == "/!api/group/online" {
				response[index] = Route_Group_Online(r, req.Data)
			} else if req.API == "/!api/group/partner/apply" {
				response[index] = Route_Group_Partner_Apply(r, req.Data)
			} else if req.API == "/!api/group/popular" {
				response[index] = Route_Group_Popular(r, req.Data)
			} else if req.API == "/!api/group/set" {
				response[index] = Route_Group_Set(r, req.Data)
			} else if req.API == "/!api/group/set/home" {
				response[index] = Route_Group_Set_Home(r, req.Data)
			} else if req.API == "/!api/group/set/permissions" {
				response[index] = Route_Group_Set_Permissions(r, req.Data)
			} else if req.API == "/!api/group/set/profile" {
				response[index] = Route_Group_Set_Profile(r, req.Data)
			} else if req.API == "/!api/group/set/socials" {
				response[index] = Route_Group_Set_Socials(r, req.Data)
			} else if req.API == "/!api/group/sort" {
				response[index] = Route_Group_Sort(r, req.Data)
			} else if req.API == "/!api/market/api/get" {
				response[index] = Route_Market_API_Get(r, req.Data)
			} else if req.API == "/!api/market/api/reset" {
				response[index] = Route_Market_API_Reset(r, req.Data)
			} else if req.API == "/!api/market/add" {
				response[index] = Route_Market_Add(r, req.Data)
			} else if req.API == "/!api/market/app/install" {
				response[index] = Route_Market_App_Install(r, req.Data)
			} else if req.API == "/!api/market/comment/add" {
				response[index] = Route_Market_Comment_Add(r, req.Data)
			} else if req.API == "/!api/market/comment/list" {
				response[index] = Route_Market_Comment_List(r, req.Data)
			} else if req.API == "/!api/market/get" {
				response[index] = Route_Market_Get(r, req.Data)
			} else if req.API == "/!api/market/hide" {
				response[index] = Route_Market_Hide(r, req.Data)
			} else if req.API == "/!api/market/library/add" {
				response[index] = Route_Market_Library_Add(r, req.Data)
			} else if req.API == "/!api/market/library/del" {
				response[index] = Route_Market_Library_Del(r, req.Data)
			} else if req.API == "/!api/market/library/list" {
				response[index] = Route_Market_Library_List(r, req.Data)
			} else if req.API == "/!api/market/list" {
				response[index] = Route_Market_List(r, req.Data)
			} else if req.API == "/!api/market/myapps" {
				response[index] = Route_Market_MyApps(r, req.Data)
			} else if req.API == "/!api/market/publisher/get" {
				response[index] = Route_Market_Publisher_Get(r, req.Data)
			} else if req.API == "/!api/market/revision/get" {
				response[index] = Route_Market_Revision_Get(r, req.Data)
			} else if req.API == "/!api/market/revision/publish" {
				response[index] = Route_Market_Revision_Publish(r, req.Data)
			} else if req.API == "/!api/market/revision/set/content" {
				response[index] = Route_Market_Revision_Set_Content(r, req.Data)
			} else if req.API == "/!api/market/revision/set/detail" {
				response[index] = Route_Market_Revision_Set_Detail(r, req.Data)
			} else if req.API == "/!api/member/get" {
				response[index] = Route_Member_Get(r, req.Data)
			} else if req.API == "/!api/member/info" {
				response[index] = Route_Member_Info(r, req.Data)
			} else if req.API == "/!api/member/kick" {
				response[index] = Route_Member_Kick(r, req.Data)
			} else if req.API == "/!api/member/list" {
				response[index] = Route_Member_List(r, req.Data)
			} else if req.API == "/!api/member/role/set" {
				response[index] = Route_Member_Role_Set(r, req.Data)
			} else if req.API == "/!api/member/waiter/accept" {
				response[index] = Route_Member_Waiter_Accept(r, req.Data)
			} else if req.API == "/!api/member/waiter/reject" {
				response[index] = Route_Member_Waiter_Reject(r, req.Data)
			} else if req.API == "/!api/message/get" {
				response[index] = Route_Message_Get(r, req.Data)
			} else if req.API == "/!api/message/get/user" {
				response[index] = Route_Message_Get_User(r, req.Data)
			} else if req.API == "/!api/message/list/user" {
				response[index] = Route_Message_List_User(r, req.Data)
			} else if req.API == "/!api/message/read" {
				response[index] = Route_Message_Read(r, req.Data)
			} else if req.API == "/!api/message/send" {
				response[index] = Route_Message_Send(r, req.Data)
			} else if req.API == "/!api/notification/get/push/key" {
				response[index] = Route_Notification_Get_Push_Key(r, req.Data)
			} else if req.API == "/!api/notification/list" {
				response[index] = Route_Notification_List(r, req.Data)
			} else if req.API == "/!api/notification/read" {
				response[index] = Route_Notification_Read(r, req.Data)
			} else if req.API == "/!api/notification/read/all" {
				response[index] = Route_Notification_Read_All(r, req.Data)
			} else if req.API == "/!api/notification/set/push/endpoint" {
				response[index] = Route_Notification_Set_Push_Endpoint(r, req.Data)
			} else if req.API == "/!api/park/del" {
				response[index] = Route_Park_Del(r, req.Data)
			} else if req.API == "/!api/park/list" {
				response[index] = Route_Park_List(r, req.Data)
			} else if req.API == "/!api/park/set" {
				response[index] = Route_Park_Set(r, req.Data)
			} else if req.API == "/!api/pass/get" {
				response[index] = Route_Pass_Get(r, req.Data)
			} else if req.API == "/!api/pass/use" {
				response[index] = Route_Pass_Use(r, req.Data)
			} else if req.API == "/!api/permission/channel" {
				response[index] = Route_Permission_Channel(r, req.Data)
			} else if req.API == "/!api/permission/power" {
				response[index] = Route_Permission_Power(r, req.Data)
			} else if req.API == "/!api/post/add" {
				response[index] = Route_Post_Add(r, req.Data)
			} else if req.API == "/!api/post/bumote" {
				response[index] = Route_Post_Bumote(r, req.Data)
			} else if req.API == "/!api/post/del" {
				response[index] = Route_Post_Del(r, req.Data)
			} else if req.API == "/!api/post/get" {
				response[index] = Route_Post_Get(r, req.Data)
			} else if req.API == "/!api/post/list" {
				response[index] = Route_Post_List(r, req.Data)
			} else if req.API == "/!api/post/reaction/set" {
				response[index] = Route_Post_Reaction_Set(r, req.Data)
			} else if req.API == "/!api/post/set" {
				response[index] = Route_Post_Set(r, req.Data)
			} else if req.API == "/!api/public/search" {
				response[index] = Route_Public_Search(r, req.Data)
			} else if req.API == "/!api/public/usernickavailable" {
				response[index] = Route_Public_UserNickAvailable(r, req.Data)
			} else if req.API == "/!api/role/add" {
				response[index] = Route_Role_Add(r, req.Data)
			} else if req.API == "/!api/role/del" {
				response[index] = Route_Role_Del(r, req.Data)
			} else if req.API == "/!api/role/get" {
				response[index] = Route_Role_Get(r, req.Data)
			} else if req.API == "/!api/role/list" {
				response[index] = Route_Role_List(r, req.Data)
			} else if req.API == "/!api/role/set" {
				response[index] = Route_Role_Set(r, req.Data)
			} else if req.API == "/!api/role/sort" {
				response[index] = Route_Role_Sort(r, req.Data)
			} else if req.API == "/!api/team/list" {
				response[index] = Route_Team_List(r, req.Data)
			} else if req.API == "/!api/test/ip" {
				response[index] = Route_Test_IP(r, req.Data)
			} else if req.API == "/!api/test/time" {
				response[index] = Route_Test_Time(r, req.Data)
			} else if req.API == "/!api/turbo/history/list" {
				response[index] = Route_Turbo_History_List(r, req.Data)
			} else if req.API == "/!api/turbo/transfer" {
				response[index] = Route_Turbo_Transfer(r, req.Data)
			} else if req.API == "/!api/user/2fa/get" {
				response[index] = Route_User_2FA_Get(r, req.Data)
			} else if req.API == "/!api/user/2fa/verify" {
				response[index] = Route_User_2FA_Verify(r, req.Data)
			} else if req.API == "/!api/user/auth" {
				response[index] = Route_User_Auth(r, req.Data)
			} else if req.API == "/!api/user/block" {
				response[index] = Route_User_Block(r, req.Data)
			} else if req.API == "/!api/user/blocked/users" {
				response[index] = Route_User_Blocked_Users(r, req.Data)
			} else if req.API == "/!api/user/devices" {
				response[index] = Route_User_Devices(r, req.Data)
			} else if req.API == "/!api/user/friends" {
				response[index] = Route_User_Friends(r, req.Data)
			} else if req.API == "/!api/user/groups" {
				response[index] = Route_User_Groups(r, req.Data)
			} else if req.API == "/!api/user/id" {
				response[index] = Route_User_ID(r, req.Data)
			} else if req.API == "/!api/user/info" {
				response[index] = Route_User_Info(r, req.Data)
			} else if req.API == "/!api/user/lang/set" {
				response[index] = Route_User_Lang_Set(r, req.Data)
			} else if req.API == "/!api/safety/analyze" {
				response[index] = Route_Safety_Analyze(r, req.Data)
			} else if req.API == "/!api/user/list" {
				response[index] = Route_User_List(r, req.Data)
			} else if req.API == "/!api/user/login" {
				response[index] = Route_User_Login(r, req.Data)
				maybeSetAuthSessionCookie(w, r, response[index])
			} else if req.API == "/!api/user/logout" {
				response[index] = Route_User_Logout(r, req.Data)
			} else if req.API == "/!api/user/notification/info" {
				response[index] = Route_User_Notification_Info(r, req.Data)
			} else if req.API == "/!api/user/notification/set" {
				response[index] = Route_User_Notification_Set(r, req.Data)
			} else if req.API == "/!api/user/pass" {
				response[index] = Route_User_Pass(r, req.Data)
				maybeSetAuthSessionCookie(w, r, response[index])
			} else if req.API == "/!api/user/qr/get" {
				response[index] = Route_User_QR_Get(r, req.Data)
				maybeSetAuthSessionCookie(w, r, response[index])
			} else if req.API == "/!api/user/qr/set" {
				response[index] = Route_User_QR_Set(r, req.Data)
				maybeSetAuthSessionCookie(w, r, response[index])
			} else if req.API == "/!api/user/register" {
				response[index] = Route_User_Register(r, req.Data)
			} else if req.API == "/!api/user/register/verify" {
				response[index] = Route_User_Register_Verify(r, req.Data)
				maybeSetAuthSessionCookie(w, r, response[index])
			} else if req.API == "/!api/user/register/resend" {
				response[index] = Route_User_Register_Resend(r, req.Data)
			} else if req.API == "/!api/user/set/privacy" {
				response[index] = Route_User_Set_Privacy(r, req.Data)
			} else if req.API == "/!api/user/set/profile" {
				response[index] = Route_User_Set_Profile(r, req.Data)
			} else if req.API == "/!api/user/set/slide" {
				response[index] = Route_User_Set_Slide(r, req.Data)
			} else if req.API == "/!api/user/set/socials" {
				response[index] = Route_User_Set_Socials(r, req.Data)
			} else if req.API == "/!api/user/unblock" {
				response[index] = Route_User_UnBlock(r, req.Data)
			} else if req.API == "/!api/user/waiting/list" {
				response[index] = Route_User_Waiting_List(r, req.Data)
			} else {
				response[index] = Error(0, "api not found")
			}
		}

		go func() {
			user_id := Func_User_ID(r)
			if user_id > 0 {
				Update("UPDATE `user` SET last_seen = UNIX_TIMESTAMP() WHERE id = ?", user_id)
				dblog.Exec("Insert INTO `ip_log` (`user_id`,`ip`) VALUES(?,?)", user_id, Func_User_IP_Address(r))
			}
		}()

		user_id := Func_User_ID(r)
		if user_id > 0 {
			//! HERE HERE HERE
			w.Header().Set("Asena-Pass", "36000")
		}

		response_elapsed := strconv.FormatInt(time.Since(response_start).Milliseconds(), 10)
		SuccessResponse(w, response, response_elapsed)
	})

	port := argument("port")
	log.Println("Server started on :" + port)
	http.ListenAndServe(":"+port, corsMiddleware(mux))
}

// # Routers
// # Abuse/Add_Abuse
type Struct_Get_Abuse struct {
	ID               int    `db:"id" json:"id"`
	Type             string `db:"type" json:"type"`
	PostID           int    `db:"post_id" json:"post_id"`
	ReporterUserID   int    `db:"reporter_user_id" json:"reporter_user_id"`
	ReporterUserText string `db:"reporter_user_text" json:"reporter_user_text"`
}

func Add_Abuse(Type string, PostID int, ReporterUserID int, ReporterUserText string) int {
	res, err := db.Exec("INSERT INTO `abuse` (`type`,`post_id`,`reporter_user_id`,`reporter_user_text`) VALUES (?,?,?,?)",
		Type, PostID, ReporterUserID, ReporterUserText)

	if err != nil {
		log.Println("(Add_Abuse) #SQL:  ", err)
		return 0
	}
	_id, err := res.LastInsertId()
	if err != nil {
		_id = 0
	}
	return int(_id)
}

func Set_Abuse(id int, Type string, PostID int, ReporterUserID int, ReporterUserText string) int {
	res, err := db.Exec("UPDATE `abuse` SET `type` = ?,`post_id` = ?,`reporter_user_id` = ?,`reporter_user_text` = ? WHERE `id`=?",
		Type, PostID, ReporterUserID, ReporterUserText, id)

	if err != nil {
		log.Println("(Set_Abuse) #SQL:  ", err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	return int(_rows)
}

func Delete_Abuse(id int) int {
	res, err := db.Exec("DELETE FROM `abuse` WHERE `id`=?", id)
	if err != nil {
		log.Println("(Delete_Abuse) #SQL:  ", err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	return int(_rows)
}

func Get_Abuse(id int) *Struct_Get_Abuse {
	var s Struct_Get_Abuse
	query := "SELECT `type`,`post_id`,`reporter_user_id`,`reporter_user_text` FROM `abuse` WHERE `id`=? LIMIT 1"
	err := db.QueryRow(query, id).Scan(
		&s.Type,
		&s.PostID,
		&s.ReporterUserID,
		&s.ReporterUserText,
	)
	if err != nil {
		log.Println("(Get_Abuse) #SQL:  ", err)
		return nil
	}
	s.ID = id
	return &s
}

// # Abuse/Route_Abuse_Market
func Route_Abuse_Market(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}
	app_id := Int(param, "app_id")
	if app_id < 1 {
		return Error(nil, "app not found")
	}
	if !Limiter("abuse/market", user_id, 5, 60*60) {
		return Error(nil, "rate limit error")
	}
	Type := "market_app"
	reason_text := String(param, "reason_text")
	id := Add_Abuse(Type, app_id, user_id, reason_text)
	return Success(id)
}

// # Abuse/Route_Abuse_Post
func Route_Abuse_Post(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}
	post_id := Int(param, "post_id")
	if post_id < 1 {
		return Error(nil, "post not found")
	}
	if !Limiter("abuse/post", user_id, 5, 60*60) {
		return Error(nil, "rate limit error")
	}
	Type := "post"
	reason_text := String(param, "reason_text")
	id := Add_Abuse(Type, post_id, user_id, reason_text)
	return Success(id)
}

// # Abuse/Moderation
// Yetkisiz moderasyon isteklerinde donen ortak mesaj.
const Abuse_Permission_Denied = "permission denied"

// Abuse_Statuses: `abuse.status` kolonu icin kabul edilen degerler.
var Abuse_Statuses = map[string]bool{
	"open":     true,
	"reviewed": true,
	"actioned": true,
	"rejected": true,
}

// Abuse_Has_Status_Column: `abuse` tablosunda status kolonu var mi?
// Sema degisikligi lider onayina kadar yapilmaz; kolon yoksa uclar calismaya
// devam eder, yalnizca durum filtreleme/guncelleme acik hata ile reddedilir.
func Abuse_Has_Status_Column() bool {
	return SelectInt("SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='abuse' AND COLUMN_NAME='status'") > 0
}

type Struct_Abuse_Admin struct {
	ID               int    `json:"id"`
	Type             string `json:"type"`
	PostID           int    `json:"post_id"`
	ReporterUserID   int    `json:"reporter_user_id"`
	ReporterUserText string `json:"reporter_user_text"`
	Status           string `json:"status,omitempty"`
	GroupID          int    `json:"group_id"`
}

// abuseAdminFrom: sikayet kaydini hedef gonderi/uygulama ve grubuyla birlikte cozer.
const abuseAdminFrom = " FROM `abuse` a " +
	"LEFT JOIN `post` p ON a.`type`='post' AND p.`id`=a.`post_id` " +
	"LEFT JOIN `channel` c ON c.`id`=p.`channel_id` " +
	"LEFT JOIN `app` ap ON a.`type`='market_app' AND ap.`id`=a.`post_id` "

// Abuse_Can_Moderate: mevcut yetki yardimlarini kullanir. Grup icin
// Func_Permission_Power power_post (grup sahibi, yetkili rol veya user 11).
// Gruba baglanamayan kayitlarda (silinmis gonderi, grubu olmayan uygulama)
// yalnizca mevcut yardimcilardaki site yoneticisi kurali (user 11) gecerlidir.
func Abuse_Can_Moderate(user_id int, group_id int) bool {
	if group_id < 1 {
		return user_id == 11
	}
	power := Func_Permission_Power(group_id, user_id)
	return power != nil && power.Post > 0
}

// Select_Abuse_Admin: tek sikayet kaydini cozulmus grup bilgisiyle getirir.
func Select_Abuse_Admin(id int) *Struct_Abuse_Admin {
	status_supported := Abuse_Has_Status_Column()
	columns := "a.`id`,a.`type`,a.`post_id`,a.`reporter_user_id`,a.`reporter_user_text`,COALESCE(c.`group_id`,ap.`group_id`,0)"
	if status_supported {
		columns += ",a.`status`"
	}
	query := "SELECT " + columns + abuseAdminFrom + " WHERE a.`id`=? LIMIT 1"
	var s Struct_Abuse_Admin
	var err error
	if status_supported {
		err = db.QueryRow(query, id).Scan(&s.ID, &s.Type, &s.PostID, &s.ReporterUserID, &s.ReporterUserText, &s.GroupID, &s.Status)
	} else {
		err = db.QueryRow(query, id).Scan(&s.ID, &s.Type, &s.PostID, &s.ReporterUserID, &s.ReporterUserText, &s.GroupID)
	}
	if err != nil {
		return nil
	}
	return &s
}

// # Abuse/Route_Abuse_List
// Abuse kuyrugunu sayfali listeler. group_id verilirse o grubun
// moderatorleri, verilmezse yalnizca site yoneticisi (user 11) cagirabilir.
func Route_Abuse_List(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}

	group_id := Func_Group_ID(param)
	if group_id > 0 {
		if !Abuse_Can_Moderate(user_id, group_id) {
			return Error(nil, Abuse_Permission_Denied)
		}
	} else if user_id != 11 {
		return Error(nil, Abuse_Permission_Denied)
	}

	limit := Int(param, "limit", 20)
	if limit < 1 {
		limit = 20
	}
	if limit > 100 {
		limit = 100
	}
	offset := Int(param, "offset", 0)
	if offset < 0 {
		offset = 0
	}

	status_supported := Abuse_Has_Status_Column()

	where := " WHERE 1=1 "
	var args []interface{}
	if group_id > 0 {
		where += " AND (c.`group_id`=? OR ap.`group_id`=?) "
		args = append(args, group_id, group_id)
	}
	if Type := String(param, "type"); Type != "" {
		where += " AND a.`type`=? "
		args = append(args, Type)
	}
	if status := String(param, "status"); status != "" {
		if !status_supported {
			return Error(nil, "abuse status column not installed")
		}
		if !Abuse_Statuses[status] {
			return Error(nil, "invalid status")
		}
		where += " AND a.`status`=? "
		args = append(args, status)
	}

	total := SelectInt("SELECT COUNT(*) "+abuseAdminFrom+where, args...)

	columns := "a.`id`,a.`type`,a.`post_id`,a.`reporter_user_id`,a.`reporter_user_text`,COALESCE(c.`group_id`,ap.`group_id`,0)"
	if status_supported {
		columns += ",a.`status`"
	}
	query := "SELECT " + columns + abuseAdminFrom + where + " ORDER BY a.`id` DESC LIMIT ? OFFSET ?"
	query_args := append(append([]interface{}{}, args...), limit, offset)

	items := []Struct_Abuse_Admin{}
	rows, err := db.Query(query, query_args...)
	if err != nil {
		log.Println("(Route_Abuse_List) #SQL:  ", err)
		return Error(nil, "abuse list error")
	}
	defer rows.Close()
	for rows.Next() {
		var s Struct_Abuse_Admin
		if status_supported {
			err = rows.Scan(&s.ID, &s.Type, &s.PostID, &s.ReporterUserID, &s.ReporterUserText, &s.GroupID, &s.Status)
		} else {
			err = rows.Scan(&s.ID, &s.Type, &s.PostID, &s.ReporterUserID, &s.ReporterUserText, &s.GroupID)
		}
		if err == nil {
			items = append(items, s)
		}
	}

	return Success(map[string]interface{}{
		"total":            total,
		"limit":            limit,
		"offset":           offset,
		"status_supported": status_supported,
		"items":            items,
	})
}

// # Abuse/Route_Abuse_Get
// Tek sikayet kaydinin detayi: kayit, hedef gonderi/uygulama ozeti ve grup.
func Route_Abuse_Get(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}
	id := Int(param, "id")
	if id < 1 {
		return Error(nil, "abuse not found")
	}

	s := Select_Abuse_Admin(id)
	if s == nil {
		return Error(nil, "abuse not found")
	}
	if !Abuse_Can_Moderate(user_id, s.GroupID) {
		return Error(nil, Abuse_Permission_Denied)
	}

	result := map[string]interface{}{"abuse": s}
	if s.Type == "post" {
		post := Get_Post(s.PostID)
		if post != nil {
			result["post"] = map[string]interface{}{
				"id":         post.ID,
				"text":       post.Text,
				"user_id":    post.UserID,
				"channel_id": post.ChannelID,
			}
		}
	} else if s.Type == "market_app" {
		var app_name string
		var app_user_id int
		db.QueryRow("SELECT `name`,`user_id` FROM `app` WHERE `id`=? LIMIT 1", s.PostID).Scan(&app_name, &app_user_id)
		result["app"] = map[string]interface{}{
			"id":           s.PostID,
			"name":         app_name,
			"publisher_id": app_user_id,
		}
	}
	return Success(result)
}

// # Abuse/Route_Abuse_Set
// Sikayet durumunu gunceller. `abuse.status` kolonu yoksa sema degisikligi
// onayina kadar acik bir hata doner.
func Route_Abuse_Set(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}
	id := Int(param, "id")
	if id < 1 {
		return Error(nil, "abuse not found")
	}
	status := String(param, "status")
	if !Abuse_Statuses[status] {
		return Error(nil, "invalid status")
	}
	if !Abuse_Has_Status_Column() {
		return Error(nil, "abuse status column not installed")
	}

	s := Select_Abuse_Admin(id)
	if s == nil {
		return Error(nil, "abuse not found")
	}
	if !Abuse_Can_Moderate(user_id, s.GroupID) {
		return Error(nil, Abuse_Permission_Denied)
	}

	affected := Update("UPDATE `abuse` SET `status`=? WHERE `id`=?", status, id)
	return Success(affected, "abuse status updated")
}

// # Abuse/Abuse_Filter
// Grup ayari `abuse_filter` aktifken gonderi metnindeki kufurleri maskeler.
// Liste baslangic seviyesindedir; kelime koku degil tam kelime eslesir.
var abuse_filter_words = map[string]bool{
	"amk":      true,
	"aq":       true,
	"orospu":   true,
	"orosbu":   true,
	"siktir":   true,
	"sikeyim":  true,
	"sikik":    true,
	"sik":      true,
	"yarrak":   true,
	"yarak":    true,
	"piç":      true,
	"pezevenk": true,
	"göt":      true,
	"kahpe":    true,
	"ibne":     true,
	"puşt":     true,
	"yavşak":   true,
	"kaltak":   true,
	"şerefsiz": true,
	"ananı":    true,
	"amına":    true,
	"amını":    true,
	"götveren": true,
	"sürtük":   true,
	"fahişe":   true,
}

// Abuse_Filter_Normalize: karsilastirma icin kucuk harfe indirir ve harf/rakam
// disindaki birlesik isaretleri atar (ör. "İ" -> "i").
func Abuse_Filter_Normalize(word string) string {
	word = strings.ToLower(word)
	var b strings.Builder
	for _, c := range word {
		if unicode.IsLetter(c) || unicode.IsDigit(c) {
			b.WriteRune(c)
		}
	}
	return b.String()
}

// Abuse_Filter_Text: eslesen kelimelerin ilk harfini birakip kalanini maskeler.
func Abuse_Filter_Text(text string) string {
	var b strings.Builder
	runes := []rune(text)
	for i := 0; i < len(runes); {
		if unicode.IsLetter(runes[i]) || unicode.IsDigit(runes[i]) {
			j := i
			for j < len(runes) && (unicode.IsLetter(runes[j]) || unicode.IsDigit(runes[j])) {
				j++
			}
			word := string(runes[i:j])
			if abuse_filter_words[Abuse_Filter_Normalize(word)] {
				b.WriteRune(runes[i])
				for k := i + 1; k < j; k++ {
					b.WriteRune('*')
				}
			} else {
				b.WriteString(word)
			}
			i = j
		} else {
			b.WriteRune(runes[i])
			i++
		}
	}
	return b.String()
}

// # Badge/Add_Badge
type Struct_Get_Badge struct {
	ID          int    `db:"id" json:"id"`
	GroupID     int    `db:"group_id" json:"group_id"`
	Nick        string `db:"nick" json:"nick"`
	Name        string `db:"name" json:"name"`
	Description string `db:"description" json:"description"`
	Image       string `db:"image" json:"image"`
	Total       int    `db:"total" json:"total"`
	Used        int    `db:"used" json:"used"`
	UserIDS     string `db:"user_ids" json:"user_ids"`
}

func Add_Badge(GroupID int, Nick string, Name string, Description string, Image string, Total int, Used int, UserIDS string) int {
	res, err := db.Exec("INSERT INTO `badge` (`group_id`,`nick`,`name`,`description`,`image`,`total`,`used`,`user_ids`) VALUES (?,?,?,?,?,?,?,?)",
		GroupID, Nick, Name, Description, Image, Total, Used, UserIDS)

	if err != nil {
		log.Println("(Add_Badge) #SQL:  ", err)
		return 0
	}
	_id, err := res.LastInsertId()
	if err != nil {
		_id = 0
	}
	return int(_id)
}

func Set_Badge(id int, GroupID int, Nick string, Name string, Description string, Image string, Total int, Used int, UserIDS string) int {
	res, err := db.Exec("UPDATE `badge` SET `group_id` = ?,`nick` = ?,`name` = ?,`description` = ?,`image` = ?,`total` = ?,`used` = ?,`user_ids` = ? WHERE `id`=?",
		GroupID, Nick, Name, Description, Image, Total, Used, UserIDS, id)

	if err != nil {
		log.Println("(Set_Badge) #SQL:  ", err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	return int(_rows)
}

func Delete_Badge(id int) int {
	res, err := db.Exec("DELETE FROM `badge` WHERE `id`=?", id)
	if err != nil {
		log.Println("(Delete_Badge) #SQL:  ", err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	return int(_rows)
}

func Get_Badge(id int) *Struct_Get_Badge {
	var s Struct_Get_Badge
	query := "SELECT id,group_id,nick,name,description,image,total,used,user_ids FROM `badge` WHERE `id`=? LIMIT 1"
	err := db.QueryRow(query, id).Scan(
		&s.ID,
		&s.GroupID,
		&s.Nick,
		&s.Name,
		&s.Description,
		&s.Image,
		&s.Total,
		&s.Used,
		&s.UserIDS,
	)
	if err != nil {
		log.Println("(Get_Badge) #SQL:  ", err)
		return nil
	}
	s.ID = id
	return &s
}

// # Badge/List_Badge
type Struct_List_Badge struct {
	ID          int    `db:"id" json:"id"`
	GroupID     int    `db:"group_id" json:"group_id"`
	Nick        string `db:"nick" json:"nick"`
	Name        string `db:"name" json:"name"`
	Description string `db:"description" json:"description"`
	Image       string `db:"image" json:"image"`
	Used        int    `db:"used" json:"used"`
	Total       int    `db:"total" json:"total"`
	UserIDS     string `db:"user_ids" json:"user_ids"`
}

func List_Badge(group_id int) []Struct_List_Badge {
	var l []Struct_List_Badge
	query := "SELECT id,group_id,nick,name,description,image,used,total,user_ids FROM `badge` WHERE `group_id`=?"
	rows, err := db.Query(query, group_id)
	defer rows.Close()
	if err != nil {
		log.Println("(List_Badge) #SQL:  ", err)
		return l
	}
	for rows.Next() {
		var s Struct_List_Badge
		err := rows.Scan(
			&s.ID,
			&s.GroupID,
			&s.Nick,
			&s.Name,
			&s.Description,
			&s.Image,
			&s.Used,
			&s.Total,
			&s.UserIDS,
		)
		if err == nil {
			l = append(l, s)
		}
	}
	return l
}

// # Badge/List_Badge_All
type Struct_List_Badge_All struct {
	ID    int    `db:"id" json:"id"`
	Name  string `db:"name" json:"name"`
	Image string `db:"image" json:"image"`
}

func List_Badge_All() []Struct_List_Badge_All {
	var l []Struct_List_Badge_All
	query := "SELECT id,name,image FROM `badge` "
	rows, err := db.Query(query)
	defer rows.Close()
	if err != nil {
		log.Println("(List_Badge_All) #SQL:  ", err)
		return l
	}
	for rows.Next() {
		var s Struct_List_Badge_All
		err := rows.Scan(
			&s.ID,
			&s.Name,
			&s.Image,
		)
		if err == nil {
			l = append(l, s)
		}
	}
	return l
}

// # Badge/Route_Badge_Add
func Route_Badge_Add(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	group_id := Int(param, "group_id")
	permission := Func_Permission_Power(group_id, user_id)

	if permission.Group == 0 {
		return Error(0, "permission denied")
	}

	name := String(param, "name")
	nick := String(param, "nick")
	description := String(param, "description")
	image := String(param, "image")

	level := String(param, "level")
	total := 0
	turbo := 0.0
	if level == "1/5" {
		total = 1
		turbo = 5.0
	}
	if level == "3/10" {
		total = 3
		turbo = 10.0
	}
	if level == "7/20" {
		total = 7
		turbo = 20.0
	}
	if level == "16/40" {
		total = 16
		turbo = 40.0
	}
	if level == "40/80" {
		total = 40
		turbo = 80.0
	}

	if turbo == 0 {
		return Error(0, "level not found")
	}

	balance := SelectFloat("SELECT turbo FROM `user` WHERE `id`=? LIMIT 1", user_id)
	if balance < turbo {
		return Error(0, "no enough balance")
	}

	//return Success(balance)
	//! Burada EŞZAMANLI Problemi çıkmadan yapılacak

	if len(name) < 3 || len(nick) < 3 || len(description) < 3 {
		return Error(0, "please fill in the required information")
	}

	if !Is_Uploaded_Image_URL(image) {
		return Error(0, "image not found")
	}

	changed := Update("UPDATE `user` SET `turbo`=`turbo`-? WHERE `turbo` > ? AND `id`=?", turbo, turbo, user_id)
	if changed == 1 {
		id := Add_Badge(group_id, nick, name, description, image, total, 0, "")
		Insert("INSERT INTO `turbo_transfer_history` (source_user_id, target_user_id, quantity, message) VALUES(?,?,?,?)",
			user_id, 3, turbo, "action=payment,type=buy-bagde,group_id="+ToString(group_id)+",level="+level+",badge_id="+ToString(id))
		Update("UPDATE `user` SET `turbo`=`turbo`+? WHERE `id`=?", turbo, 3)
		return Success(id)
	} else {
		return Error(0, "image not found")
	}

}

// # Badge/Route_Badge_All
func Route_Badge_All(r *http.Request, param map[string]interface{}) Response {
	return Success(List_Badge_All())
}

// # Badge/Route_Badge_Give
func Route_Badge_Give(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	badge_id := Int(param, "badge_id")
	target_id := Int(param, "user_id")
	badge := Get_Badge(badge_id)
	if badge == nil {
		return Error(0, "badge not found")
	}
	if Func_Permission_Power(badge.GroupID, user_id).Group == 0 {
		return Error(0, "permission denied")
	}
	target_id = SelectInt("SELECT id FROM `user` WHERE id=? LIMIT 1", target_id)
	if target_id == 0 {
		return Error(0, "user not found")
	}
	hasBadge := 0
	if joinReads {
		if Join_User_Has_Badge(target_id, badge.ID) {
			hasBadge = 1
		}
	} else {
		hasBadge = SelectInt("SELECT `id` FROM `user` WHERE FIND_IN_SET(?,`badges`) AND `id`=?", badge.ID, target_id)
	}
	if hasBadge != 0 {
		return Error(0, "user already has badge")
	}

	targetPerm := Func_Permission_Power(badge.GroupID, target_id)
	if targetPerm.IsMember == 0 {
		return Error(0, "user is not group member")
	}

	tx, err := db.Begin()
	if err != nil {
		return Error(0, "error")
	}
	defer tx.Rollback() // On Error Rollback

	hasBalance := UpdateTX(tx, "UPDATE `badge` SET `used`=`used`+1 WHERE `id`=? AND `total`>`used`", badge.ID)
	if hasBalance == 0 {
		return Error(0, "badge balance not enough")
	}

	UpdateTX(tx, "UPDATE `user` SET `badges` = CONCAT_WS(',', NULLIF(`badges`, ''), ?) WHERE `id` = ?", badge.ID, target_id)
	UpdateTX(tx, "UPDATE `badge` SET `user_ids` = CONCAT_WS(',', NULLIF(`user_ids`, ''), ?) WHERE `id` = ?", target_id, badge.ID)

	if err := Sync_UserBadgeTX(tx, target_id, badge.ID); err != nil {
		return Error(0, "error")
	}

	tx.Commit() // Success Commit

	Insert("INSERT INTO `badge_log` (user_id,group_id,badge_id) VALUES(?,?,?)", target_id, badge.GroupID, badge_id)

	return Success(1)
}

// # Badge/Route_Badge_List
func Route_Badge_List(r *http.Request, param map[string]interface{}) Response {
	group_id := Func_Group_ID(param)

	if group_id < 0 {
		return Error(0, "group not found")
	}
	list := List_Badge(group_id)
	return Success(list, ">badges."+ToString(group_id))
}

// # Channel/Add_Channel
type Struct_Get_Channel struct {
	ID                  int    `db:"id" json:"id"`
	Nick                string `db:"nick" json:"nick"`
	Title               string `db:"title" json:"title"`
	Description         string `db:"description" json:"description"`
	Color               string `db:"color" json:"color"`
	Image               string `db:"image" json:"image"`
	Type                int    `db:"type" json:"type"`
	GroupID             int    `db:"group_id" json:"group_id"`
	Data                string `db:"data" json:"data"`
	ReadRoleIDS         string `db:"read_role_ids" json:"read_role_ids"`
	WriteRoleIDS        string `db:"write_role_ids" json:"write_role_ids"`
	ControlRoleIDS      string `db:"control_role_ids" json:"control_role_ids"`
	ReadPlusUserIDS     string `db:"read_plus_user_ids" json:"read_plus_user_ids"`
	ReadMinusUserIDS    string `db:"read_minus_user_ids" json:"read_minus_user_ids"`
	WritePlusUserIDS    string `db:"write_plus_user_ids" json:"write_plus_user_ids"`
	WriteMinusUserIDS   string `db:"write_minus_user_ids" json:"write_minus_user_ids"`
	ControlPlusUserIDS  string `db:"control_plus_user_ids" json:"control_plus_user_ids"`
	ControlMinusUserIDS string `db:"control_minus_user_ids" json:"control_minus_user_ids"`
}

func Add_Channel(Nick string, Title string, Description string, Color string, Image string, Type int, GroupID int, Data string, ReadRoleIDS string, WriteRoleIDS string, ControlRoleIDS string, ReadPlusUserIDS string, ReadMinusUserIDS string, WritePlusUserIDS string, WriteMinusUserIDS string, ControlPlusUserIDS string, ControlMinusUserIDS string) int {
	tx, err := db.Begin()
	if err != nil {
		log.Println("(Add_Channel) #TX:  ", err)
		return 0
	}
	defer tx.Rollback() // commit olmazsa geri al

	res, err := tx.Exec("INSERT INTO `channel` (`nick`,`title`,`description`,`color`,`image`,`type`,`group_id`,`data`,`read_role_ids`,`write_role_ids`,`control_role_ids`,`read_plus_user_ids`,`read_minus_user_ids`,`write_plus_user_ids`,`write_minus_user_ids`,`control_plus_user_ids`,`control_minus_user_ids`) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
		Nick, Title, Description, Color, Image, Type, GroupID, Data, ReadRoleIDS, WriteRoleIDS, ControlRoleIDS, ReadPlusUserIDS, ReadMinusUserIDS, WritePlusUserIDS, WriteMinusUserIDS, ControlPlusUserIDS, ControlMinusUserIDS)

	if err != nil {
		log.Println("(Add_Channel) #SQL:  ", err)
		return 0
	}
	_id, err := res.LastInsertId()
	if err != nil {
		_id = 0
	}
	if _id < 1 {
		return 0 // id bilinmiyorsa join satirlari yazilamaz; tx geri alinir
	}
	if err := Sync_ChannelJoinTX(tx, int(_id), ReadRoleIDS, WriteRoleIDS, ControlRoleIDS, ReadPlusUserIDS, ReadMinusUserIDS, WritePlusUserIDS, WriteMinusUserIDS, ControlPlusUserIDS, ControlMinusUserIDS); err != nil {
		log.Println("(Add_Channel) #JOIN:  ", err)
		return 0
	}
	if err := tx.Commit(); err != nil {
		log.Println("(Add_Channel) #COMMIT:  ", err)
		return 0
	}
	return int(_id)
}

func Set_Channel(id int, Nick string, Title string, Description string, Color string, Image string, Type int, GroupID int, Data string, ReadRoleIDS string, WriteRoleIDS string, ControlRoleIDS string, ReadPlusUserIDS string, ReadMinusUserIDS string, WritePlusUserIDS string, WriteMinusUserIDS string, ControlPlusUserIDS string, ControlMinusUserIDS string) int {
	tx, err := db.Begin()
	if err != nil {
		log.Println("(Set_Channel) #TX:  ", err)
		return 0
	}
	defer tx.Rollback() // commit olmazsa geri al

	res, err := tx.Exec("UPDATE `channel` SET `nick` = ?,`title` = ?,`description` = ?,`color` = ?,`image` = ?,`type` = ?,`group_id` = ?,`data` = ?,`read_role_ids` = ?,`write_role_ids` = ?,`control_role_ids` = ?,`read_plus_user_ids` = ?,`read_minus_user_ids` = ?,`write_plus_user_ids` = ?,`write_minus_user_ids` = ?,`control_plus_user_ids` = ?,`control_minus_user_ids` = ? WHERE `id`=?",
		Nick, Title, Description, Color, Image, Type, GroupID, Data, ReadRoleIDS, WriteRoleIDS, ControlRoleIDS, ReadPlusUserIDS, ReadMinusUserIDS, WritePlusUserIDS, WriteMinusUserIDS, ControlPlusUserIDS, ControlMinusUserIDS, id)

	if err != nil {
		log.Println("(Set_Channel) #SQL:  ", err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	if err := Sync_ChannelJoinTX(tx, id, ReadRoleIDS, WriteRoleIDS, ControlRoleIDS, ReadPlusUserIDS, ReadMinusUserIDS, WritePlusUserIDS, WriteMinusUserIDS, ControlPlusUserIDS, ControlMinusUserIDS); err != nil {
		log.Println("(Set_Channel) #JOIN:  ", err)
		return 0
	}
	if err := tx.Commit(); err != nil {
		log.Println("(Set_Channel) #COMMIT:  ", err)
		return 0
	}
	return int(_rows)
}

func Delete_Channel(id int) int {
	tx, err := db.Begin()
	if err != nil {
		log.Println("(Delete_Channel) #TX:  ", err)
		return 0
	}
	defer tx.Rollback() // commit olmazsa geri al

	if err := Delete_ChannelJoinTX(tx, id); err != nil {
		log.Println("(Delete_Channel) #JOIN:  ", err)
		return 0
	}
	res, err := tx.Exec("DELETE FROM `channel` WHERE `id`=?", id)
	if err != nil {
		log.Println("(Delete_Channel) #SQL:  ", err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	if err := tx.Commit(); err != nil {
		log.Println("(Delete_Channel) #COMMIT:  ", err)
		return 0
	}
	return int(_rows)
}

func Get_Channel(id int) *Struct_Get_Channel {
	var s Struct_Get_Channel
	query := "SELECT `nick`, `title`, `description`, `color`, `image`, `type`, `group_id`,`data`, `read_role_ids`, `write_role_ids`, `control_role_ids`, `read_plus_user_ids`, `read_minus_user_ids`," +
		"`write_plus_user_ids`, `write_minus_user_ids`," +
		"`control_plus_user_ids`, `control_minus_user_ids`" +
		"" +
		"FROM `channel`  WHERE `id`=? LIMIT 1"
	err := db.QueryRow(query, id).Scan(
		&s.Nick,
		&s.Title,
		&s.Description,
		&s.Color,
		&s.Image,
		&s.Type,
		&s.GroupID,
		&s.Data,
		&s.ReadRoleIDS,
		&s.WriteRoleIDS,
		&s.ControlRoleIDS,
		&s.ReadPlusUserIDS,
		&s.ReadMinusUserIDS,
		&s.WritePlusUserIDS,
		&s.WriteMinusUserIDS,
		&s.ControlPlusUserIDS,
		&s.ControlMinusUserIDS,
	)
	if err != nil {
		log.Println("(Get_Channel) #SQL:  ", err)
		return nil
	}
	s.ID = id
	return &s
}

// # Channel/Can_Read_Channel_IDS
func Can_Read_Channel_IDS(group_id int, user_id int) []int {
	var l []int

	owner_id := SelectInt("SELECT `owner_id` FROM `group` WHERE `id`=?", group_id)
	var query string
	if joinReads {
		// Asama 4: rol listesi member_role, kanal izinleri channel_role_permission'dan.
		role_ids := SplitInt(Join_Member_RoleIDS(group_id, user_id))
		if owner_id == user_id {
			query = "SELECT `id` FROM `channel` WHERE `group_id`=?"
		} else {
			query = "SELECT `id` FROM `channel` WHERE `group_id`=? AND (EXISTS (SELECT 1 FROM `channel_role_permission` WHERE `channel_id`=`channel`.`id` AND `permission`='read' AND `role_id` IN (0,-1"
			for _, val := range role_ids {
				query += "," + IntegerToString(val)
			}
			query += ")))"
		}
	} else {
		role_ids := SplitInt(Model_Member_RoleIDS(group_id, user_id))

		if owner_id == user_id {
			query = "SELECT `id` FROM `channel` WHERE `group_id`=?"
		} else {
			query = "SELECT `id` FROM `channel` WHERE `group_id`=? AND ( FIND_IN_SET(0,`read_role_ids`) OR FIND_IN_SET(-1,`read_role_ids`)"
			for _, val := range role_ids {
				query += "OR FIND_IN_SET( " + IntegerToString(val) + ", `read_role_ids`)"
			}
			query += ")"
		}
	}

	rows, err := db.Query(query, group_id)
	if err != nil {
		return l
	}
	defer rows.Close()
	for rows.Next() {
		var s int
		err := rows.Scan(&s)
		if err == nil {
			l = append(l, s)
		}
	}
	return l

}

//# Channel/Func_List_Channels

// # Channel/List_Channels
type Struct_List_Channels struct {
	ID                  int    `db:"id" json:"id"`
	Image               string `db:"image" json:"image"`
	Nick                string `db:"nick" json:"nick"`
	Title               string `db:"title" json:"title"`
	Description         string `db:"description" json:"description"`
	Color               string `db:"color" json:"color"`
	Type                int    `db:"type" json:"type"`
	GroupID             int    `db:"group_id" json:"group_id"`
	Data                string `db:"data" json:"data"`
	ReadRoleIDS         string `db:"read_role_ids" json:"read_role_ids"`
	WriteRoleIDS        string `db:"write_role_ids" json:"write_role_ids"`
	ControlRoleIDS      string `db:"control_role_ids" json:"control_role_ids"`
	ReadPlusUserIDS     string `db:"read_plus_user_ids" json:"read_plus_user_ids"`
	ReadMinusUserIDS    string `db:"read_minus_user_ids" json:"read_minus_user_ids"`
	WritePlusUserIDS    string `db:"write_plus_user_ids" json:"write_plus_user_ids"`
	WriteMinusUserIDS   string `db:"write_minus_user_ids" json:"write_minus_user_ids"`
	ControlPlusUserIDS  string `db:"control_plus_user_ids" json:"control_plus_user_ids"`
	ControlMinusUserIDS string `db:"control_minus_user_ids" json:"control_minus_user_ids"`
	Order               int    `db:"order" json:"order"`
	CreatedAt           string `db:"created_at" json:"created_at"`
	UpdatedAt           string `db:"updated_at" json:"updated_at"`
	GroupNick           string `db:"group_nick" json:"group_nick"`
}

func List_Channels(group_id int, channel_ids string) []Struct_List_Channels {
	var l []Struct_List_Channels
	query := "SELECT  " +
		" " +
		"channel.id, " +
		"channel.image, " +
		"channel.nick, " +
		"channel.title, " +
		"channel.description, " +
		"channel.color, " +
		"channel.type, " +
		"channel.group_id, " +
		"channel.data, " +
		"channel.read_role_ids, " +
		"channel.write_role_ids, " +
		"channel.control_role_ids, " +
		"channel.read_plus_user_ids, " +
		"channel.read_minus_user_ids, " +
		"channel.write_plus_user_ids, " +
		"channel.write_minus_user_ids, " +
		"channel.control_plus_user_ids, " +
		"channel.control_minus_user_ids, " +
		"channel.order, " +
		"channel.created_at, " +
		"channel.updated_at, " +
		"`group`.nick AS group_nick " +
		" " +
		"FROM `channel` " +
		"LEFT JOIN `group` " +
		"ON `group`.id=`channel`.group_id " +
		"WHERE `channel`.group_id = ? AND FIND_IN_SET(`channel`.id, ? )"
	rows, err := db.Query(query, group_id, channel_ids)
	defer rows.Close()
	if err != nil {
		log.Println("(List_Channels) #SQL:  ", err)
		return l
	}
	for rows.Next() {
		var s Struct_List_Channels
		err := rows.Scan(
			&s.ID,
			&s.Image,
			&s.Nick,
			&s.Title,
			&s.Description,
			&s.Color,
			&s.Type,
			&s.GroupID,
			&s.Data,
			&s.ReadRoleIDS,
			&s.WriteRoleIDS,
			&s.ControlRoleIDS,
			&s.ReadPlusUserIDS,
			&s.ReadMinusUserIDS,
			&s.WritePlusUserIDS,
			&s.WriteMinusUserIDS,
			&s.ControlPlusUserIDS,
			&s.ControlMinusUserIDS,
			&s.Order,
			&s.CreatedAt,
			&s.UpdatedAt,
			&s.GroupNick,
		)
		if err == nil {
			l = append(l, s)
		}
	}
	return l
}

// # Channel/List_Readable_Channel_In_Group
type Struct_List_Readable_Channel_In_Group struct {
	ID               int    `db:"id" json:"id"`
	Image            string `db:"image" json:"image"`
	Nick             string `db:"nick" json:"nick"`
	Title            string `db:"title" json:"title"`
	Description      string `db:"description" json:"description"`
	Color            string `db:"color" json:"color"`
	Type             int    `db:"type" json:"type"`
	GroupID          int    `db:"group_id" json:"group_id"`
	Data             string `db:"data" json:"data"`
	ReadRoleIDS      string `db:"read_role_ids" json:"read_role_ids"`
	WriteRoleIDS     string `db:"write_role_ids" json:"write_role_ids"`
	ControlRoleIDS   string `db:"control_role_ids" json:"control_role_ids"`
	ReadPlusUserIDS  string `db:"read_plus_user_ids" json:"read_plus_user_ids"`
	ReadMinusUserIDS string `db:"read_minus_user_ids" json:"read_minus_user_ids"`
	Order            int    `db:"order" json:"order"`
	CreatedAt        string `db:"created_at" json:"created_at"`
	UpdatedAt        string `db:"updated_at" json:"updated_at"`
}

func List_Readable_Channel_In_Group(group_id int) []Struct_List_Readable_Channel_In_Group {
	var l []Struct_List_Readable_Channel_In_Group
	query := "SELECT " +
		" " +
		"`id`, " +
		"`image`, " +
		"`nick`, " +
		"`title`, " +
		"`description`, " +
		"`color`, " +
		"`type`, " +
		"`group_id`, " +
		"`data`, " +
		"`read_role_ids`, " +
		"`write_role_ids`, " +
		"`control_role_ids`, " +
		"`read_plus_user_ids`, " +
		"`read_minus_user_ids`, " +
		"`order`, " +
		"`created_at`, " +
		"`updated_at` " +
		" " +
		"FROM `channel` WHERE `group_id`=?"
	rows, err := db.Query(query, group_id)
	defer rows.Close()
	if err != nil {
		log.Println("(List_Readable_Channel_In_Group) #SQL:  ", err)
		return l
	}
	for rows.Next() {
		var s Struct_List_Readable_Channel_In_Group
		err := rows.Scan(
			&s.ID,
			&s.Image,
			&s.Nick,
			&s.Title,
			&s.Description,
			&s.Color,
			&s.Type,
			&s.GroupID,
			&s.Data,
			&s.ReadRoleIDS,
			&s.WriteRoleIDS,
			&s.ControlRoleIDS,
			&s.ReadPlusUserIDS,
			&s.ReadMinusUserIDS,
			&s.Order,
			&s.CreatedAt,
			&s.UpdatedAt,
		)
		if err == nil {
			l = append(l, s)
		}
	}
	return l
}

// # Channel/Route_Channel_Add
func Route_Channel_Add(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(0, "user not found")
	}
	group_id := Int(param, "group_id")
	if group_id < 1 {
		return Error(0, "group not found")
	}

	access := Func_Permission_Power(group_id, user_id)
	if access.Channel == 0 {
		return Error(0, "permission denied")
	}

	Nick := String(param, "nick")
	Title := String(param, "title")
	Description := String(param, "description")
	Color := String(param, "color")
	Image := String(param, "image")
	Type := Int(param, "type")
	Data := String(param, "data")
	ReadRoleIds := String(param, "read_role_ids")
	WriteRoleIds := String(param, "write_role_ids")
	ControlRoleIds := String(param, "control_role_ids")
	ReadPlusUserIds := String(param, "read_plus_user_ids")
	ReadMinusUserIds := String(param, "read_minus_user_ids")
	WritePlusUserIds := String(param, "write_plus_user_ids")
	WriteMinusUserIds := String(param, "write_minus_user_ids")
	ControlPlusUserIds := String(param, "control_plus_user_ids")
	ControlMinusUserIds := String(param, "control_minus_user_ids")

	Nick = Slugify(Nick)
	if len(Nick) < 3 {
		return Error(nil, "channel nick must min 3 char")
	}

	log.Println(Image)
	if Image != "" && !Is_Uploaded_Image_URL(Image) {
		return Error(0, "image not found")
	}

	id := Add_Channel(Nick, Title, Description, Color, Image, Type, group_id, Data, ReadRoleIds, WriteRoleIds, ControlRoleIds, ReadPlusUserIds, ReadMinusUserIds, WritePlusUserIds, WriteMinusUserIds, ControlPlusUserIds, ControlMinusUserIds)
	//id := Add_Channel(Nick,Title,Description,Color,Image,Type,group_id,ReadRoleIds,WriteRoleIds,ControlRoleIds,Data,ReadPlusUserIds,ReadMinusUserIds)

	if id == 0 {
		return Error(0, "same channel error")
	}

	defer Signal(group_id, 0, 0, ">groups."+IntegerToString(group_id)+".$channel."+IntegerToString(id)+" "+ToJson(Get_Channel(id)))

	return Success(id, "channel created")
}

// # Channel/Route_Channel_Del
func Route_Channel_Del(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(0, "user not found")
	}

	channel_id := Int(param, "channel_id")
	if channel_id < 1 {
		return Error(0, "channel not found")
	}
	channel := Get_Channel(channel_id)
	if channel == nil {
		return Error(0, "channel not found")
	}

	access := Func_Permission_Power(channel.GroupID, user_id)

	if access.Channel == 0 {
		return Error(0, "permission problem")
	}

	defer Signal(channel.GroupID, 0, 0, "-groups."+IntegerToString(channel.GroupID)+".$channel."+IntegerToString(channel_id))

	return Success(Delete_Channel(channel_id), "channel deleted")

}

// # Channel/Route_Channel_Detail
type Channel_Detail_Struct struct {
	read_plus_users     []Struct_List_Users `json:"read_plus_users"`
	read_minus_users    []Struct_List_Users `json:"read_minus_users"`
	write_plus_users    []Struct_List_Users `json:"write_plus_users"`
	write_minus_users   []Struct_List_Users `json:"write_minus_users"`
	control_plus_users  []Struct_List_Users `json:"control_plus_users"`
	control_minus_users []Struct_List_Users `json:"control_minus_users"`
}

func Route_Channel_Detail(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	channel_id := Int(param, "channel_id")
	if channel_id < 1 {
		return Error(0, "channel not found")
	}
	channel := Get_Channel(channel_id)
	if channel == nil {
		return Error(0, "channel not found")
	}

	power := Func_Permission_Power(channel.GroupID, user_id)
	if power.Channel == 0 {
		return Error(0, "permission denied")
	}

	response := Channel_Detail_Struct{
		read_plus_users:     make([]Struct_List_Users, 0),
		read_minus_users:    make([]Struct_List_Users, 0),
		write_plus_users:    make([]Struct_List_Users, 0),
		write_minus_users:   make([]Struct_List_Users, 0),
		control_plus_users:  make([]Struct_List_Users, 0),
		control_minus_users: make([]Struct_List_Users, 0),
	}
	ReadPlusUserIDS := JoinInt(SplitInt(channel.ReadPlusUserIDS))
	ReadMinusUserIDS := JoinInt(SplitInt(channel.ReadMinusUserIDS))
	WritePlusUserIDS := JoinInt(SplitInt(channel.WritePlusUserIDS))
	WriteMinusUserIDS := JoinInt(SplitInt(channel.WriteMinusUserIDS))
	ControlPlusUserIDS := JoinInt(SplitInt(channel.ControlPlusUserIDS))
	ControlMinusUserIDS := JoinInt(SplitInt(channel.ControlMinusUserIDS))

	if ReadPlusUserIDS != "" {
		response.read_plus_users = List_Users(ReadPlusUserIDS)
	}
	if ReadMinusUserIDS != "" {
		response.read_minus_users = List_Users(ReadMinusUserIDS)
	}
	if WritePlusUserIDS != "" {
		response.write_plus_users = List_Users(WritePlusUserIDS)
	}
	if WriteMinusUserIDS != "" {
		response.write_minus_users = List_Users(WriteMinusUserIDS)
	}
	if ControlPlusUserIDS != "" {
		response.control_plus_users = List_Users(ControlPlusUserIDS)
	}
	if ControlMinusUserIDS != "" {
		response.control_minus_users = List_Users(ControlMinusUserIDS)
	}

	return Success(map[string][]Struct_List_Users{
		"read_plus_users":     response.read_plus_users,
		"read_minus_users":    response.read_minus_users,
		"write_plus_users":    response.write_plus_users,
		"write_minus_users":   response.write_minus_users,
		"control_plus_users":  response.control_plus_users,
		"control_minus_users": response.control_minus_users,
	})
}

//# Channel/Route_Channel_Get

func Route_Channel_Get(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	channel_id := Int(param, "channel_id")
	if channel_id < 1 {
		return Error(0, "channel not found")
	}
	channel := Get_Channel(channel_id)
	if channel == nil {
		return Error(0, "channel not found")
	}
	power := Func_Permission_Channel(channel_id, user_id)
	if power&1 == 0 {
		return Error(0, "permission denied")
	}
	return Success(channel)
}

// # Channel/Route_Channel_List
func Route_Channel_List(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	group_id := Func_Group_ID(param)
	if group_id < 1 {
		return Error(nil, "group not found")
	}

	read_channels := JoinInt(Can_Read_Channel_IDS(group_id, user_id))

	return Success(List_Channels(group_id, read_channels))
}

// # Channel/Route_Channel_Options_Set
func Route_Channel_Options_Set(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(0, "user not found")
	}
	channel_id := Int(param, "channel_id")
	if channel_id < 1 {
		return Error(0, "group not found")
	}

	channel := Get_Channel(channel_id)
	if channel == nil {
		return Error(0, "channel not found")
	}

	access := Func_Permission_Power(channel.GroupID, user_id)
	if access.Channel == 0 {
		return Error(0, "permission denied")
	}

	var updated int

	tx, err := db.Begin()
	if err != nil {
		return Error(0, "error")
	}
	defer tx.Rollback() // commit olmazsa geri al

	for _, t := range []string{"add", "del"} {
		for _, o := range []string{"read", "write", "control"} {
			for _, pm := range []string{"plus", "minus"} {
				val := Int(param, t+"_"+o+"_"+pm+"_user_id")
				column := o + "_" + pm + "_user_ids"
				if val != 0 {
					x := ToString(val)
					isAllow := 0
					if pm == "plus" {
						isAllow = 1
					}
					if t == "add" {
						res, err := tx.Exec("UPDATE channel SET "+column+" = CONCAT("+column+", ',"+x+"') WHERE "+column+" NOT LIKE '"+x+"' AND "+column+" NOT LIKE '"+x+",%' AND "+column+" NOT LIKE '%,"+x+"' AND "+column+" NOT LIKE '%,"+x+",%' AND id=?", channel_id)
						if err != nil {
							log.Println("(Route_Channel_Options_Set) #SQL:  ", err)
							return Error(0, "error")
						}
						if rows, err := res.RowsAffected(); err == nil {
							updated += int(rows)
						}
						if _, err := tx.Exec("INSERT INTO `channel_user_permission` (`channel_id`,`permission`,`user_id`,`is_allow`) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE `is_allow`=VALUES(`is_allow`)", channel_id, o, val, isAllow); err != nil {
							log.Println("(Route_Channel_Options_Set) #JOIN:  ", err)
							return Error(0, "error")
						}
					} else {
						res, err := tx.Exec("UPDATE channel SET "+column+" = TRIM(BOTH ',' FROM REPLACE(CONCAT(',', "+column+", ','), ',"+x+",', ',')) WHERE id = ?", channel_id)
						if err != nil {
							log.Println("(Route_Channel_Options_Set) #SQL:  ", err)
							return Error(0, "error")
						}
						if rows, err := res.RowsAffected(); err == nil {
							updated += int(rows)
						}
						if _, err := tx.Exec("DELETE FROM `channel_user_permission` WHERE `channel_id`=? AND `permission`=? AND `user_id`=? AND `is_allow`=?", channel_id, o, val, isAllow); err != nil {
							log.Println("(Route_Channel_Options_Set) #JOIN:  ", err)
							return Error(0, "error")
						}
					}
				}
			}
		}
	}

	if err := tx.Commit(); err != nil {
		log.Println("(Route_Channel_Options_Set) #COMMIT:  ", err)
		return Error(0, "error")
	}

	//defer Signal(channel.GroupID,0,0,">groups."+IntegerToString(channel.GroupID)+".$channel."+IntegerToString(channel_id) + " " + ToJson(Get_Channel(channel_id))  )
	if updated == 0 {
		return Success(updated, "channel unchanged")
	} else {
		return Success(updated, "channel updated")
	}
}

// # Channel/Route_Channel_Set
func Route_Channel_Set(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(0, "user not found")
	}
	channel_id := Int(param, "channel_id")
	if channel_id < 1 {
		return Error(0, "group not found")
	}

	channel := Get_Channel(channel_id)
	if channel == nil {
		return Error(0, "channel not found")
	}

	access := Func_Permission_Power(channel.GroupID, user_id)
	if access.Channel == 0 {
		return Error(0, "permission denied")
	}

	Nick := String(param, "nick")
	Title := String(param, "title")
	Description := String(param, "description")
	Color := String(param, "color")
	Image := String(param, "image")
	Type := Int(param, "type")
	Data := String(param, "data")
	ReadRoleIds := String(param, "read_role_ids")
	WriteRoleIds := String(param, "write_role_ids")
	ControlRoleIds := String(param, "control_role_ids")
	ReadPlusUserIds := String(param, "read_plus_user_ids")
	ReadMinusUserIds := String(param, "read_minus_user_ids")
	WritePlusUserIds := String(param, "write_plus_user_ids")
	WriteMinusUserIds := String(param, "write_minus_user_ids")
	ControlPlusUserIds := String(param, "control_plus_user_ids")
	ControlMinusUserIds := String(param, "control_minus_user_ids")

	Nick = Slugify(Nick)
	if len(Nick) < 3 {
		return Error(nil, "channel nick must min 3 char")
	}

	if Image != "" && !Is_Uploaded_Image_URL(Image) {
		return Error(0, "image not found")
	}

	if channel.Type == -20 {
		Type = -20
		Data = channel.Data
	}

	changed := Set_Channel(channel_id, Nick, Title, Description, Color, Image, Type, channel.GroupID, Data, ReadRoleIds, WriteRoleIds, ControlRoleIds, ReadPlusUserIds, ReadMinusUserIds, WritePlusUserIds, WriteMinusUserIds, ControlPlusUserIds, ControlMinusUserIds)

	defer Signal(channel.GroupID, 0, 0, ">groups."+IntegerToString(channel.GroupID)+".$channel."+IntegerToString(channel_id)+" "+ToJson(Get_Channel(channel_id)))

	return Success(changed, "channel updated")
}

// # Channel/Route_Channel_Show
func Route_Channel_Show(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)

	group_id := Func_Group_ID(param)
	if group_id < 1 {
		return Error(nil, "group not found")
	}

	channel_nick := String(param, "channel_nick")
	channel_id := SelectInt("SELECT id FROM `channel` WHERE `group_id`=? AND `nick`=?", group_id, channel_nick)
	if channel_id < 1 {
		return Error(nil, "channel not found")
	}

	channel := Get_Channel(channel_id)
	if channel == nil {
		return Error(nil, "channel not found")
	}

	power := Func_Permission_Channel(channel_id, user_id)
	if power == 0 {
		return Error(nil, "you have not permission enter this room")
	}

	//@ Market Uygulaması
	if channel.Type == -20 {
		link := SelectString("SELECT `link` FROM `app` WHERE `id`=?", channel.Data)
		if link != "" {
			search := ""
			search += "topluyo_group_nick=" + SelectString("SELECT `nick` FROM `group` WHERE `id`=?", channel.GroupID)
			if user_id > 0 {
				search += "&topluyo_user_nick=" + SelectString("SELECT `nick` FROM `user` WHERE `id`=?", user_id)
				search += "&topluyo_user_image=" + SelectString("SELECT `image` FROM `user` WHERE `id`=?", user_id)
				search += "&topluyo_user_badges=" + SelectString("SELECT `badges` FROM `user` WHERE `id`=?", user_id)
			} else {
				search += "&topluyo_user_nick=guest"
			}
			search += "&topluyo_control_power=" + ToString(Func_Permission_Channel(channel_id, user_id))
			search += "&topluyo_channel_code=" + md5_hash("ChannelHash!"+ToString(channel_id)+"Group"+ToString(channel.GroupID))
			search += "&topluyo_channel_id=" + ToString(channel_id)

			link += "#" + search
			return Success(map[string]interface{}{
				"channel": channel,
				"link":    link,
				"power":   power,
			})
		}
	}

	//@ WebUygulaması
	if channel.Type == 10 || channel.Type == 20 {
		link := channel.Data
		if link != "" {
			search := ""
			search += "topluyo_group_nick=" + SelectString("SELECT `nick` FROM `group` WHERE `id`=?", channel.GroupID)
			if user_id > 0 {
				search += "&topluyo_user_nick=" + SelectString("SELECT `nick` FROM `user` WHERE `id`=?", user_id)
				search += "&topluyo_user_image=" + SelectString("SELECT `image` FROM `user` WHERE `id`=?", user_id)
				search += "&topluyo_user_badges=" + SelectString("SELECT `badges` FROM `user` WHERE `id`=?", user_id)
			} else {
				search += "&topluyo_user_nick=guest"
			}
			search += "&topluyo_control_power=" + ToString(Func_Permission_Channel(channel_id, user_id))
			search += "&topluyo_channel_code=" + md5_hash("ChannelHash!"+ToString(channel_id)+"Group"+ToString(channel.GroupID))
			search += "&topluyo_channel_id=" + ToString(channel_id)

			link += "#" + search
			return Success(map[string]interface{}{
				"channel": channel,
				"link":    link,
				"power":   power,
			})
		}
	}

	//@ Metin Kanalları
	if channel.Type == 0 || channel.Type == 1 {
		posts := List_Post(channel.ID, 0, 999999999)
		return Success(map[string]interface{}{
			"channel": channel,
			"posts":   posts,
			"power":   power,
		})

	}

	//@ Ses Kanalları
	if channel.Type == 2 {
		link := ""

		search := ""
		search += "topluyo_group_nick=" + SelectString("SELECT `nick` FROM `group` WHERE `id`=?", channel.GroupID)
		if user_id > 0 {
			search += "&topluyo_user_nick=" + SelectString("SELECT `nick` FROM `user` WHERE `id`=?", user_id)
			search += "&topluyo_user_image=" + SelectString("SELECT `image` FROM `user` WHERE `id`=?", user_id)
			search += "&topluyo_user_badges=" + SelectString("SELECT `badges` FROM `user` WHERE `id`=?", user_id)
		} else {
			search += "&topluyo_user_nick=guest"
		}
		search += "&topluyo_control_power=" + ToString(Func_Permission_Channel(channel_id, user_id))
		search += "&topluyo_channel_code=" + md5_hash("ChannelHash!"+ToString(channel_id)+"Group"+ToString(channel.GroupID))
		search += "&topluyo_channel_id=" + ToString(channel_id)
		link = "#" + search

		return Success(map[string]interface{}{
			"channel": channel,
			"link":    link,
			"power":   power,
		})
	}

	return Error(nil, "channel has not link")
}

// # Channel/Route_Channel_Show_Info
func Route_Channel_Show_Info(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)

	channel_id := Int(param, "channel_id", 0)
	if channel_id == 0 {
		group_id := Func_Group_ID(param)
		if group_id < 1 {
			return Error(nil, "group not found")
		}

		channel_nick := String(param, "channel_nick")
		channel_id = SelectInt("SELECT id FROM `channel` WHERE `group_id`=? AND `nick`=?", group_id, channel_nick)
		if channel_id < 1 {
			return Error(nil, "channel not found")
		}
	}

	channel := Get_Channel(channel_id)
	if channel == nil {
		return Error(nil, "channel not found")
	}

	power := Func_Permission_Channel(channel_id, user_id)
	if power == 0 {
		return Error(nil, "you have not permission enter this room")
	}

	//@ Market Uygulaması
	if channel.Type == -20 {
		link := SelectString("SELECT `link` FROM `app` WHERE `id`=?", channel.Data)
		if link != "" {
			search := ""
			search += "topluyo_group_nick=" + SelectString("SELECT `nick` FROM `group` WHERE `id`=?", channel.GroupID)
			if user_id > 0 {
				search += "&topluyo_user_nick=" + SelectString("SELECT `nick` FROM `user` WHERE `id`=?", user_id)
				search += "&topluyo_user_image=" + SelectString("SELECT `image` FROM `user` WHERE `id`=?", user_id)
				search += "&topluyo_user_badges=" + SelectString("SELECT `badges` FROM `user` WHERE `id`=?", user_id)
			} else {
				search += "&topluyo_user_nick=guest"
			}
			search += "&topluyo_control_power=" + ToString(Func_Permission_Channel(channel_id, user_id))
			search += "&topluyo_channel_code=" + md5_hash("ChannelHash!"+ToString(channel_id)+"Group"+ToString(channel.GroupID))
			search += "&topluyo_channel_id=" + ToString(channel_id)

			link += "#" + search
			return Success(map[string]interface{}{
				"channel": channel,
				"link":    link,
				"power":   power,
			})
		}
	}

	//@ WebUygulaması
	if channel.Type == 10 || channel.Type == 20 {
		link := channel.Data
		if link != "" {
			search := ""
			search += "topluyo_group_nick=" + SelectString("SELECT `nick` FROM `group` WHERE `id`=?", channel.GroupID)
			if user_id > 0 {
				search += "&topluyo_user_nick=" + SelectString("SELECT `nick` FROM `user` WHERE `id`=?", user_id)
				search += "&topluyo_user_image=" + SelectString("SELECT `image` FROM `user` WHERE `id`=?", user_id)
				search += "&topluyo_user_badges=" + SelectString("SELECT `badges` FROM `user` WHERE `id`=?", user_id)
			} else {
				search += "&topluyo_user_nick=guest"
			}
			search += "&topluyo_control_power=" + ToString(Func_Permission_Channel(channel_id, user_id))
			search += "&topluyo_channel_code=" + md5_hash("ChannelHash!"+ToString(channel_id)+"Group"+ToString(channel.GroupID))
			search += "&topluyo_channel_id=" + ToString(channel_id)

			link += "#" + search
			return Success(map[string]interface{}{
				"channel": channel,
				"link":    link,
				"power":   power,
			})
		}
	}

	//@ Metin Kanalları
	if channel.Type == 0 || channel.Type == 1 {
		posts := List_Post(channel.ID, 0, 999999999)
		return Success(map[string]interface{}{
			"channel": channel,
			"posts":   posts,
			"power":   power,
		})

	}

	//@ Ses Kanalları
	if channel.Type == 2 {
		link := ""

		search := ""
		search += "topluyo_group_nick=" + SelectString("SELECT `nick` FROM `group` WHERE `id`=?", channel.GroupID)
		if user_id > 0 {
			search += "&topluyo_user_nick=" + SelectString("SELECT `nick` FROM `user` WHERE `id`=?", user_id)
			search += "&topluyo_user_image=" + SelectString("SELECT `image` FROM `user` WHERE `id`=?", user_id)
			search += "&topluyo_user_badges=" + SelectString("SELECT `badges` FROM `user` WHERE `id`=?", user_id)
		} else {
			search += "&topluyo_user_nick=guest"
		}
		search += "&topluyo_control_power=" + ToString(Func_Permission_Channel(channel_id, user_id))
		search += "&topluyo_channel_code=" + md5_hash("ChannelHash!"+ToString(channel_id)+"Group"+ToString(channel.GroupID))
		search += "&topluyo_channel_id=" + ToString(channel_id)
		link = "#" + search

		return Success(map[string]interface{}{
			"channel": channel,
			"link":    link,
			"power":   power,
		})
	}

	return Error(nil, "channel has not link")
}

// # Channel/Route_Channel_Sort
func Route_Channel_Sort(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(0, "user not found")
	}

	group_id := Int(param, "group_id")

	access := Func_Permission_Power(group_id, user_id)
	if access.Channel == 0 {
		return Error(0, "permission problem")
	}

	channel_ids := String(param, "channel_ids")
	ids := SplitInt(channel_ids)

	for index, id := range ids {
		db.Exec("UPDATE `channel` SET `order` = ? WHERE `id`=? AND `group_id`=?", index, id, group_id)
	}

	defer Signal(group_id, 0, 0, "channel:"+channel_ids)

	return Success(1)
}

// # Crew/Add_Crew
type Struct_Get_Crew struct {
	ID      int    `db:"name" json:"id"`
	GroupID int    `db:"group_id" json:"group_id"`
	Name    string `db:"name" json:"name"`
	Color   string `db:"color" json:"color"`
	Image   string `db:"image" json:"image"`
	Order   int    `db:"order" json:"order"`
}

func Add_Crew(GroupID int, Name string, Color string, Image string, Order int) int {
	res, err := db.Exec("INSERT INTO `crew` (`group_id`,`name`,`color`,`image`,`order`) VALUES (?,?,?,?,?)",
		GroupID, Name, Color, Image, Order)

	if err != nil {
		log.Println(err)
		return 0
	}
	_id, err := res.LastInsertId()
	if err != nil {
		_id = 0
	}
	return int(_id)
}

func Set_Crew(id int, GroupID int, Name string, Color string, Image string, Order int) int {
	res, err := db.Exec("UPDATE `crew` SET `group_id` = ?,`name` = ?,`color` = ?,`image` = ?,`order` = ? WHERE `id`=?",
		GroupID, Name, Color, Image, Order, id)

	if err != nil {
		log.Println(err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	return int(_rows)
}

func Delete_Crew(id int) int {
	res, err := db.Exec("DELETE FROM `crew` WHERE `id`=?", id)
	if err != nil {
		log.Println(err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	return int(_rows)
}

func Get_Crew(id int) *Struct_Get_Crew {
	var s Struct_Get_Crew
	query := "SELECT `group_id`, `name`, `color`, `image`,`order` FROM `crew`  WHERE `id`=? LIMIT 1"
	err := db.QueryRow(query, id).Scan(
		&s.GroupID,
		&s.Name,
		&s.Color,
		&s.Image,
		&s.Order,
	)
	if err != nil {
		log.Println(err)
		return nil
	}
	s.ID = id
	return &s
}

// # Crew/List_Crew
type Struct_List_Crew struct {
	ID      int    `db:"id" json:"id"`
	GroupID int    `db:"group_id" json:"group_id"`
	Name    string `db:"name" json:"name"`
	Color   string `db:"color" json:"color"`
	Order   int    `db:"order" json:"order"`
	Image   string `db:"image" json:"image"`
}

func List_Crew(group_id int) []Struct_List_Crew {
	var l []Struct_List_Crew
	query := "SELECT * FROM `crew` WHERE `group_id`=?"
	rows, err := db.Query(query, group_id)
	defer rows.Close()
	if err != nil {
		return l
	}
	for rows.Next() {
		var s Struct_List_Crew
		err := rows.Scan(
			&s.ID,
			&s.GroupID,
			&s.Name,
			&s.Color,
			&s.Order,
			&s.Image,
		)
		if err == nil {
			l = append(l, s)
		}
	}
	return l
}

// # Crew/Route_Crew_Add
func Route_Crew_Add(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(0, "user not found")
	}

	group_id := Int(param, "group_id")
	if group_id < 1 {
		return Error(0, "group not found")
	}

	access := Func_Permission_Power(group_id, user_id)
	if access.Role == 0 {
		return Error(0, "permission problem")
	}

	crew_count := SelectInt("SELECT COUNT(`id`) FROM `crew` WHERE `group_id`=?", group_id)
	if crew_count > 31 {
		return Error(nil, "crew count can be max 32")
	}

	name := String(param, "name")
	if len(name) < 3 {
		return Error(0, "crew name length must be at least 3 characters")
	}
	color := String(param, "color")
	image := String(param, "image")

	if image != "" && !Is_Uploaded_Image_URL(image) {
		return Error(0, "image not found")
	}
	id := Add_Crew(group_id, name, color, image, 9999999)

	defer Signal(group_id, 0, 0, ">groups."+IntegerToString(group_id)+".$crew."+IntegerToString(id)+" "+ToJson(Get_Crew(id)))
	return Success(id)
}

// # Crew/Route_Crew_Del
func Route_Crew_Del(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(0, "user not found")
	}

	crew_id := Int(param, "crew_id")
	crew := Get_Crew(crew_id)
	if crew == nil {
		return Error(0, "crew not found")
	}

	access := Func_Permission_Power(crew.GroupID, user_id)
	if access.Role == 0 {
		return Error(0, "permission problem")
	}

	Delete_Crew(crew_id)

	defer Signal(crew.GroupID, 0, 0, "-groups."+IntegerToString(crew.GroupID)+".$crew."+IntegerToString(crew_id))
	defer SQL_Fix_Member_inside_CrewIDS(crew.GroupID)
	return Success(1, "crew deleted")
}

// # Crew/Route_Crew_Get
func Route_Crew_Get(r *http.Request, param map[string]interface{}) Response {
	crew_id := Int(param, "crew_id")
	if crew_id < 1 {
		return Error(0, "crew no found")
	}
	crew := Get_Crew(crew_id)
	if crew == nil {
		return Error(0, "crew not found")
	}
	return Success(crew)
}

// # Crew/Route_Crew_Join
func Route_Crew_Join(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(0, "user not found")
	}

	crew_id := Int(param, "crew_id")
	if crew_id < 1 {
		return Error(0, "crew not found")
	}

	crew := Get_Crew(crew_id)
	if crew == nil {
		return Error(0, "crew not found")
	}

	if Limiter("crew/join", user_id, 5, 10) == false {
		return Error(0, "rate limit error")
	}

	member := Model_Member_From_GroupID_Read(crew.GroupID, user_id)
	if member == nil {
		return Error(0, "your membership not found")
	}

	var crew_ids_string string
	if joinReads {
		crew_ids_string = Join_Member_CrewList(member.GroupID, user_id)
	} else {
		db.QueryRow("SELECT GROUP_CONCAT(`id` ORDER BY `id` SEPARATOR ',') AS ids FROM `crew` WHERE FIND_IN_SET( `id`, (SELECT `crew_ids` FROM `member` WHERE `group_id`=? AND `user_id`=? ))", member.GroupID, user_id).Scan(&crew_ids_string)
	}

	crew_ids := SplitInt(crew_ids_string)
	crew_ids = append(crew_ids, crew_id)

	Set_Member(member.ID, member.GroupID, user_id, member.RoleIDS, JoinInt(crew_ids))

	//defer Signal(member.GroupID,0,0,"groups/"+IntegerToString(member.GroupID)+"/$crew/"+IntegerToString(crew_id)+"/$member+"+IntegerToString(user_id) + " " + ToJson(Model_Member(member.GroupID,user_id)) )
	model_member := ToJson(Model_Member(member.GroupID, user_id))
	signal := ">groups." + IntegerToString(member.GroupID) + ".$crew." + IntegerToString(crew_id) + ".$member." + IntegerToString(user_id) + " " + model_member + "\n"
	signal += ">groups." + IntegerToString(member.GroupID) + ".$member." + IntegerToString(user_id) + " " + model_member + "\n"
	defer Signal(member.GroupID, 0, 0, signal)

	return Success(crew_ids)
}

// # Crew/Route_Crew_Leave
func Route_Crew_Leave(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(0, "user not found")
	}

	crew_id := Int(param, "crew_id")
	if crew_id < 1 {
		return Error(0, "crew not found")
	}

	crew := Get_Crew(crew_id)
	if crew == nil {
		return Error(0, "crew not found")
	}

	if Limiter("crew/leave", user_id, 5, 10) == false {
		return Error(0, "rate limit error")
	}

	member := Model_Member_From_GroupID_Read(crew.GroupID, user_id)
	if member == nil {
		return Error(0, "your membership not found")
	}

	var crew_ids_string string
	if joinReads {
		crew_ids_string = Join_Member_CrewList(member.GroupID, user_id)
	} else {
		db.QueryRow("SELECT GROUP_CONCAT(`id` ORDER BY `id` SEPARATOR ',') AS ids FROM `crew` WHERE FIND_IN_SET( `id`, (SELECT `crew_ids` FROM `member` WHERE `group_id`=? AND `user_id`=? ))", member.GroupID, user_id).Scan(&crew_ids_string)
	}

	crew_ids := SplitInt(crew_ids_string)
	crew_ids = RemoveInt(crew_ids, crew_id)

	Set_Member(member.ID, member.GroupID, user_id, member.RoleIDS, JoinInt(crew_ids))

	//defer Signal(member.GroupID,0,0,"groups/"+IntegerToString(member.GroupID)+"/$crew/"+IntegerToString(crew_id)+"/$member-"+IntegerToString(user_id))

	signal := "-groups." + IntegerToString(member.GroupID) + ".$crew." + IntegerToString(crew_id) + ".$member." + IntegerToString(user_id) + "\n"
	signal += ">groups." + IntegerToString(member.GroupID) + ".$member." + IntegerToString(user_id) + " " + ToJson(Model_Member(member.GroupID, user_id)) + "\n"
	defer Signal(member.GroupID, 0, 0, signal)
	return Success(crew_ids)
}

// # Crew/Route_Crew_List
func Route_Crew_List(r *http.Request, param map[string]interface{}) Response {
	group_id := Func_Group_ID(param)
	if group_id < 1 {
		Error(0, "group not found")
	}
	return Success(List_Crew(group_id))
}

// # Crew/Route_Crew_Set
func Route_Crew_Set(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(0, "user not found")
	}

	crew_id := Int(param, "crew_id")
	if crew_id < 1 {
		return Error(0, "crew not found")
	}

	crew := Get_Crew(crew_id)
	if crew == nil {
		return Error(0, "crew not found")
	}

	access := Func_Permission_Power(crew.GroupID, user_id)
	if access.Role == 0 {
		return Error(0, "permission denied")
	}

	name := String(param, "name")
	if len(name) < 3 {
		return Error(0, "crew name length must be at least 3 characters")
	}
	color := String(param, "color")
	image := String(param, "image")

	if image != "" && !Is_Uploaded_Image_URL(image) {
		return Error(0, "image not found")
	}

	rows := Set_Crew(crew_id, crew.GroupID, name, color, image, crew.Order)

	defer Signal(crew.GroupID, 0, 0, ">groups."+IntegerToString(crew.GroupID)+".$crew."+IntegerToString(crew_id)+" "+ToJson(Get_Crew(crew_id)))
	return Success(rows)
}

// # Crew/Route_Crew_Sort
func Route_Crew_Sort(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(0, "user not found")
	}

	group_id := Int(param, "group_id")
	access := Func_Permission_Power(group_id, user_id)
	if access.Role == 0 {
		return Error(0, "permission problem")
	}

	crew_ids := String(param, "crew_ids")
	ids := SplitInt(crew_ids)

	for index, id := range ids {
		db.Exec("UPDATE `crew` SET `order` = ? WHERE `id`=? AND `group_id`=?", index, id, group_id)
	}

	defer Signal(group_id, 0, 0, "crew:"+crew_ids)

	return Success(1)
}

// # Crew/SQL_Fix_Member_inside_CrewIDS
func SQL_Fix_Member_inside_CrewIDS(group_id int) int {
	query := "UPDATE `member` m " +
		"JOIN ( " +
		"    SELECT  " +
		"        GROUP_CONCAT(c.id ORDER BY c.id SEPARATOR \",\") AS new_crew_ids, " +
		"        mem.user_id, " +
		"        mem.group_id " +
		"    FROM `crew` c " +
		"    JOIN `member` mem " +
		"      ON FIND_IN_SET(c.id, mem.crew_ids) " +
		"    WHERE c.group_id = ? " +
		"    GROUP BY mem.user_id, mem.group_id " +
		") t  " +
		"ON m.user_id = t.user_id AND m.group_id = t.group_id " +
		"SET m.crew_ids = t.new_crew_ids "

	tx, err := db.Begin()
	if err != nil {
		log.Println("(SQL_Fix_Member_inside_CrewIDS) #TX:  ", err)
		return 0
	}
	defer tx.Rollback() // commit olmazsa geri al

	res, err := tx.Exec(query, group_id)
	if err != nil {
		log.Println("(SQL_Fix_Member_inside_CrewIDS) #SQL:  ", err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}

	// CSV guncellendi; ayni transaction icinde member_crew tablosunu CSV ile esitle.
	// FOR UPDATE: es zamanli Set_Member ile yaris olmamasi icin satirlari kilitle.
	type memberCrew struct {
		id      int
		crewIDS string
	}
	var members []memberCrew
	rows, err := tx.Query("SELECT `id`,`crew_ids` FROM `member` WHERE `group_id`=? FOR UPDATE", group_id)
	if err != nil {
		log.Println("(SQL_Fix_Member_inside_CrewIDS) #JOIN:  ", err)
		return 0
	}
	for rows.Next() {
		var m memberCrew
		if err := rows.Scan(&m.id, &m.crewIDS); err != nil {
			rows.Close()
			log.Println("(SQL_Fix_Member_inside_CrewIDS) #JOIN:  ", err)
			return 0
		}
		members = append(members, m)
	}
	if err := rows.Err(); err != nil {
		rows.Close()
		log.Println("(SQL_Fix_Member_inside_CrewIDS) #JOIN:  ", err)
		return 0
	}
	rows.Close()
	for _, m := range members {
		if err := Sync_MemberCrewTX(tx, m.id, m.crewIDS); err != nil {
			log.Println("(SQL_Fix_Member_inside_CrewIDS) #JOIN:  ", err)
			return 0
		}
	}

	if err := tx.Commit(); err != nil {
		log.Println("(SQL_Fix_Member_inside_CrewIDS) #COMMIT:  ", err)
		return 0
	}
	return int(_rows)
}

// # Favorite/List_Favorite
type Struct_List_Favorite struct {
	ID                  int    `db:"id" json:"id"`
	Image               string `db:"image" json:"image"`
	Nick                string `db:"nick" json:"nick"`
	Title               string `db:"title" json:"title"`
	Description         string `db:"description" json:"description"`
	Color               string `db:"color" json:"color"`
	Type                int    `db:"type" json:"type"`
	GroupID             int    `db:"group_id" json:"group_id"`
	Data                string `db:"data" json:"data"`
	ReadRoleIDS         string `db:"read_role_ids" json:"read_role_ids"`
	WriteRoleIDS        string `db:"write_role_ids" json:"write_role_ids"`
	ControlRoleIDS      string `db:"control_role_ids" json:"control_role_ids"`
	ReadPlusUserIDS     string `db:"read_plus_user_ids" json:"read_plus_user_ids"`
	ReadMinusUserIDS    string `db:"read_minus_user_ids" json:"read_minus_user_ids"`
	WritePlusUserIDS    string `db:"write_plus_user_ids" json:"write_plus_user_ids"`
	WriteMinusUserIDS   string `db:"write_minus_user_ids" json:"write_minus_user_ids"`
	ControlPlusUserIDS  string `db:"control_plus_user_ids" json:"control_plus_user_ids"`
	ControlMinusUserIDS string `db:"control_minus_user_ids" json:"control_minus_user_ids"`
	Order               int    `db:"order" json:"order"`
	CreatedAt           string `db:"created_at" json:"created_at"`
	UpdatedAt           string `db:"updated_at" json:"updated_at"`
	GroupNick           string `db:"group_nick" json:"group_nick"`
	GroupImage          string `db:"group_image" json:"group_image"`
}

func List_Favorite(user_id int) []Struct_List_Favorite {
	var l []Struct_List_Favorite
	query := "SELECT  " +
		"  `channel`.*, " +
		"  `group`.nick as 'group_nick', " +
		"  `group`.image as group_image " +
		"FROM `favorite` " +
		"LEFT JOIN `channel` " +
		"ON `channel`.id = `favorite`.channel_id " +
		"LEFT JOIN `group` " +
		"ON `channel`.group_id = `group`.id " +
		"WHERE `favorite`.user_id=?"
	rows, err := db.Query(query, user_id)
	defer rows.Close()
	if err != nil {
		log.Println("(List_Favorite) #SQL:  ", err)
		return l
	}
	for rows.Next() {
		var s Struct_List_Favorite
		err := rows.Scan(
			&s.ID,
			&s.Image,
			&s.Nick,
			&s.Title,
			&s.Description,
			&s.Color,
			&s.Type,
			&s.GroupID,
			&s.Data,
			&s.ReadRoleIDS,
			&s.WriteRoleIDS,
			&s.ControlRoleIDS,
			&s.ReadPlusUserIDS,
			&s.ReadMinusUserIDS,
			&s.WritePlusUserIDS,
			&s.WriteMinusUserIDS,
			&s.ControlPlusUserIDS,
			&s.ControlMinusUserIDS,
			&s.Order,
			&s.CreatedAt,
			&s.UpdatedAt,
			&s.GroupNick,
			&s.GroupImage,
		)
		if err == nil {
			l = append(l, s)
		}
	}
	return l
}

// # Favorite/Model_Favorite
type Struct_Model_Favorite struct {
	ID                  int    `db:"id" json:"id"`
	Image               string `db:"image" json:"image"`
	Nick                string `db:"nick" json:"nick"`
	Title               string `db:"title" json:"title"`
	Description         string `db:"description" json:"description"`
	Color               string `db:"color" json:"color"`
	Type                int    `db:"type" json:"type"`
	GroupID             int    `db:"group_id" json:"group_id"`
	Data                string `db:"data" json:"data"`
	ReadRoleIDS         string `db:"read_role_ids" json:"read_role_ids"`
	WriteRoleIDS        string `db:"write_role_ids" json:"write_role_ids"`
	ControlRoleIDS      string `db:"control_role_ids" json:"control_role_ids"`
	ReadPlusUserIDS     string `db:"read_plus_user_ids" json:"read_plus_user_ids"`
	ReadMinusUserIDS    string `db:"read_minus_user_ids" json:"read_minus_user_ids"`
	WritePlusUserIDS    string `db:"write_plus_user_ids" json:"write_plus_user_ids"`
	WriteMinusUserIDS   string `db:"write_minus_user_ids" json:"write_minus_user_ids"`
	ControlPlusUserIDS  string `db:"control_plus_user_ids" json:"control_plus_user_ids"`
	ControlMinusUserIDS string `db:"control_minus_user_ids" json:"control_minus_user_ids"`
	Order               int    `db:"order" json:"order"`
	CreatedAt           string `db:"created_at" json:"created_at"`
	UpdatedAt           string `db:"updated_at" json:"updated_at"`
	GroupNick           string `db:"group_nick" json:"group_nick"`
}

func Model_Favorite(user_id int, channel_id int) *Struct_Model_Favorite {
	var s Struct_Model_Favorite
	query := "SELECT  " +
		"  `channel`.*, " +
		"  `group`.nick as 'group_nick' " +
		"FROM `favorite` " +
		"LEFT JOIN `channel` " +
		"ON `channel`.id = `favorite`.channel_id " +
		"LEFT JOIN `group` " +
		"ON `channel`.group_id = `group`.id " +
		"WHERE `favorite`.user_id=? AND channel.id=? LIMIT 1"
	err := db.QueryRow(query, user_id, channel_id).Scan(
		&s.ID,
		&s.Image,
		&s.Nick,
		&s.Title,
		&s.Description,
		&s.Color,
		&s.Type,
		&s.GroupID,
		&s.Data,
		&s.ReadRoleIDS,
		&s.WriteRoleIDS,
		&s.ControlRoleIDS,
		&s.ReadPlusUserIDS,
		&s.ReadMinusUserIDS,
		&s.WritePlusUserIDS,
		&s.WriteMinusUserIDS,
		&s.ControlPlusUserIDS,
		&s.ControlMinusUserIDS,
		&s.Order,
		&s.CreatedAt,
		&s.UpdatedAt,
		&s.GroupNick,
	)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("(Model_Favorite) #SQL:  ", err)
		}
		return nil
	}
	return &s
}

// # Favorite/Route_Favorite_List
func Route_Favorite_List(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not found")
	}
	return Success(List_Favorite(user_id))
}

// # Favorite/Route_Favorite_Toggle
func Route_Favorite_Toggle(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not found")
	}

	channel_id := Int(param, "channel_id")
	if channel_id < 1 {
		return Error(nil, "channel not found")
	}

	channel_id = SelectInt("SELECT `id` FROM `channel` WHERE `id`=?", channel_id)
	if channel_id < 1 {
		return Error(nil, "channel not found")
	}

	favorite := SelectInt("SELECT `user_id` FROM `favorite` WHERE `user_id`=? AND `channel_id`=?", user_id, channel_id)
	if favorite > 0 {
		response := Delete("DELETE FROM `favorite` WHERE `user_id`=? AND `channel_id`=?", user_id, channel_id)
		defer Signal(0, 0, user_id, "-$favorite."+IntegerToString(channel_id))
		return Success(response, "favorite removed")
	} else {
		response := Insert("INSERT INTO `favorite` (`user_id`,`channel_id`) VALUES(?,?)", user_id, channel_id)
		defer Signal(0, 0, user_id, ">$favorite."+IntegerToString(channel_id)+" "+ToJson(Model_Favorite(user_id, channel_id)))
		return Success(response, "favorite added")
	}

}

// # Friend/Func_Is_Friend
func Func_Is_Friend(u1 int, u2 int) int {
	return SelectInt("SELECT id FROM `follow` WHERE (`source_id`=? AND `target_id`=? AND `accept`=1) OR (`source_id`=? AND `target_id`=? AND `accept`=1)",
		u1, u2, u2, u1)
}

// # Friend/Model_Friend_Status
type Struct_Model_Friend_Status struct {
	Online     int    `db:"online" json:"online"`
	Image      string `db:"image" json:"image"`
	Background string `db:"background" json:"background"`
	Nick       string `db:"nick" json:"nick"`
	Name       string `db:"name" json:"name"`
	Accept     int    `db:"accept" json:"accept"`
	Direction  int    `db:"direction" json:"direction"`
	ID         int    `db:"id" json:"id"`
}

func Model_Friend_Status(user_id int, target_id int) *Struct_Model_Friend_Status {
	var s Struct_Model_Friend_Status
	query := "SELECT  " +
		"    CASE WHEN `online`.id IS NULL THEN 0 ELSE 1 END AS online, " +
		"    u.image, " +
		"    u.background, " +
		"    u.nick, " +
		"    u.name, " +
		"    f.accept, " +
		"    f.direction, " +
		"    f.user_id AS id " +
		"FROM ( " +
		"    SELECT DISTINCT  " +
		"        CASE WHEN source_id = ? THEN target_id ELSE source_id END AS user_id, " +
		"        accept, " +
		"        CASE WHEN source_id = ? THEN 1 ELSE -1 END AS direction " +
		"    FROM follow " +
		"    WHERE (source_id = ? AND target_id = ?) OR (source_id = ? AND target_id = ?) " +
		"    LIMIT 1 " +
		") AS f " +
		"JOIN user u ON u.id = f.user_id " +
		"LEFT JOIN online ON online.id = u.id LIMIT 1"
	err := db.QueryRow(query, user_id, user_id, user_id, target_id, target_id, user_id).Scan(
		&s.Online,
		&s.Image,
		&s.Background,
		&s.Nick,
		&s.Name,
		&s.Accept,
		&s.Direction,
		&s.ID,
	)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("(Model_Friend_Status) #SQL:  ", err)
		}
		return nil
	}
	return &s
}

// # Friend/Route_Friend_Add
func Route_Friend_Add(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}

	remote_id := Int(param, "user_id")
	if remote_id < 1 {
		return Error(nil, "user not found")
	}

	if remote_id == user_id {
		return Success(nil, "we are happy you are friend with you")
	}

	remote_user := SelectInt("SELECT id FROM `user` WHERE id=?", remote_id)
	if remote_user == 0 {
		return Error(nil, "user not found")
	}

	//! ENGELLENDI MI KONTROL ET
	blocked := SelectInt("SELECT `target_id` FROM `block` WHERE `target_id`=? AND `user_id`=?", user_id, remote_user)
	if blocked > 0 {
		return Error(nil, "user has blocked you")
	}

	blocked = SelectInt("SELECT `target_id` FROM `block` WHERE `target_id`=? AND `user_id`=?", remote_user, user_id)
	if blocked > 0 {
		return Error(nil, "you has blocked user")
	}

	source_id := SelectInt("SELECT `source_id` FROM `follow` WHERE (source_id=? AND target_id=?) OR (target_id=? AND source_id=?)",
		user_id, remote_id, user_id, remote_id)

	if source_id == 0 {
		if SelectInt("SELECT COUNT(*) as 'c' FROM `follow` WHERE source_id=? AND accept=0", user_id) > 10 {
			return Error(nil, "maximum waiting list")
		}
		response := Insert("INSERT INTO `follow` (source_id,target_id) VALUES(?,?)", user_id, remote_id)
		defer Signal(0, 0, remote_id, ">friends."+IntegerToString(user_id)+" "+ToJson(Model_Friend_Status(remote_id, user_id)))
		defer Signal(0, 0, user_id, ">friends."+IntegerToString(remote_id)+" "+ToJson(Model_Friend_Status(user_id, remote_id)))
		defer Signal(0, 0, remote_id, ">$waiting_list."+ToString(user_id)+" "+ToJson(Last(List_User_Waiting_List(remote_id))))
		defer Signal(0, 0, user_id, ">$waiting_list."+ToString(remote_id)+" "+ToJson(Last(List_User_Waiting_List(user_id))))
		return Success(response, "friend request sended")
	} else if source_id == remote_id {
		response := Update("UPDATE `follow` SET `accept`=1 WHERE `source_id`=? AND `target_id`=?", remote_id, user_id)
		defer Signal(0, 0, remote_id, ">friends."+IntegerToString(user_id)+" "+ToJson(Model_Friend_Status(remote_id, user_id)))
		defer Signal(0, 0, user_id, ">friends."+IntegerToString(remote_id)+" "+ToJson(Model_Friend_Status(user_id, remote_id)))
		defer Signal(0, 0, user_id, "-$waiting_list."+ToString(remote_id))
		defer Signal(0, 0, remote_id, "-$waiting_list."+ToString(user_id))
		return Success(response, "friend request accepted")
	}
	return Success(0, "friend request already sended")
}

// # Friend/Route_Friend_Del
func Route_Friend_Del(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}

	remote_id := Int(param, "user_id")
	if remote_id < 1 {
		return Error(nil, "user not found")
	}

	response := Delete("DELETE FROM `follow` WHERE (source_id=? AND target_id=?) OR (target_id=? AND source_id=?)",
		user_id, remote_id, user_id, remote_id)

	defer Signal(0, 0, user_id, "-friends."+IntegerToString(remote_id))
	defer Signal(0, 0, remote_id, "-friends."+IntegerToString(user_id))
	defer Signal(0, 0, remote_id, "-$waiting_list."+ToString(user_id))
	defer Signal(0, 0, user_id, "-$waiting_list."+ToString(remote_id))
	return Success(response)
}

// # Friend/Route_Friend_Status
func Route_Friend_Status(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}

	target_user_id := Int(param, "user_id")
	if target_user_id < 1 {
		return Error(nil, "user not found")
	}

	return Success(Model_Friend_Status(user_id, target_user_id))
}

// # Group/Add_Group
type Struct_Get_Group struct {
	ID          int    `db:"name" json:"id"`
	Name        string `db:"name" json:"name"`
	Nick        string `db:"nick" json:"nick"`
	Description string `db:"description" json:"description"`
	OwnerID     int    `db:"owner_id" json:"owner_id"`
	Home        string `db:"home" json:"home"`
}

func Add_Group(Name string, Nick string, Description string, OwnerID int, Home string) int {
	res, err := db.Exec("INSERT INTO `group` (`name`,`nick`,`description`,`owner_id`,`home`) VALUES (?,?,?,?,?)",
		Name, Nick, Description, OwnerID, Home)

	if err != nil {
		log.Println(err)
		return 0
	}
	_id, err := res.LastInsertId()
	if err != nil {
		_id = 0
	}
	return int(_id)
}

func Set_Group(id int, Name string, Nick string, Description string, OwnerID int, Home string) int {
	res, err := db.Exec("UPDATE `group` SET `name` = ?,`nick` = ?,`description` = ?,`owner_id` = ?,`home` = ? WHERE `id`=?",
		Name, Nick, Description, OwnerID, Home, id)

	if err != nil {
		log.Println(err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	return int(_rows)
}

func Delete_Group(id int) int {
	res, err := db.Exec("DELETE FROM `group` WHERE `id`=?", id)
	if err != nil {
		log.Println(err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	return int(_rows)
}

func Get_Group(id int) *Struct_Get_Group {
	var s Struct_Get_Group
	query := "SELECT `id`, `name`,`nick`,`description`,`owner_id`,`home` FROM `group`WHERE `id`=? LIMIT 1"
	err := db.QueryRow(query, id).Scan(
		&s.ID,
		&s.Name,
		&s.Nick,
		&s.Description,
		&s.OwnerID,
		&s.Home,
	)
	if err != nil {
		log.Println(err)
		return nil
	}
	return &s
}

// # Group/List_Group_From_User_ID
type Struct_List_Group_From_User_ID struct {
	ID                    int    `db:"id" json:"id"`
	Nick                  string `db:"nick" json:"nick"`
	Name                  string `db:"name" json:"name"`
	Description           string `db:"description" json:"description"`
	Color                 string `db:"color" json:"color"`
	Image                 string `db:"image" json:"image"`
	Background            string `db:"background" json:"background"`
	Home                  string `db:"home" json:"home"`
	CreatedAt             string `db:"created_at" json:"created_at"`
	EveryoneMember        int    `db:"everyone_member" json:"everyone_member"`
	OwnerID               int    `db:"owner_id" json:"owner_id"`
	DiscoverMe            int    `db:"discover_me" json:"discover_me"`
	PartnerStatus         int    `db:"partner_status" json:"partner_status"`
	SocialYoutube         string `db:"social_youtube" json:"social_youtube"`
	SocialInstagram       string `db:"social_instagram" json:"social_instagram"`
	SocialLinkedin        string `db:"social_linkedin" json:"social_linkedin"`
	SocialKick            string `db:"social_kick" json:"social_kick"`
	SocialTiktok          string `db:"social_tiktok" json:"social_tiktok"`
	SocialGithub          string `db:"social_github" json:"social_github"`
	SocialTwitch          string `db:"social_twitch" json:"social_twitch"`
	SocialX               string `db:"social_x" json:"social_x"`
	SocialSteam           string `db:"social_steam" json:"social_steam"`
	BynogameLink          string `db:"bynogame_link" json:"bynogame_link"`
	Model                 int    `db:"model" json:"model"`
	UpdatedAt             string `db:"updated_at" json:"updated_at"`
	ShowKickChat          int    `db:"show_kick_chat" json:"show_kick_chat"`
	AbuseFilter           int    `db:"abuse_filter" json:"abuse_filter"`
	Level                 int    `db:"level" json:"level"`
	MultipleTeamJoin      int    `db:"multiple_team_join" json:"multiple_team_join"`
	EveryoneCreateTeam    int    `db:"everyone_create_team" json:"everyone_create_team"`
	FirstSortTeams        int    `db:"first_sort_teams" json:"first_sort_teams"`
	EnableAds             int    `db:"enable_ads" json:"enable_ads"`
	ReadonlyMemberCount   int    `db:"readonly_member_count" json:"readonly_member_count"`
	ReadonlyJoinlistCount int    `db:"readonly_joinlist_count" json:"readonly_joinlist_count"`
	Order                 int    `db:"order" json:"order"`
}

func List_Group_From_User_ID(user_id int) []Struct_List_Group_From_User_ID {
	var l []Struct_List_Group_From_User_ID
	query := "SELECT  " +
		"  `group`.`id`,  " +
		"  `nick`, `name`, `description`, `color`, `image`, `background`, `home`, " +
		"  `group`.`created_at`, `everyone_member`, `owner_id`, `discover_me`, `partner_status`,  " +
		"  `social_youtube`, `social_instagram`, `social_linkedin`, `social_kick`, `social_tiktok`, `social_github`, `social_twitch`, `social_x`,`social_steam`, `bynogame_link`,  " +
		"  `model`, `updated_at`, `show_kick_chat`, `abuse_filter`, `level`, `multiple_team_join`, `everyone_create_team`, `first_sort_teams`, `enable_ads`, `readonly_member_count`, `readonly_joinlist_count`, " +
		"  `member`.`order` " +
		"FROM `member`  " +
		"RIGHT JOIN `group` ON `group`.id = `member`.group_id  " +
		"WHERE `member`.`block`!=1 &&  `member`.user_id=? ORDER BY `group`.`owner_id`=`member`.`user_id` DESC, `group`.`id` ASC "
	rows, err := db.Query(query, user_id)
	defer rows.Close()
	if err != nil {
		log.Println("(List_Group_From_User_ID) #SQL:  ", err)
		return l
	}
	for rows.Next() {
		var s Struct_List_Group_From_User_ID
		err := rows.Scan(
			&s.ID,
			&s.Nick,
			&s.Name,
			&s.Description,
			&s.Color,
			&s.Image,
			&s.Background,
			&s.Home,
			&s.CreatedAt,
			&s.EveryoneMember,
			&s.OwnerID,
			&s.DiscoverMe,
			&s.PartnerStatus,
			&s.SocialYoutube,
			&s.SocialInstagram,
			&s.SocialLinkedin,
			&s.SocialKick,
			&s.SocialTiktok,
			&s.SocialGithub,
			&s.SocialTwitch,
			&s.SocialX,
			&s.SocialSteam,
			&s.BynogameLink,
			&s.Model,
			&s.UpdatedAt,
			&s.ShowKickChat,
			&s.AbuseFilter,
			&s.Level,
			&s.MultipleTeamJoin,
			&s.EveryoneCreateTeam,
			&s.FirstSortTeams,
			&s.EnableAds,
			&s.ReadonlyMemberCount,
			&s.ReadonlyJoinlistCount,
			&s.Order,
		)
		if err == nil {
			l = append(l, s)
		}
	}
	return l
}

// # Group/List_Group_From_User_Owner
type Struct_List_Group_From_User_Owner struct {
	ID    int    `db:"id" json:"id"`
	Nick  string `db:"nick" json:"nick"`
	Image string `db:"image" json:"image"`
	Name  string `db:"name" json:"name"`
}

func List_Group_From_User_Owner(owner_id int) []Struct_List_Group_From_User_Owner {
	var l []Struct_List_Group_From_User_Owner
	query := "SELECT `id`,`nick`,`image`,`name` FROM `group` WHERE `owner_id`=? "
	rows, err := db.Query(query, owner_id)
	defer rows.Close()
	if err != nil {
		log.Println("(List_Group_From_User_Owner) #SQL:  ", err)
		return l
	}
	for rows.Next() {
		var s Struct_List_Group_From_User_Owner
		err := rows.Scan(
			&s.ID,
			&s.Nick,
			&s.Image,
			&s.Name,
		)
		if err == nil {
			l = append(l, s)
		}
	}
	return l
}

// # Group/List_Group_JoinList
type Struct_List_Group_JoinList struct {
	ID    int    `db:"id" json:"id"`
	Nick  string `db:"nick" json:"nick"`
	Name  string `db:"name" json:"name"`
	Image string `db:"image" json:"image"`
}

func List_Group_JoinList(group_id int) []Struct_List_Group_JoinList {
	var l []Struct_List_Group_JoinList
	query := "SELECT `user`.`id`,`user`.`nick`,`user`.`name`,`user`.`image` " +
		"FROM `group_joinlist`  " +
		"LEFT JOIN `user` " +
		"ON `user`.`id` = `group_joinlist`.`user_id` " +
		"WHERE group_id=?"
	rows, err := db.Query(query, group_id)
	defer rows.Close()
	if err != nil {
		return l
	}
	for rows.Next() {
		var s Struct_List_Group_JoinList
		err := rows.Scan(
			&s.ID,
			&s.Nick,
			&s.Name,
			&s.Image,
		)
		if err == nil {
			l = append(l, s)
		}
	}
	return l
}

// # Group/List_Group_Popular
type Struct_List_Group_Popular struct {
	ID                  int    `db:"id" json:"id"`
	Name                string `db:"name" json:"name"`
	Nick                string `db:"nick" json:"nick"`
	Background          string `db:"background" json:"background"`
	Color               string `db:"color" json:"color"`
	Home                string `db:"home" json:"home"`
	Description         string `db:"description" json:"description"`
	Image               string `db:"image" json:"image"`
	Public              int    `db:"public" json:"public"`
	GroupID             int    `db:"group_id" json:"group_id"`
	Blocked             int    `db:"blocked" json:"blocked"`
	Actives             int    `db:"actives" json:"actives"`
	ReadonlyMemberCount int    `db:"readonly_member_count" json:"readonly_member_count"`
}

func List_Group_Popular() []Struct_List_Group_Popular {
	var l []Struct_List_Group_Popular
	query := "SELECT  " +
		"    g.id, " +
		"    g.name, " +
		"    g.nick, " +
		"    g.background, " +
		"    g.color, " +
		"    g.home, " +
		"    g.description, " +
		"    g.image, " +
		"    g.everyone_member AS public, " +
		"    g.id AS group_id, " +
		"    g.blocked, " +
		"    MAX(t.actives) AS actives, " +
		"    g.readonly_member_count " +
		"FROM ( " +
		"    SELECT  " +
		"        `group`.`id`, " +
		"        COUNT(DISTINCT `online`.`id`) AS actives " +
		"    FROM `group` " +
		"    LEFT JOIN `member` ON `member`.group_id = `group`.id " +
		"    LEFT JOIN `online` ON `member`.`user_id` = `online`.`id` " +
		"    WHERE `group`.`discover_me` > 0 " +
		"    GROUP BY `group`.`id` " +
		"    HAVING actives > 0 " +
		"    UNION ALL " +
		"    SELECT  " +
		"        `group`.`id`, " +
		"        0 AS actives " +
		"    FROM `group` " +
		"    WHERE `group`.`discover_me` > 0 " +
		"      AND `group`.readonly_member_count > 10 " +
		"    GROUP BY `group`.`id` " +
		") t " +
		"JOIN `group` g ON g.id = t.id " +
		"GROUP BY g.id " +
		"ORDER BY actives DESC, g.readonly_member_count DESC " +
		"LIMIT 70"
	rows, err := db.Query(query)
	defer rows.Close()
	if err != nil {
		log.Println("(List_Group_Popular) #SQL:  ", err)
		return l
	}
	for rows.Next() {
		var s Struct_List_Group_Popular
		err := rows.Scan(
			&s.ID,
			&s.Name,
			&s.Nick,
			&s.Background,
			&s.Color,
			&s.Home,
			&s.Description,
			&s.Image,
			&s.Public,
			&s.GroupID,
			&s.Blocked,
			&s.Actives,
			&s.ReadonlyMemberCount,
		)
		if err == nil {
			l = append(l, s)
		}
	}
	return l
}

// # Group/Model_Group_From_ID
type Struct_Model_Group_From_ID struct {
	ID                    int    `db:"id" json:"id"`
	Nick                  string `db:"nick" json:"nick"`
	Name                  string `db:"name" json:"name"`
	Description           string `db:"description" json:"description"`
	Color                 string `db:"color" json:"color"`
	Image                 string `db:"image" json:"image"`
	Background            string `db:"background" json:"background"`
	Home                  string `db:"home" json:"home"`
	CreatedAt             string `db:"created_at" json:"created_at"`
	EveryoneMember        int    `db:"everyone_member" json:"everyone_member"`
	OwnerID               int    `db:"owner_id" json:"owner_id"`
	DiscoverMe            int    `db:"discover_me" json:"discover_me"`
	PartnerStatus         int    `db:"partner_status" json:"partner_status"`
	SocialYoutube         string `db:"social_youtube" json:"social_youtube"`
	SocialInstagram       string `db:"social_instagram" json:"social_instagram"`
	SocialLinkedin        string `db:"social_linkedin" json:"social_linkedin"`
	SocialKick            string `db:"social_kick" json:"social_kick"`
	SocialSteam           string `db:"social_steam" json:"social_steam"`
	SocialTiktok          string `db:"social_tiktok" json:"social_tiktok"`
	SocialGithub          string `db:"social_github" json:"social_github"`
	SocialTwitch          string `db:"social_twitch" json:"social_twitch"`
	SocialX               string `db:"social_x" json:"social_x"`
	BynogameLink          string `db:"bynogame_link" json:"bynogame_link"`
	Model                 int    `db:"model" json:"model"`
	UpdatedAt             string `db:"updated_at" json:"updated_at"`
	ShowKickChat          int    `db:"show_kick_chat" json:"show_kick_chat"`
	AbuseFilter           int    `db:"abuse_filter" json:"abuse_filter"`
	Level                 int    `db:"level" json:"level"`
	MultipleTeamJoin      int    `db:"multiple_team_join" json:"multiple_team_join"`
	EveryoneCreateTeam    int    `db:"everyone_create_team" json:"everyone_create_team"`
	FirstSortTeams        int    `db:"first_sort_teams" json:"first_sort_teams"`
	EnableAds             int    `db:"enable_ads" json:"enable_ads"`
	ReadonlyMemberCount   int    `db:"readonly_member_count" json:"readonly_member_count"`
	ReadonlyJoinlistCount int    `db:"readonly_joinlist_count" json:"readonly_joinlist_count"`
}

func Model_Group_From_ID(group_id int) *Struct_Model_Group_From_ID {
	var s Struct_Model_Group_From_ID
	query := "SELECT  " +
		"  `id`, `nick`, `name`, `description`, `color`, `image`, `background`,  " +
		"  `home`, `created_at`, `everyone_member`, `owner_id`, `discover_me`, `partner_status`,  " +
		"  `social_youtube`, `social_instagram`, `social_linkedin`, `social_kick`, `social_steam`, `social_tiktok`, `social_github`, `social_twitch`, `social_x`, `bynogame_link`,  " +
		"  `model`, `updated_at`, `show_kick_chat`, `abuse_filter`, `level`, `multiple_team_join`, `everyone_create_team`, `first_sort_teams`, `enable_ads`, `readonly_member_count`, `readonly_joinlist_count`  " +
		"FROM `group`  " +
		"WHERE `id`=?  LIMIT 1"
	err := db.QueryRow(query, group_id).Scan(
		&s.ID,
		&s.Nick,
		&s.Name,
		&s.Description,
		&s.Color,
		&s.Image,
		&s.Background,
		&s.Home,
		&s.CreatedAt,
		&s.EveryoneMember,
		&s.OwnerID,
		&s.DiscoverMe,
		&s.PartnerStatus,
		&s.SocialYoutube,
		&s.SocialInstagram,
		&s.SocialLinkedin,
		&s.SocialKick,
		&s.SocialSteam,
		&s.SocialTiktok,
		&s.SocialGithub,
		&s.SocialTwitch,
		&s.SocialX,
		&s.BynogameLink,
		&s.Model,
		&s.UpdatedAt,
		&s.ShowKickChat,
		&s.AbuseFilter,
		&s.Level,
		&s.MultipleTeamJoin,
		&s.EveryoneCreateTeam,
		&s.FirstSortTeams,
		&s.EnableAds,
		&s.ReadonlyMemberCount,
		&s.ReadonlyJoinlistCount,
	)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("(Model_Group_From_ID) #SQL:  ", err)
		}
		return nil
	}
	return &s
}

// # Group/Model_Group_From_Nick
type Struct_Model_Group_From_Nick struct {
	ID                    int    `db:"id" json:"id"`
	Nick                  string `db:"nick" json:"nick"`
	Name                  string `db:"name" json:"name"`
	Description           string `db:"description" json:"description"`
	Color                 string `db:"color" json:"color"`
	Image                 string `db:"image" json:"image"`
	Background            string `db:"background" json:"background"`
	Home                  string `db:"home" json:"home"`
	CreatedAt             string `db:"created_at" json:"created_at"`
	EveryoneMember        int    `db:"everyone_member" json:"everyone_member"`
	OwnerID               int    `db:"owner_id" json:"owner_id"`
	DiscoverMe            int    `db:"discover_me" json:"discover_me"`
	PartnerStatus         int    `db:"partner_status" json:"partner_status"`
	SocialYoutube         string `db:"social_youtube" json:"social_youtube"`
	SocialInstagram       string `db:"social_instagram" json:"social_instagram"`
	SocialLinkedin        string `db:"social_linkedin" json:"social_linkedin"`
	SocialKick            string `db:"social_kick" json:"social_kick"`
	SocialSteam           string `db:"social_steam" json:"social_steam"`
	SocialTiktok          string `db:"social_tiktok" json:"social_tiktok"`
	SocialGithub          string `db:"social_github" json:"social_github"`
	SocialTwitch          string `db:"social_twitch" json:"social_twitch"`
	SocialX               string `db:"social_x" json:"social_x"`
	BynogameLink          string `db:"bynogame_link" json:"bynogame_link"`
	Model                 int    `db:"model" json:"model"`
	UpdatedAt             string `db:"updated_at" json:"updated_at"`
	ShowKickChat          int    `db:"show_kick_chat" json:"show_kick_chat"`
	AbuseFilter           int    `db:"abuse_filter" json:"abuse_filter"`
	Level                 int    `db:"level" json:"level"`
	MultipleTeamJoin      int    `db:"multiple_team_join" json:"multiple_team_join"`
	EveryoneCreateTeam    int    `db:"everyone_create_team" json:"everyone_create_team"`
	FirstSortTeams        int    `db:"first_sort_teams" json:"first_sort_teams"`
	EnableAds             int    `db:"enable_ads" json:"enable_ads"`
	ReadonlyMemberCount   int    `db:"readonly_member_count" json:"readonly_member_count"`
	ReadonlyJoinlistCount int    `db:"readonly_joinlist_count" json:"readonly_joinlist_count"`
}

func Model_Group_From_Nick(group_nick string) *Struct_Model_Group_From_Nick {
	var s Struct_Model_Group_From_Nick
	query := "SELECT  " +
		"  `id`, `nick`, `name`, `description`, `color`, `image`, `background`, `home`,  " +
		"  `created_at`, `everyone_member`, `owner_id`, `discover_me`, `partner_status`,  " +
		"  `social_youtube`, `social_instagram`, `social_linkedin`, `social_kick`, `social_steam`, `social_tiktok`, `social_github`, `social_twitch`, `social_x`, `bynogame_link`,  " +
		"  `model`, `updated_at`, `show_kick_chat`, `abuse_filter`, `level`, `multiple_team_join`, `everyone_create_team`, `first_sort_teams`, `enable_ads`, `readonly_member_count`, `readonly_joinlist_count`  " +
		"FROM `group`  " +
		"WHERE `nick`=? LIMIT 1"
	err := db.QueryRow(query, group_nick).Scan(
		&s.ID,
		&s.Nick,
		&s.Name,
		&s.Description,
		&s.Color,
		&s.Image,
		&s.Background,
		&s.Home,
		&s.CreatedAt,
		&s.EveryoneMember,
		&s.OwnerID,
		&s.DiscoverMe,
		&s.PartnerStatus,
		&s.SocialYoutube,
		&s.SocialInstagram,
		&s.SocialLinkedin,
		&s.SocialKick,
		&s.SocialSteam,
		&s.SocialTiktok,
		&s.SocialGithub,
		&s.SocialTwitch,
		&s.SocialX,
		&s.BynogameLink,
		&s.Model,
		&s.UpdatedAt,
		&s.ShowKickChat,
		&s.AbuseFilter,
		&s.Level,
		&s.MultipleTeamJoin,
		&s.EveryoneCreateTeam,
		&s.FirstSortTeams,
		&s.EnableAds,
		&s.ReadonlyMemberCount,
		&s.ReadonlyJoinlistCount,
	)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("(Model_Group_From_Nick) #SQL:  ", err)
		}
		return nil
	}
	return &s
}

// # Group/Model_Group_From_Where
type Struct_Model_Group_From_Where struct {
	ID                    int     `db:"id" json:"id"`
	Nick                  string  `db:"nick" json:"nick"`
	Name                  string  `db:"name" json:"name"`
	Description           string  `db:"description" json:"description"`
	Color                 string  `db:"color" json:"color"`
	Image                 string  `db:"image" json:"image"`
	Background            string  `db:"background" json:"background"`
	Home                  string  `db:"home" json:"home"`
	CreatedAt             string  `db:"created_at" json:"created_at"`
	EveryoneMember        int     `db:"everyone_member" json:"everyone_member"`
	OwnerID               int     `db:"owner_id" json:"owner_id"`
	DiscoverMe            int     `db:"discover_me" json:"discover_me"`
	PartnerStatus         int     `db:"partner_status" json:"partner_status"`
	SocialYoutube         string  `db:"social_youtube" json:"social_youtube"`
	SocialInstagram       string  `db:"social_instagram" json:"social_instagram"`
	SocialLinkedin        string  `db:"social_linkedin" json:"social_linkedin"`
	SocialKick            string  `db:"social_kick" json:"social_kick"`
	SocialSteam           string  `db:"social_steam" json:"social_steam"`
	SocialTiktok          string  `db:"social_tiktok" json:"social_tiktok"`
	SocialGithub          string  `db:"social_github" json:"social_github"`
	SocialTwitch          string  `db:"social_twitch" json:"social_twitch"`
	SocialX               string  `db:"social_x" json:"social_x"`
	BynogameLink          string  `db:"bynogame_link" json:"bynogame_link"`
	Model                 int     `db:"model" json:"model"`
	UpdatedAt             string  `db:"updated_at" json:"updated_at"`
	ShowKickChat          int     `db:"show_kick_chat" json:"show_kick_chat"`
	AbuseFilter           int     `db:"abuse_filter" json:"abuse_filter"`
	Level                 int     `db:"level" json:"level"`
	MultipleTeamJoin      int     `db:"multiple_team_join" json:"multiple_team_join"`
	EveryoneCreateTeam    int     `db:"everyone_create_team" json:"everyone_create_team"`
	FirstSortTeams        int     `db:"first_sort_teams" json:"first_sort_teams"`
	EnableAds             int     `db:"enable_ads" json:"enable_ads"`
	ReadonlyMemberCount   int     `db:"readonly_member_count" json:"readonly_member_count"`
	ReadonlyJoinlistCount int     `db:"readonly_joinlist_count" json:"readonly_joinlist_count"`
	ReadonlyGroupLevel    float32 `db:"readonly_group_level" json:"readonly_group_level"`
}

func Model_Group_From_Where(group_id int, group_nick string) *Struct_Model_Group_From_Where {
	var s Struct_Model_Group_From_Where
	query := "SELECT  " +
		"  `id`, `nick`, `name`, `description`, `color`, `image`, `background`,  " +
		"  `home`, `created_at`, `everyone_member`, `owner_id`, `discover_me`, `partner_status`,  " +
		"  `social_youtube`, `social_instagram`, `social_linkedin`, `social_kick`, `social_steam`, `social_tiktok`, `social_github`, `social_twitch`, `social_x`, `bynogame_link`,  " +
		"  `model`, `updated_at`, `show_kick_chat`, `abuse_filter`, `level`, `multiple_team_join`, `everyone_create_team`, `first_sort_teams`, `enable_ads`, `readonly_member_count`, `readonly_joinlist_count`, `readonly_group_level` " +
		"FROM `group`  " +
		"WHERE  " +
		"(?=0 OR `id`=?) AND " +
		"(?='' OR `nick`=?) LIMIT 1"
	err := db.QueryRow(query, group_id, group_id, group_nick, group_nick).Scan(
		&s.ID,
		&s.Nick,
		&s.Name,
		&s.Description,
		&s.Color,
		&s.Image,
		&s.Background,
		&s.Home,
		&s.CreatedAt,
		&s.EveryoneMember,
		&s.OwnerID,
		&s.DiscoverMe,
		&s.PartnerStatus,
		&s.SocialYoutube,
		&s.SocialInstagram,
		&s.SocialLinkedin,
		&s.SocialKick,
		&s.SocialSteam,
		&s.SocialTiktok,
		&s.SocialGithub,
		&s.SocialTwitch,
		&s.SocialX,
		&s.BynogameLink,
		&s.Model,
		&s.UpdatedAt,
		&s.ShowKickChat,
		&s.AbuseFilter,
		&s.Level,
		&s.MultipleTeamJoin,
		&s.EveryoneCreateTeam,
		&s.FirstSortTeams,
		&s.EnableAds,
		&s.ReadonlyMemberCount,
		&s.ReadonlyJoinlistCount,
		&s.ReadonlyGroupLevel,
	)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("(Model_Group_From_Where) #SQL:  ", err)
		}
		return nil
	}
	return &s
}

// # Group/Model_Group_JoinListUser
type Struct_Model_Group_JoinListUser struct {
	Id       int    `db:"id" json:"id"`
	Nick     string `db:"nick" json:"nick"`
	Name     string `db:"name" json:"name"`
	Image    string `db:"image" json:"image"`
	About_me string `db:"about_me" json:"about_me"`
}

func Model_Group_JoinListUser(group_id int, user_id int) *Struct_Model_Group_JoinListUser {
	var s Struct_Model_Group_JoinListUser
	query := "SELECT `user`.`id`,`user`.`nick`,`user`.`name`,`user`.`image`,`user`.`about_me` " +
		"FROM `group_joinlist`  " +
		"LEFT JOIN `user` " +
		"ON `user`.`id` = `group_joinlist`.`user_id` " +
		"WHERE group_id=? AND user_id=? LIMIT 1"
	err := db.QueryRow(query, group_id, user_id).Scan(
		&s.Id,
		&s.Nick,
		&s.Name,
		&s.Image,
		&s.About_me,
	)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("(Model_Group_JoinListUser) #SQL:  ", err)
		}
		return nil
	}
	return &s
}

// # Group/Route_Group_Add
var default_home_text = `
# Merhaba, yeni sunucuna hoş geldin!
+ Varsayılan olarak #Kurallar, #Duyurular, #Paylaşımlar ve #Sohbet metin kanallarını senin için oluşturduk.
+ Sol taraftan yeni kanal oluşturabilir, kanalları düzenleyebilirsin.
+ Bu karşılama metnini sağ üstten "Ana Sayfayı Düzenle" butonuyla değiştirebilirsin.
+ Sunucuna kısa bir açıklama eklersen daha çok kişi seni bulabilir.
+ @millet yazarak topluluk üyelerine bildirim gönderebilirsin.
+ İyi eğlenceler!

Engelsiz Meydan Ekibi =)
`

func Route_Group_Add(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not found")
	}

	zero_model_count := SelectInt("SELECT COUNT(`id`) FROM `group` WHERE `owner_id`=? AND `model`=0 LIMIT 1", user_id)
	if zero_model_count > 0 && user_id > 4 {
		return Error(nil, "you have already zero model group")
	}

	name := String(param, "name")
	if len(name) < 4 {
		return Error(nil, "group name must min 4 char")
	}

	description := String(param, "description")

	nick := random_hex(32)
	id := Add_Group(name, nick, description, user_id, default_home_text)
	if id != 0 {
		Add_Channel("kurallar", "📜 Kurallar", "Sunucunun kuralları", "#000000", "", 0, id, "", "-1", "", "", "", "", "", "", "", "")
		Add_Channel("duyurular", "📢 Duyurular", "Sunucunun duyuruları", "#000000", "", 1, id, "", "-1", "", "", "", "", "", "", "", "")
		Add_Channel("paylasimlar", "😂 Paylaşımlar", "Sunucunun Paylaşımları", "#000000", "", 1, id, "", "-1", "0", "", "", "", "", "", "", "")
		Add_Channel("sohbet", "💬 Sohbet", "Sohbet muhabbet Paylaşımları", "#000000", "", 1, id, "", "-1", "0", "", "", "", "", "", "", "")


		Add_Member(id, user_id, "", "")
	}
	return Success(nick, "group created")
}

// # Group/Route_Group_Del
func Route_Group_Del(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)
	group_id := SelectInt("SELECT `id` FROM `group` WHERE `id`=? AND `owner_id`=? LIMIT 1",
		Int(param, "group_id"), user_id)

	if group_id == 0 {
		return Error(nil, "group not found")
	}

	tx, err := db.Begin()
	if err != nil {
		return Error(nil, "a problem occurred")
	}
	defer tx.Rollback() // commit olmazsa geri al

	if _, err := tx.Exec("DELETE crp FROM `channel_role_permission` crp JOIN `channel` c ON crp.`channel_id`=c.`id` WHERE c.`group_id`=?", group_id); err != nil {
		return Error(nil, "a problem occurred")
	}
	if _, err := tx.Exec("DELETE cup FROM `channel_user_permission` cup JOIN `channel` c ON cup.`channel_id`=c.`id` WHERE c.`group_id`=?", group_id); err != nil {
		return Error(nil, "a problem occurred")
	}
	if _, err := tx.Exec("DELETE FROM `channel` WHERE `group_id`=?", group_id); err != nil {
		return Error(nil, "a problem occurred")
	}
	if _, err := tx.Exec("DELETE FROM `group` WHERE `id`=?", group_id); err != nil {
		return Error(nil, "a problem occurred")
	}
	if err := tx.Commit(); err != nil {
		return Error(nil, "a problem occurred")
	}

	return Success(group_id)
}

// # Group/Route_Group_Founder
func Route_Group_Founder(r *http.Request, param map[string]interface{}) Response {
	group_id := Func_Group_ID(param)
	if group_id < 1 {
		return Error(nil, "group not found")
	}

	owner_id := SelectInt("SELECT `owner_id` FROM `group` WHERE `id`=?", group_id)
	if owner_id < 1 {
		return Error(nil, "group not found")
	}
	return Success(Model_Member(group_id, owner_id))
}

// # Group/Route_Group_Get
func Route_Group_Get(r *http.Request, param map[string]interface{}) Response {
	id := Int(param, "id")
	nick := String(param, "nick")
	if id != 0 {
		write(id, "")
		return Success(Model_Group_From_Where(id, ""))
		//return Success( Model_Group_From_ID( id ) )
	} else if nick != "" {
		return Success(Model_Group_From_Where(0, nick))
		//return Success(Model_Group_From_Nick(nick))
	}
	return Error(nil, "group not found")
}

// # Group/Route_Group_Join
func Route_Group_Join(r *http.Request, param map[string]interface{}) Response {
	group_id := Func_Group_ID(param)
	if group_id < 1 {
		return Error(nil, "group not found")
	}
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not found")
	}

	is_member_joined := Model_Member(group_id, user_id)
	if is_member_joined != nil {
		return Error(nil, "you are already member")
	}

	var founded_id int
	var everyone_member int
	db.QueryRow("SELECT `id`,`everyone_member` FROM `group` WHERE `id`=?", group_id).Scan(&founded_id, &everyone_member)
	if founded_id < 1 {
		return Error(nil, "group not found")
	}

	if everyone_member == 1 {
		response := Add_Member(group_id, user_id, "", "")
		if response > 0 {
			go Signal(group_id, 0, 0, ">groups."+IntegerToString(group_id)+".$member."+IntegerToString(user_id)+" "+ToJson(Model_Member(group_id, user_id)))
			go Signal(0, 0, user_id, "?mygroups /!api/group/list {} idfy")
			go Signal(0, 0, user_id, "?groups."+IntegerToString(group_id)+".>permission /!api/permission/power {\"group_id\":"+IntegerToString(group_id)+"} setify")
			go func() {
				owner_id := SelectInt("SELECT `owner_id` FROM `group` WHERE `id`=?", group_id)
				nid := Add_Notification(owner_id, "member_joined", user_id, group_id, 0, 0, "")
				Push_Notification(nid)
			}()
			go Bot("group/join", group_id, 0, 0, user_id, 0, "")
			go UpdateGroupReadOnlyMemberCount(group_id)
			return Success(response, "you are joined to group")
		}
	} else {
		user_is_join_request_maded := Model_Group_JoinListUser(group_id, user_id)
		if user_is_join_request_maded != nil {
			return Error(0, "you already join request sended")
		}
		response := Add_Group_JoinList(group_id, user_id)
		if response > 0 {
			go Signal(group_id, 0, 0, ">groups."+IntegerToString(group_id)+".$joinlist."+IntegerToString(user_id)+" "+ToJson(Model_Group_JoinListUser(group_id, user_id)))
			return Success(response, "group join request sended")
		}
	}
	return Error(nil, "a problem occurred")
}

func UpdateGroupReadOnlyMemberCount(group_id int) int {
	return Update("UPDATE `group` g SET g.readonly_member_count = (SELECT COUNT(*) FROM `member` m WHERE m.`group_id`=g.`id` AND `block`=0) WHERE g.`id`=?", group_id)
}

// # Group/Route_Group_JoinList
func Route_Group_JoinList(r *http.Request, param map[string]interface{}) Response {
	group_id := Func_Group_ID(param)
	if group_id < 1 {
		return Error(nil, "group not found")
	}
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not found")
	}
	power := Func_Permission_Power(group_id, user_id)
	if power.Member == 0 {
		return Error(nil, "permission denied")
	}
	return Success(List_Group_JoinList(group_id))
}

// # Group/Route_Group_Leave
func Route_Group_Leave(r *http.Request, param map[string]interface{}) Response {
	group_id := Func_Group_ID(param)
	if group_id < 1 {
		return Error(nil, "group not found")
	}
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not found")
	}

	var owner_id int
	db.QueryRow("SELECT `owner_id` FROM `group` WHERE `id`=? LIMIT 1", group_id).Scan(&owner_id)

	if owner_id == 0 {
		return Error(nil, "group not found")
	}

	if owner_id == user_id {
		return Error(nil, "the group founder cannot leave the group")
	}

	power := Func_Permission_Power(group_id, user_id)
	if power.Block == 0 {
		tx, err := db.Begin()
		if err != nil {
			return Error(nil, "a problem occurred")
		}
		defer tx.Rollback() // commit olmazsa geri al

		if _, err := tx.Exec("DELETE mr FROM `member_role` mr JOIN `member` m ON mr.`member_id`=m.`id` WHERE m.`user_id`=? AND m.`group_id`=?", user_id, group_id); err != nil {
			return Error(nil, "a problem occurred")
		}
		if _, err := tx.Exec("DELETE mc FROM `member_crew` mc JOIN `member` m ON mc.`member_id`=m.`id` WHERE m.`user_id`=? AND m.`group_id`=?", user_id, group_id); err != nil {
			return Error(nil, "a problem occurred")
		}
		if _, err := tx.Exec("DELETE FROM `community_user_roles` WHERE `community_id`=? AND `user_id`=?", group_id, user_id); err != nil {
			return Error(nil, "a problem occurred")
		}
		res, err := tx.Exec("DELETE FROM `member` WHERE `user_id`=? AND `group_id`=?", user_id, group_id)
		if err != nil {
			return Error(nil, "a problem occurred")
		}
		_rows, err := res.RowsAffected()
		if err != nil {
			_rows = 0
		}
		if err := tx.Commit(); err != nil {
			return Error(nil, "a problem occurred")
		}

		defer Signal(group_id, 0, 0, "-groups."+IntegerToString(group_id)+".$member."+IntegerToString(user_id))
		defer Signal(0, 0, user_id, "?mygroups /!api/group/list {} idfy")
		defer Signal(0, 0, user_id, "?groups."+IntegerToString(group_id)+".>permission /!api/permission/power {\"group_id\":"+IntegerToString(group_id)+"} setify")
		go Bot("group/leave", group_id, 0, 0, user_id, 0, "")
		go UpdateGroupReadOnlyMemberCount(group_id)
		return Success(_rows, "you left the group")
	} else {
		return Error(nil, "permission denied")
	}
	return Success(1)
}

// # Group/Route_Group_List
func Route_Group_List(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(0, "user not found")
	}
	return Success(List_Group_From_User_ID(user_id), "mygroups")
}

// # Group/Route_Group_Online
func Route_Group_Online(r *http.Request, param map[string]interface{}) Response {
	group_id := Func_Group_ID(param)
	if group_id < 1 {
		return Error(nil, "group not found")
	}
	//query := "SELECT GROUP_CONCAT(`online`.id ORDER BY `online`.id SEPARATOR ',') AS ids FROM `member` RIGHT JOIN `online` ON `online`.`id` = `member`.`user_id` WHERE `member`.group_id = ?"
	query := "SELECT GROUP_CONCAT( CONCAT(`online`.id,'-',`online`.channel_id) ORDER BY `online`.id SEPARATOR ',') AS ids FROM `member` RIGHT JOIN `online` ON `online`.`id` = `member`.`user_id` WHERE `member`.group_id = ?"
	var response string
	db.QueryRow(query, group_id).Scan(&response)
	return Success(response)
}

// # Group/Route_Group_Popular
// Partnerlik basvuru sartlari (frontend Form.Group.html ile ayni degerlerde tutulmali)
var partner_requirements = map[string]int{
	"min_members": 10,
	"min_actives": 3,
	"min_days":    3,
}

func Route_Group_Partner_Apply(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}

	group_id := Int(param, "group_id")
	owner_id := SelectInt("SELECT `owner_id` FROM `group` WHERE `id`=?", group_id)
	if owner_id == 0 {
		return Error(group_id, "group not found")
	}
	if owner_id != user_id {
		return Error(nil, "only the group owner can apply")
	}

	status := SelectInt("SELECT `partner_status` FROM `group` WHERE `id`=?", group_id)
	if status == 1 {
		return Error(nil, "application already pending")
	}
	if status == 2 {
		return Error(nil, "group is already partner")
	}

	member_count := SelectInt("SELECT `readonly_member_count` FROM `group` WHERE `id`=?", group_id)
	if member_count < partner_requirements["min_members"] {
		return Error(nil, "group needs at least "+IntegerToString(partner_requirements["min_members"])+" members")
	}

	actives := SelectInt("SELECT COUNT(DISTINCT `online`.`id`) FROM `member` LEFT JOIN `online` ON `member`.`user_id`=`online`.`id` WHERE `member`.`group_id`=?", group_id)
	if actives < partner_requirements["min_actives"] {
		return Error(nil, "group needs at least "+IntegerToString(partner_requirements["min_actives"])+" active members")
	}

	age := SelectInt("SELECT DATEDIFF(NOW(), `created_at`) FROM `group` WHERE `id`=?", group_id)
	if age < partner_requirements["min_days"] {
		return Error(nil, "group must be at least "+IntegerToString(partner_requirements["min_days"])+" days old")
	}

	description := SelectString("SELECT `description` FROM `group` WHERE `id`=?", group_id)
	image := SelectString("SELECT `image` FROM `group` WHERE `id`=?", group_id)
	if description == "" || image == "" {
		return Error(nil, "group needs a description and an icon")
	}

	discover := SelectInt("SELECT `discover_me` FROM `group` WHERE `id`=?", group_id)
	if discover < 1 {
		return Error(nil, "group must be discoverable")
	}

	if Update("UPDATE `group` SET `partner_status`=1 WHERE `id`=?", group_id) == 0 {
		return Error(nil, "system error")
	}
	return Success(1, "partner application sent")
}

func Route_Group_Popular(r *http.Request, param map[string]interface{}) Response {
	return Success(List_Group_Popular(), "populars")
}

// # Group/Route_Group_Set
func Route_Group_Set(r *http.Request, param map[string]interface{}) Response {
	return Success(1)
}

// # Group/Route_Group_Set_Home
func Route_Group_Set_Home(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not found")
	}

	group_id := Func_Group_ID(param)
	if group_id < 1 {
		return Error(nil, "group not found")
	}

	power := Func_Permission_Power(group_id, user_id)
	if power.Group == 0 {
		return Error(nil, "permission problem")
	}

	home := String(param, "home")
	if len(home) < 140 {
		return Error(nil, "homepage text must be at least 140 characters")
	}

	if len(home) > 4096 {
		return Error(nil, "homepage text must be at most 1024 characters")
	}

	res := Update("UPDATE `group` SET `home`=? WHERE `id`=?", home, group_id)
	if res == 0 {
		//return Error(nil,"problem")
		return Success(nil, "homepage changed")
	} else {
		defer Signal(group_id, 0, 0, ">groups."+IntegerToString(group_id)+".home "+ToJson(home))
		return Success(nil, "homepage changed")
	}
}

// # Group/Route_Group_Set_Permissions
func Route_Group_Set_Permissions(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not found")
	}

	group_id := Func_Group_ID(param)
	if group_id < 1 {
		return Error(nil, "group not found")
	}

	power := Func_Permission_Power(group_id, user_id)
	if power.Group == 0 {
		return Error(nil, "permission problem")
	}

	discover_me := Int(param, "discover_me")
	everyone_member := Int(param, "everyone_member")
	abuse_filter := Int(param, "abuse_filter")
	enable_ads := Int(param, "enable_ads")

	response := Update("UPDATE `group` SET `discover_me`=?,`everyone_member`=?,`abuse_filter`=?,`enable_ads`=? WHERE `id`=?",
		discover_me, everyone_member, abuse_filter, enable_ads, group_id)

	signal := ">groups." + IntegerToString(group_id) + ".discover_me " + IntegerToString(discover_me) + "\n"
	signal += ">groups." + IntegerToString(group_id) + ".everyone_member " + IntegerToString(everyone_member) + "\n"
	signal += ">groups." + IntegerToString(group_id) + ".abuse_filter " + IntegerToString(abuse_filter) + "\n"
	signal += ">groups." + IntegerToString(group_id) + ".enable_ads " + IntegerToString(enable_ads) + "\n"
	defer Signal(group_id, 0, 0, signal)

	return Success(response, "group updated")
}

// # Group/Route_Group_Set_Profile
func Route_Group_Set_Profile(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}

	group_id := Func_Group_ID(param)
	if group_id < 1 {
		return Error(nil, "group not found")
	}

	power := Func_Permission_Power(group_id, user_id)
	if power.Group == 0 {
		return Error(nil, "permission error")
	}

	name := String(param, "name")
	if len(name) < 4 {
		return Error(nil, "group name must min 4 char")
	}

	description := String(param, "description")

	image := String(param, "image")
	if !Is_Uploaded_Image_URL(image) {
		return Error(0, "image not found")
	}

	response := Update("UPDATE `group` SET `name`=?, `description`=?, `image`=? WHERE `id`=?", name, description, image, group_id)

	if response != 0 {
		signal := ">groups." + IntegerToString(group_id) + ".name \"" + name + "\"\n"
		signal += ">groups." + IntegerToString(group_id) + ".description \"" + description + "\"\n"
		signal += ">groups." + IntegerToString(group_id) + ".image \"" + image + "\"\n"
		defer Signal(group_id, 0, 0, signal)
	}

	return Success(response, "group updated")
}

// # Group/Route_Group_Set_Socials
func Route_Group_Set_Socials(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}

	group_id := Func_Group_ID(param)
	if group_id < 1 {
		return Error(nil, "group not found")
	}

	power := Func_Permission_Power(group_id, user_id)
	if power.Group == 0 {
		return Error(nil, "permission error")
	}

	social_instagram := String(param, "social_instagram")
	social_x := String(param, "social_x")
	social_youtube := String(param, "social_youtube")
	social_tiktok := String(param, "social_tiktok")
	social_kick := String(param, "social_kick")
	social_twitch := String(param, "social_twitch")
	social_steam := String(param, "social_steam")
	social_github := String(param, "social_github")
	social_linkedin := String(param, "social_linkedin")
	//social_website := String(param,"social_website")

	response := Update("UPDATE `group` SET `social_instagram`=?,`social_x`=?,`social_youtube`=?,`social_tiktok`=?,`social_kick`=?,`social_twitch`=?,`social_steam`=?,`social_github`=?,`social_linkedin`=? WHERE `id`=?",
		social_instagram, social_x, social_youtube, social_tiktok, social_kick, social_twitch, social_steam, social_github, social_linkedin, group_id)

	defer Signal(group_id, 0, 0, ">=groups."+IntegerToString(group_id)+".socials "+ToJson((map[string]interface{}{
		"social_instagram": social_instagram,
		"social_x":         social_x,
		"social_youtube":   social_youtube,
		"social_tiktok":    social_tiktok,
		"social_kick":      social_kick,
		"social_twitch":    social_twitch,
		"social_steam":     social_steam,
		"social_github":    social_github,
		"social_linkedin":  social_linkedin,
	})))
	return Success(response, "group social accounts updated")
}

// # Group/Route_Group_Sort
func Route_Group_Sort(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(0, "user not found")
	}

	group_ids := String(param, "group_ids")
	ids := SplitInt(group_ids)

	for index, id := range ids {
		go Update("UPDATE `member` SET `order` = ? WHERE `user_id`=? AND `group_id`=?", index, user_id, id)
	}

	return Success(1)
}

// # Market/Add_App
type Struct_Get_App struct {
	ID          int    `db:"name" json:"id"`
	UserID      int    `db:"user_id" json:"user_id"`
	AppTypeID   int    `db:"app_type_id" json:"app_type_id"`
	Nick        string `db:"nick" json:"nick"`
	Name        string `db:"name" json:"name"`
	Description string `db:"description" json:"description"`
	Image       string `db:"image" json:"image"`
	Icon        string `db:"icon" json:"icon"`
	Link        string `db:"link" json:"link"`
	Webhook     string `db:"webhook" json:"webhook"`
	Css         string `db:"css" json:"css"`
	Price       int    `db:"price" json:"price"`
}

func Add_App(UserID int, AppTypeID int, Nick string, Name string, Description string, Image string, Icon string, Link string, Webhook string, Css string, Price int) int {
	res, err := db.Exec("INSERT INTO `app` (`user_id`,`app_type_id`,`nick`,`name`,`description`,`image`,`icon`,`link`,`webhook`,`css`,`price`) VALUES (?,?,?,?,?,?,?,?,?,?,?)",
		UserID, AppTypeID, Nick, Name, Description, Image, Icon, Link, Webhook, Css, Price)

	if err != nil {
		log.Println("(Add_App) #SQL:  ", err)
		return 0
	}
	_id, err := res.LastInsertId()
	if err != nil {
		_id = 0
	}
	return int(_id)
}

func Set_App(id int, UserID int, AppTypeID int, Nick string, Name string, Description string, Image string, Icon string, Link string, Webhook string, Css string, Price int) int {
	res, err := db.Exec("UPDATE `app` SET `user_id` = ?,`app_type_id` = ?,`nick` = ?,`name` = ?,`description` = ?,`image` = ?,`icon` = ?,`link` = ?,`webhook` = ?,`css` = ?,`price` = ? WHERE `id`=?",
		UserID, AppTypeID, Nick, Name, Description, Image, Icon, Link, Webhook, Css, Price, id)

	if err != nil {
		log.Println("(Add_App) #SQL:  ", err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	return int(_rows)
}

func Delete_App(id int) int {
	res, err := db.Exec("DELETE FROM `app` WHERE `id`=?", id)
	if err != nil {
		log.Println("(Add_App) #SQL:  ", err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	return int(_rows)
}

func Get_App(id int) *Struct_Get_App {
	var s Struct_Get_App
	query := "SELECT `user_id`,`app_type_id`,`nick`,`name`,`description`,`image`,`icon`,`link`,`webhook`,`css`,`price` FROM `app` WHERE `id`=? LIMIT 1"
	err := db.QueryRow(query, id).Scan(
		&s.UserID,
		&s.AppTypeID,
		&s.Nick,
		&s.Name,
		&s.Description,
		&s.Image,
		&s.Icon,
		&s.Link,
		&s.Webhook,
		&s.Css,
		&s.Price,
	)
	if err != nil {
		log.Println("(Add_App) #SQL:  ", err)
		return nil
	}
	s.ID = id
	return &s
}

// # Market/List_AppComment
type Struct_List_AppComment struct {
	ID    int    `db:"id" json:"id"`
	Text  string `db:"text" json:"text"`
	Rate  int    `db:"rate" json:"rate"`
	Name  string `db:"name" json:"name"`
	Nick  string `db:"nick" json:"nick"`
	Image string `db:"image" json:"image"`
}

func List_AppComment(app_id int, limit int) []Struct_List_AppComment {
	var l []Struct_List_AppComment
	query := "SELECT  " +
		"  `app_comment`.id, " +
		"  `app_comment`.text, " +
		"  `app_comment`.rate, " +
		"  `user`.name, " +
		"  `user`.nick, " +
		"  `user`.image FROM `app_comment`  " +
		"LEFT JOIN `user`  " +
		"ON `app_comment`.user_id = `user`.id  " +
		"WHERE `app_comment`.app_id = ?  " +
		"ORDER BY `app_comment`.id DESC  " +
		"LIMIT ?"
	rows, err := db.Query(query, app_id, limit)
	defer rows.Close()
	if err != nil {
		log.Println("(List_AppComment) #SQL:  ", err)
		return l
	}
	for rows.Next() {
		var s Struct_List_AppComment
		err := rows.Scan(
			&s.ID,
			&s.Text,
			&s.Rate,
			&s.Name,
			&s.Nick,
			&s.Image,
		)
		if err == nil {
			l = append(l, s)
		}
	}
	return l
}

// # Market/List_Library
type Struct_List_Library struct {
	ID             int     `db:"id" json:"id"`
	Name           string  `db:"name" json:"name"`
	Link           string  `db:"link" json:"link"`
	Webhook        string  `db:"webhook" json:"webhook"`
	CreatedAt      string  `db:"created_at" json:"created_at"`
	Description    string  `db:"description" json:"description"`
	Image          string  `db:"image" json:"image"`
	Icon           string  `db:"icon" json:"icon"`
	AppTypeID      int     `db:"app_type_id" json:"app_type_id"`
	Verify         int     `db:"verify" json:"verify"`
	Reason         string  `db:"reason" json:"reason"`
	WaitingVerify  int     `db:"waiting_verify" json:"waiting_verify"`
	Css            string  `db:"css" json:"css"`
	Price          int     `db:"price" json:"price"`
	Disabled       int     `db:"disabled" json:"disabled"`
	Hide           int     `db:"hide" json:"hide"`
	Rate           float32 `db:"rate" json:"rate"`
	PublisherID    int     `db:"publisher_id" json:"publisher_id"`
	PublisherNick  string  `db:"publisher_nick" json:"publisher_nick"`
	PublisherImage string  `db:"publisher_image" json:"publisher_image"`
}

func List_Library(user_id int, limit int) []Struct_List_Library {
	var l []Struct_List_Library
	query := "SELECT  " +
		"    `app`.id,  " +
		"    `app`.name,  " +
		"    `app`.link,  " +
		"    `app`.webhook,  " +
		"    `app`.created_at,  " +
		"    `app`.description,  " +
		"    `app`.image,  " +
		"    `app`.icon,  " +
		"    `app`.app_type_id as 'app_type_id',  " +
		"    `app`.verify,  " +
		"    `app`.reason,  " +
		"    `app`.waiting_verify,  " +
		"    `app`.css,  " +
		"    `app`.price,  " +
		"    `app`.disabled,  " +
		"    `app`.hide,  " +
		"    IFNULL( AVG(`app_comment`.rate) , -1.00) as 'rate', " +
		"    `user`.id as 'publisher_id',  " +
		"    `user`.nick as 'publisher_nick',  " +
		"    `user`.image as 'publisher_image'   " +
		"FROM `app_library` " +
		"LEFT JOIN `app` " +
		"ON `app`.id = `app_library`.app_id  " +
		"LEFT JOIN `user`  " +
		"  ON `app`.user_id = `user`.id  " +
		"LEFT JOIN `app_comment` " +
		"  ON `app_comment`.app_id = `app`.id " +
		"WHERE  " +
		"  `app`.blocked = 0 AND " +
		"  `app_library`.user_id = ? " +
		"GROUP BY `app`.id " +
		"ORDER BY `rate`, `app`.verify DESC " +
		"LIMIT ?"
	rows, err := db.Query(query, user_id, limit)
	defer rows.Close()
	if err != nil {
		log.Println("(List_Library) #SQL:  ", err)
		return l
	}
	for rows.Next() {
		var s Struct_List_Library
		err := rows.Scan(
			&s.ID,
			&s.Name,
			&s.Link,
			&s.Webhook,
			&s.CreatedAt,
			&s.Description,
			&s.Image,
			&s.Icon,
			&s.AppTypeID,
			&s.Verify,
			&s.Reason,
			&s.WaitingVerify,
			&s.Css,
			&s.Price,
			&s.Disabled,
			&s.Hide,
			&s.Rate,
			&s.PublisherID,
			&s.PublisherNick,
			&s.PublisherImage,
		)
		if err == nil {
			l = append(l, s)
		}
	}
	return l
}

// # Market/List_Market
type Struct_List_Market struct {
	ID             int     `db:"id" json:"id"`
	Name           string  `db:"name" json:"name"`
	Link           string  `db:"link" json:"link"`
	Webhook        string  `db:"webhook" json:"webhook"`
	CreatedAt      string  `db:"created_at" json:"created_at"`
	Description    string  `db:"description" json:"description"`
	Image          string  `db:"image" json:"image"`
	Icon           string  `db:"icon" json:"icon"`
	AppTypeID      int     `db:"app_type_id" json:"app_type_id"`
	Verify         int     `db:"verify" json:"verify"`
	Reason         string  `db:"reason" json:"reason"`
	WaitingVerify  int     `db:"waiting_verify" json:"waiting_verify"`
	Css            string  `db:"css" json:"css"`
	Price          int     `db:"price" json:"price"`
	Disabled       int     `db:"disabled" json:"disabled"`
	Hide           int     `db:"hide" json:"hide"`
	Rate           float32 `db:"rate" json:"rate"`
	PublisherID    int     `db:"publisher_id" json:"publisher_id"`
	PublisherNick  string  `db:"publisher_nick" json:"publisher_nick"`
	PublisherImage string  `db:"publisher_image" json:"publisher_image"`
	InstallCount   int     `db:"install_count" json:"install_count"`
}

func List_Market(app_hide int, app_id int, app_types string, market_id int, verified int, search string, limit int) []Struct_List_Market {
	var l []Struct_List_Market
	query := "SELECT  " +
		"    `app`.id,  " +
		"    `app`.name,  " +
		"    `app`.link,  " +
		"    `app`.webhook,  " +
		"    `app`.created_at,  " +
		"    `app`.description,  " +
		"    `app`.image,  " +
		"    `app`.icon,  " +
		"    `app`.app_type_id as 'app_type_id',  " +
		"    `app`.verify,  " +
		"    `app`.reason,  " +
		"    `app`.waiting_verify,  " +
		"    `app`.css,  " +
		"    `app`.price,  " +
		"    `app`.disabled,  " +
		"    `app`.hide,  " +
		"    IFNULL( AVG(`app_comment`.rate) , -1.00) as 'rate', " +
		"    `user`.id as 'publisher_id',  " +
		"    `user`.nick as 'publisher_nick',  " +
		"    `user`.image as 'publisher_image', " +
		"    (SELECT COUNT(*) FROM `channel` WHERE `data`=`app`.id) as 'install_count' " +
		"FROM `app`  " +
		"LEFT JOIN `user`  " +
		"  ON `app`.user_id = `user`.id  " +
		"LEFT JOIN `app_comment` " +
		"  ON `app_comment`.app_id = `app`.id " +
		"WHERE  " +
		"  `app`.blocked = 0 AND " +
		"  ( ?=-1 OR ?=`app`.hide) AND " +
		"  ( ?=0 OR  ?=`app`.id ) AND " +
		"  ( ?=\"\" OR FIND_IN_SET(`app`.app_type_id, ? ) ) AND " +
		"  ( ?=0 OR ?=`app`.user_id) AND " +
		"  ( ?=-1 OR ?=`app`.verify) AND " +
		"  ( ?=\"\" OR app.name LIKE CONCAT(\"%\", ? ,\"%\") ) " +
		"GROUP BY `app`.id " +
		"ORDER BY `rate`, `app`.verify DESC " +
		"LIMIT ?"
	rows, err := db.Query(query, app_hide, app_hide, app_id, app_id, app_types, app_types, market_id, market_id, verified, verified, search, search, limit)
	defer rows.Close()
	if err != nil {
		log.Println("(List_Market) #SQL:  ", err)
		return l
	}
	for rows.Next() {
		var s Struct_List_Market
		err := rows.Scan(
			&s.ID,
			&s.Name,
			&s.Link,
			&s.Webhook,
			&s.CreatedAt,
			&s.Description,
			&s.Image,
			&s.Icon,
			&s.AppTypeID,
			&s.Verify,
			&s.Reason,
			&s.WaitingVerify,
			&s.Css,
			&s.Price,
			&s.Disabled,
			&s.Hide,
			&s.Rate,
			&s.PublisherID,
			&s.PublisherNick,
			&s.PublisherImage,
			&s.InstallCount,
		)
		if err == nil {
			l = append(l, s)
		}
	}
	return l
}

// # Market/Model_AppComment
type Struct_Model_AppComment struct {
	ID    int    `db:"id" json:"id"`
	Text  string `db:"text" json:"text"`
	Rate  int    `db:"rate" json:"rate"`
	Name  string `db:"name" json:"name"`
	Nick  string `db:"nick" json:"nick"`
	Image string `db:"image" json:"image"`
}

func Model_AppComment(app_comment_id int) *Struct_Model_AppComment {
	var s Struct_Model_AppComment
	query := "SELECT  " +
		"  `app_comment`.id, " +
		"  `app_comment`.text, " +
		"  `app_comment`.rate, " +
		"  `user`.name, " +
		"  `user`.nick, " +
		"  `user`.image  " +
		"FROM `app_comment`  " +
		"LEFT JOIN `user`  " +
		"ON `app_comment`.user_id = `user`.id  " +
		"WHERE `app_comment`.id = ? LIMIT 1"
	err := db.QueryRow(query, app_comment_id).Scan(
		&s.ID,
		&s.Text,
		&s.Rate,
		&s.Name,
		&s.Nick,
		&s.Image,
	)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("(Model_AppComment) #SQL:  ", err)
		}
		return nil
	}
	return &s
}

// # Market/Model_Publisher
type Struct_Model_Publisher struct {
	ID            int    `db:"id" json:"id"`
	Nick          string `db:"nick" json:"nick"`
	Name          string `db:"name" json:"name"`
	Image         string `db:"image" json:"image"`
	AboutMe       string `db:"about_me" json:"about_me"`
	AppCount      int    `db:"app_count" json:"app_count"`
	Blocked       int    `db:"blocked" json:"blocked"`
	BlockedReason string `db:"blocked_reason" json:"blocked_reason"`
}

func Model_Publisher(publisher_id int) *Struct_Model_Publisher {
	var s Struct_Model_Publisher
	query := "SELECT  " +
		"  user.id as 'id', " +
		"  user.nick as 'nick', " +
		"  user.name as 'name', " +
		"  user.image as 'image', " +
		"  user.about_me as 'about_me', " +
		"  (SELECT COUNT(id) FROM `app` WHERE `app`.user_id = `user`.id ) as 'app_count', " +
		"  user.blocked, " +
		"  user.blocked_reason " +
		"FROM `user` " +
		"WHERE `user`.id=? LIMIT 1"
	err := db.QueryRow(query, publisher_id).Scan(
		&s.ID,
		&s.Nick,
		&s.Name,
		&s.Image,
		&s.AboutMe,
		&s.AppCount,
		&s.Blocked,
		&s.BlockedReason,
	)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("(Model_Publisher) #SQL:  ", err)
		}
		return nil
	}
	return &s
}

// # Market/Model_Revision
type Struct_Model_Revision struct {
	ID          int    `db:"id" json:"id"`
	Name        string `db:"name" json:"name"`
	Description string `db:"description" json:"description"`
	Image       string `db:"image" json:"image"`
	Icon        string `db:"icon" json:"icon"`
	AppTypeID   int    `db:"app_type_id" json:"app_type_id"`
	Link        string `db:"link" json:"link"`
	Webhook     string `db:"webhook" json:"webhook"`
	Css         string `db:"css" json:"css"`
	Request     int    `db:"request" json:"request"`
	RequestTime string `db:"request_time" json:"request_time"`
	Reason      string `db:"reason" json:"reason"`
}

func Model_Revision(id int) *Struct_Model_Revision {
	var s Struct_Model_Revision
	query := "SELECT  " +
		"  a.app_id as 'id', " +
		"  a.name, a.description, " +
		"  a.image, a.icon, " +
		"  a.app_type_id, " +
		"  a.link, a.webhook, a.css, " +
		"  a.request, a.request_time, a.reason " +
		"FROM app_revision a WHERE id=? LIMIT 1"
	err := db.QueryRow(query, id).Scan(
		&s.ID,
		&s.Name,
		&s.Description,
		&s.Image,
		&s.Icon,
		&s.AppTypeID,
		&s.Link,
		&s.Webhook,
		&s.Css,
		&s.Request,
		&s.RequestTime,
		&s.Reason,
	)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("(Model_Revision) #SQL:  ", err)
		}
		return nil
	}
	return &s
}

// # Market/Route_Market_API_Get
func Route_Market_API_Get(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not found")
	}

	app_id := Int(param, "app_id")
	if app_id < 1 {
		return Error(nil, "app not found")
	}

	app_id = SelectInt("SELECT id FROM app WHERE id=? AND user_id=?", app_id, user_id)
	if app_id < 1 {
		return Error(nil, "app not found")
	}

	app_key := SelectString("SELECT `api_token` FROM `app` WHERE `id`=?", app_id)
	if app_key == "" {
		app_key = random_hex(32)
		Update("UPDATE `app` SET `api_token`=? WHERE id=?", app_key, app_id)
	}

	return Success(app_key)

}

// # Market/Route_Market_API_Reset
func Route_Market_API_Reset(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not found")
	}

	app_id := Int(param, "app_id")
	if app_id < 1 {
		return Error(nil, "app not found")
	}

	app_id = SelectInt("SELECT id FROM app WHERE id=? AND user_id=?", app_id, user_id)
	if app_id < 1 {
		return Error(nil, "app not found")
	}

	app_key := random_hex(32)
	Update("UPDATE `app` SET `api_token`=? WHERE id=?", app_key, app_id)

	return Success(app_key)
}

// # Market/Route_Market_Add
func Route_Market_Add(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)

	name := String(param, "name")
	app_type_id := Int(param, "app_type_id")
	description := String(param, "description")
	image := String(param, "image")
	icon := String(param, "icon")

	if user_id < 1 {
		return Error(nil, "user not found")
	}
	if image != "" && !Is_Uploaded_Image_URL(image) {
		return Error(0, "image not found")
	}
	if icon != "" && !Is_Uploaded_Image_URL(icon) {
		return Error(0, "icon not found")
	}
	image = ""
	icon = ""

	none_verified := SelectInt("SELECT COUNT(id) FROM `app` WHERE `user_id`=? AND `verify`=0 AND `hide`=0", user_id)
	if none_verified > 2 {
		return Error(nil, "you have already a draft application")
	}
	id := Add_App(user_id, app_type_id, "", name, description, image, icon, "", "", "", 0)
	defer Signal(0, 0, user_id, ">$myapps."+ToString(id)+" "+ToJson(First(List_Market(-1, id, "", 0, -1, "", 1))))
	return Success(id, "app created")

}

// # Market/Route_Market_App_Install
func Route_Market_App_Install(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not found")
	}

	app_id := Int(param, "app_id")
	if app_id < 1 {
		return Error(nil, "app not found")
	}
	app_id = SelectInt("SELECT id FROM app WHERE (verify=1 OR user_id=? ) AND id=?", user_id, app_id)
	if app_id < 1 {
		return Error(nil, "app not found")
	}

	group_id := Int(param, "group_id")
	if group_id < 1 {
		return Error(nil, "group not found")
	}
	app := Get_App(app_id)

	if app == nil {
		return Error(nil, "app not found")
	}

	if app.AppTypeID == 11 {

		is_member_joined := Model_Member(group_id, app.UserID)
		if is_member_joined != nil {
			return Error(nil, "bot are already installed")
		}

		var founded_id int
		var everyone_member int
		db.QueryRow("SELECT `id`,`everyone_member` FROM `group` WHERE `id`=?", group_id).Scan(&founded_id, &everyone_member)
		if founded_id < 1 {
			return Error(nil, "group not found")
		}

		if everyone_member == 1 {
			response := Add_Member(group_id, app.UserID, "", "")
			if response > 0 {
				go Signal(group_id, 0, 0, ">groups."+IntegerToString(group_id)+".$member."+IntegerToString(app.UserID)+" "+ToJson(Model_Member(group_id, app.UserID)))
				go Signal(0, 0, app.UserID, "?mygroups /!api/group/list {} idfy")
				go Signal(0, 0, app.UserID, "?groups."+IntegerToString(group_id)+".>permission /!api/permission/power {\"group_id\":"+IntegerToString(group_id)+"} setify")
				go func() {
					owner_id := SelectInt("SELECT `owner_id` FROM `group` WHERE `id`=?", group_id)
					nid := Add_Notification(owner_id, "member_joined", app.UserID, group_id, 0, 0, "")
					Push_Notification(nid)
				}()
				go Bot("group/join", group_id, 0, 0, app.UserID, 0, "")
				go UpdateGroupReadOnlyMemberCount(group_id)
				return Success(response, "you are joined to group")
			}
		} else {
			user_is_join_request_maded := Model_Group_JoinListUser(group_id, app.UserID)
			if user_is_join_request_maded != nil {
				return Error(0, "you already join request sended")
			}
			response := Add_Group_JoinList(group_id, app.UserID)
			if response > 0 {
				go Signal(group_id, 0, 0, ">groups."+IntegerToString(group_id)+".$joinlist."+IntegerToString(app.UserID)+" "+ToJson(Model_Group_JoinListUser(group_id, user_id)))
				return Success(response, "group join request sended")
			}
			return Error(nil)
		}

	} else {
		group_id = SelectInt("SELECT `id` FROM `group` WHERE `owner_id`=? AND `id`=?", user_id, group_id)
		if group_id < 1 {
			return Error(nil, "group not found")
		}
		channel_id := Add_Channel(Nickify(app.Name), app.Name, "", "#000000", "", -20, group_id, ToString(app_id), "-1", "", "", "", "", "", "", "", "")
		if channel_id == 0 {
			return Error(nil, "app already installed into group")
		}
		return Success(channel_id, "app installed into group")
	}

	return Error(nil)
}

// # Market/Route_Market_Comment_Add
func Route_Market_Comment_Add(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not found")
	}

	app_id := Int(param, "app_id")
	if app_id < 1 {
		return Error(nil, "app not found")
	}
	app_id = SelectInt("SELECT id FROM app WHERE id=?", app_id)
	if app_id < 1 {
		return Error(nil, "app not found")
	}

	rate := Int(param, "rate")
	if rate < 1 || rate > 5 {
		return Error(nil, "rate value error")
	}

	text := String(param, "text")

	id := Insert("REPLACE INTO app_comment (app_id,user_id,rate,text) VALUES (?,?,?,?)",
		app_id, user_id, rate, text)

	if id > 0 {
		signal := "?$market_comment." + ToString(app_id) + " /!api/market/comment/list {\"app_id\":" + ToString(app_id) + "} idfy"
		defer Signal(0, 0, user_id, signal)
		return Success(id, "comment added")
	}

	return Error(nil, "problem accoured")
}

// # Market/Route_Market_Comment_List
func Route_Market_Comment_List(r *http.Request, param map[string]interface{}) Response {
	app_id := Int(param, "app_id")
	if app_id < 1 {
		return Error(nil, "app not found")
	}

	return Success(List_AppComment(app_id, 20))
}

// # Market/Route_Market_Get
func Route_Market_Get(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)

	app_id := Int(param, "app_id")
	if app_id < 1 {
		return Error(nil, "app not found")
	}

	list := List_Market(-1, app_id, "", 0, -1, "", 1)
	if len(list) == 1 {
		var app Struct_List_Market = list[0]
		if app.AppTypeID == 11 {
			app.InstallCount = SelectInt("SELECT COUNT(id) FROM `member` WHERE `user_id`=?", app.PublisherID)
		}
		if app.AppTypeID == 13 {
			app.InstallCount = SelectInt("SELECT COUNT(`user_id`) FROM `app_library` WHERE `app_id`=?", app.ID)
		}
		if app.Verify == 1 {
			return Success(app)
		}
		if app.PublisherID == user_id {
			return Success(app)
		}
		if user_id < 4 && user_id > 0 {
			return Success(app)
		}
	}
	return Error(nil, "app not found")
}

// # Market/Route_Market_Hide
func Route_Market_Hide(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}

	app_id := Int(param, "app_id")

	success := Update("UPDATE `app` SET `hide`=1,`verify`=0 WHERE `user_id`=? AND `id`=?", user_id, app_id)

	if success == 0 {
		return Error(nil, "app not found")
	}

	Delete("DELETE FROM `app_revision` WHERE `app_id`=? AND verified=0", app_id)
	go Signal(0, 0, user_id, "=$myapps."+ToString(app_id)+".hide 1")
	go Signal(0, 0, user_id, "=$myapps."+ToString(app_id)+".verify 0")
	return Success(success)
}

// # Market/Route_Market_Library_Add
func Route_Market_Library_Add(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not found")
	}
	app_id := Int(param, "app_id")
	if app_id < 1 {
		return Error(nil, "app not found")
	}
	app_id = SelectInt("SELECT id FROM app WHERE id=?", app_id)
	if app_id < 1 {
		return Error(nil, "app not found")
	}

	id := Insert("REPLACE INTO `app_library` (user_id,app_id) VALUES(?,?)", user_id, app_id)
	list := List_Market(-1, app_id, "", 0, -1, "", 1)
	if len(list) == 1 {
		var app Struct_List_Market = list[0]
		defer Signal(0, 0, user_id, ">$app_library."+ToString(app_id)+" "+ToJson(app))
	}
	return Success(id, "app added into library")
}

// # Market/Route_Market_Library_Del
func Route_Market_Library_Del(r *http.Request, param map[string]interface{}) Response {

	return Error(nil, "api error")

	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not found")
	}
	app_id := Int(param, "app_id")
	if app_id < 1 {
		return Error(nil, "app not found")
	}

	Delete("DELETE FROM `app_library` WHERE user_id=? AND app_id=?", user_id, app_id)

	defer Signal(0, 0, user_id, "-$app_library."+ToString(app_id))
	return Success(nil, "application removed from library")
}

// # Market/Route_Market_Library_List
func Route_Market_Library_List(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not found")
	}

	list := List_Library(user_id, 1000)
	return Success(list)
}

// # Market/Route_Market_List
func Route_Market_List(r *http.Request, param map[string]interface{}) Response {
	app_type_ids := String(param, "app_type_ids")
	publisher_id := Int(param, "publisher_id")
	search := String(param, "search")
	limit := Int(param, "limit")
	verified := Int(param, "verified", -1)

	user_id := Func_User_ID(r)
	if user_id > 4 || user_id < 1 {
		verified = 1
	}

	verified = 1
	if limit > 100 {
		limit = 100
	}
	if limit == 0 {
		limit = 1
	}

	return Success(List_Market(0, 0, app_type_ids, publisher_id, verified, search, limit))
}

// # Market/Route_Market_MyApps
func Route_Market_MyApps(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not found")
	}

	list := List_Market(-1, 0, "", user_id, -1, "", 50)
	return Success(list)
}

// # Market/Route_Market_Publisher_Get
func Route_Market_Publisher_Get(r *http.Request, param map[string]interface{}) Response {
	publisher_id := Int(param, "publisher_id")
	if publisher_id < 1 {
		return Error(nil, "publisher not found")
	}
	publisher := Model_Publisher(publisher_id)
	if publisher != nil {
		return Success(publisher)
	} else {
		return Error(nil, "publisher not found")
	}
}

// # Market/Route_Market_Revision_Get
func Route_Market_Revision_Get(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not found")
	}

	app_id := Int(param, "app_id")
	if app_id < 1 {
		return Error(nil, "app not found")
	}

	app_id = SelectInt("SELECT id FROM app WHERE id=? AND user_id=?", app_id, user_id)
	if app_id < 1 {
		return Error(nil, "app not found")
	}

	lastRevisionID := SelectInt("SELECT id FROM app_revision WHERE app_id=? AND verified=0 ORDER BY id DESC LIMIT 1", app_id)
	if lastRevisionID == 0 {
		app := First(List_Market(-1, app_id, "", 0, -1, "", 1))
		return Success(app)
	}
	return Success(Model_Revision(lastRevisionID))
}

// # Market/Route_Market_Revision_Publish
func Route_Market_Revision_Publish(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not found")
	}

	app_id := Int(param, "app_id")
	if app_id < 1 {
		return Error(nil, "app not found")
	}

	app_id = SelectInt("SELECT id FROM app WHERE id=? AND user_id=?", app_id, user_id)
	if app_id < 1 {
		return Error(nil, "app not found")
	}

	lastRevisionID := SelectInt("SELECT id FROM app_revision WHERE app_id=? AND verified=0 ORDER BY id DESC LIMIT 1", app_id)

	if lastRevisionID == 0 {
		return Error(nil, "you have not a revision")
	} else {
		id := Update("UPDATE app_revision SET reason='', request_time=NOW(), request=1 WHERE id=? AND request=0", lastRevisionID)
		if id == 1 {
			return Success(id, "request sended")
		} else {
			return Success(id, "request sended, please wait")
		}
	}
}

// # Market/Route_Market_Revision_Set_Content
func Route_Market_Revision_Set_Content(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not found")
	}

	app_id := Int(param, "app_id")
	if app_id < 1 {
		return Error(nil, "app not found")
	}

	app_id = SelectInt("SELECT id FROM app WHERE id=? AND user_id=?", app_id, user_id)
	if app_id < 1 {
		return Error(nil, "app not found")
	}

	name := String(param, "name")
	description := String(param, "description")
	image := String(param, "image")
	icon := String(param, "icon")

	if image != "" && !Is_Uploaded_Image_URL(image) {
		return Error(0, "image not found")
	}
	if icon != "" && !Is_Uploaded_Image_URL(icon) {
		return Error(0, "icon not found")
	}

	lastRevisionID := SelectInt("SELECT id FROM app_revision WHERE app_id=? AND verified=0 ORDER BY id DESC LIMIT 1", app_id)

	if lastRevisionID == 0 {
		lastRevisionID = Insert("INSERT INTO app_revision (app_id,app_type_id,name,description,image,icon,link,webhook,css)"+
			"(SELECT id,app_type_id,name,description,image,icon,link,webhook,css FROM `app` WHERE `id`=? LIMIT 1)", app_id)
	}

	is_request := SelectInt("SELECT request FROM app_revision WHERE id=?", lastRevisionID)
	if is_request == 1 {
		return Error(nil, "plase wait accept or reject your verify request")
	}
	id := Update("UPDATE app_revision SET name=?,description=?,image=?,icon=? WHERE id=?", name, description, image, icon, lastRevisionID)
	return Success(id, "revision updated")

}

// # Market/Route_Market_Revision_Set_Detail
func Route_Market_Revision_Set_Detail(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not found")
	}

	app_id := Int(param, "app_id")
	if app_id < 1 {
		return Error(nil, "app not found")
	}

	app_id = SelectInt("SELECT id FROM app WHERE id=? AND user_id=?", app_id, user_id)
	if app_id < 1 {
		return Error(nil, "app not found")
	}

	link := String(param, "link")
	webhook := String(param, "webhooh")
	css := String(param, "css")
	app_type_id := Int(param, "app_type_id")

	if link != "" && IsValidURL(link) == false {
		return Error(nil, "app link not verified")
	}
	if webhook != "" && IsValidURL(webhook) == false {
		return Error(nil, "app webhook not verified")
	}

	lastRevisionID := SelectInt("SELECT id FROM app_revision WHERE app_id=? AND verified=0", app_id)

	if lastRevisionID == 0 {
		lastRevisionID = Insert("INSERT INTO app_revision (app_id,app_type_id,name,description,image,icon,link,webhook,css)"+
			"(SELECT id,app_type_id,name,description,image,icon,link,webhook,css FROM `app` WHERE `id`=? LIMIT 1)", app_id)
	}

	is_request := SelectInt("SELECT request FROM app_revision WHERE id=?", lastRevisionID)
	if is_request == 1 {
		return Error(nil, "plase wait accept or reject your verify request")
	}
	id := Update("UPDATE app_revision SET link=?,webhook=?,css=?,app_type_id=? WHERE id=?", link, webhook, css, app_type_id, lastRevisionID)
	return Success(id, "revision updated")

}

func IsValidURL(s string) bool {
	if strings.TrimSpace(s) == "" {
		return false
	}
	u, err := url.Parse(s)
	if err != nil {
		return false
	}
	if u.Scheme == "" || u.Host == "" {
		return false
	}
	if u.Scheme != "http" && u.Scheme != "https" {
		return false
	}
	host := u.Hostname()
	if host == "" {
		return false
	}
	if strings.EqualFold(host, "localhost") {
		return false
	}
	if ip := net.ParseIP(host); ip != nil {
		return true
	}
	if strings.Contains(host, ".") {
		return true
	}
	return false
}

// # Member/Add_Group_JoinList
type Struct_Get_GroupJoinlist struct {
	ID      int `db:"name" json:"id"`
	GroupID int `db:"group_id" json:"group_id"`
	UserID  int `db:"user_id" json:"user_id"`
}

func Add_Group_JoinList(GroupID int, UserID int) int {
	res, err := db.Exec("INSERT INTO `group_joinlist` (`group_id`,`user_id`) VALUES (?,?)",
		GroupID, UserID)

	if err != nil {
		log.Println("(Add_Group_JoinList) #SQL:  ", err)
		return 0
	}
	_id, err := res.LastInsertId()
	if err != nil {
		_id = 0
	}
	return int(_id)
}

func Set_Group_JoinList(id int, GroupID int, UserID int) int {
	res, err := db.Exec("UPDATE `group_joinlist` SET `group_id` = ?,`user_id` = ? WHERE `id`=?",
		GroupID, UserID, id)

	if err != nil {
		log.Println("(Add_Group_JoinList) #SQL:  ", err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	return int(_rows)
}

func Delete_Group_JoinList(id int) int {
	res, err := db.Exec("DELETE FROM `group_joinlist` WHERE `id`=?", id)
	if err != nil {
		log.Println("(Add_Group_JoinList) #SQL:  ", err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	return int(_rows)
}

func Get_Group_JoinList(id int) *Struct_Get_GroupJoinlist {
	var s Struct_Get_GroupJoinlist
	query := "SELECT * FROM `group_joinlist` WHERE `id`=? LIMIT 1"
	err := db.QueryRow(query, id).Scan(
		&s.ID,
		&s.GroupID,
		&s.UserID,
	)
	if err != nil {
		log.Println("(Add_Group_JoinList) #SQL:  ", err)
		return nil
	}
	s.ID = id
	return &s
}

// # Member/Add_Member
type Struct_Get_Member struct {
	ID      int    `db:"name" json:"id"`
	GroupID int    `db:"group_id" json:"group_id"`
	UserID  int    `db:"user_id" json:"user_id"`
	RoleIDS string `db:"role_ids" json:"role_ids"`
	CrewIDS string `db:"crew_ids" json:"crew_ids"`
}

func Add_Member(GroupID int, UserID int, RoleIDS string, CrewIDS string) int {
	tx, err := db.Begin()
	if err != nil {
		log.Println("(Add_Member) #TX:  ", err)
		return 0
	}
	defer tx.Rollback() // commit olmazsa geri al

	res, err := tx.Exec("INSERT INTO `member` (`group_id`,`user_id`,`role_ids`,`crew_ids`) VALUES (?,?,?,?)",
		GroupID, UserID, RoleIDS, CrewIDS)

	if err != nil {
		log.Println("(Add_Member) #SQL:  ", err)
		return 0
	}
	_id, err := res.LastInsertId()
	if err != nil {
		_id = 0
	}
	if _id < 1 {
		return 0 // id bilinmiyorsa join satirlari yazilamaz; tx geri alinir
	}
	if err := Sync_MemberJoinTX(tx, int(_id), RoleIDS, CrewIDS); err != nil {
		log.Println("(Add_Member) #JOIN:  ", err)
		return 0
	}
	if err := tx.Commit(); err != nil {
		log.Println("(Add_Member) #COMMIT:  ", err)
		return 0
	}
	return int(_id)
}

func Set_Member(id int, GroupID int, UserID int, RoleIDS string, CrewIDS string) int {
	tx, err := db.Begin()
	if err != nil {
		log.Println("(Set_Member) #TX:  ", err)
		return 0
	}
	defer tx.Rollback() // commit olmazsa geri al

	res, err := tx.Exec("UPDATE `member` SET `group_id` = ?,`user_id` = ?,`role_ids` = ?,`crew_ids` = ? WHERE `id`=?",
		GroupID, UserID, RoleIDS, CrewIDS, id)

	if err != nil {
		log.Println("(Set_Member) #SQL:  ", err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	if err := Sync_MemberJoinTX(tx, id, RoleIDS, CrewIDS); err != nil {
		log.Println("(Set_Member) #JOIN:  ", err)
		return 0
	}
	if err := tx.Commit(); err != nil {
		log.Println("(Set_Member) #COMMIT:  ", err)
		return 0
	}
	return int(_rows)
}

func Delete_Member(id int) int {
	tx, err := db.Begin()
	if err != nil {
		log.Println("(Delete_Member) #TX:  ", err)
		return 0
	}
	defer tx.Rollback() // commit olmazsa geri al

	if err := Delete_MemberJoinTX(tx, id); err != nil {
		log.Println("(Delete_Member) #JOIN:  ", err)
		return 0
	}
	res, err := tx.Exec("DELETE FROM `member` WHERE `id`=?", id)
	if err != nil {
		log.Println("(Delete_Member) #SQL:  ", err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	if err := tx.Commit(); err != nil {
		log.Println("(Delete_Member) #COMMIT:  ", err)
		return 0
	}
	return int(_rows)
}

func Get_Member(id int) *Struct_Get_Member {
	var s Struct_Get_Member
	query := "SELECT `group_id`,`user_id`,`role_ids`,`crew_ids` FROM `member` WHERE `id`=? LIMIT 1"
	err := db.QueryRow(query, id).Scan(
		&s.GroupID,
		&s.UserID,
		&s.RoleIDS,
		&s.CrewIDS,
	)
	if err != nil {
		log.Println("(Add_Member) #SQL:  ", err)
		return nil
	}
	s.ID = id
	return &s
}

// # Member/List_Member
type Struct_List_Member struct {
	ID         int    `db:"id" json:"id"`
	Nick       string `db:"nick" json:"nick"`
	Image      string `db:"image" json:"image"`
	Name       string `db:"name" json:"name"`
	Badges     string `db:"badges" json:"badges"`
	AboutMe    string `db:"about_me" json:"about_me"`
	Background string `db:"background" json:"background"`
	RoleIDS    string `db:"role_ids" json:"role_ids"`
	CrewIDS    string `db:"crew_ids" json:"crew_ids"`
	Block      int    `db:"block" json:"block"`
	// Topluluktaki sabit rol (owner/admin/moderator/member). Yalnizca bilgi
	// amacli alan; yetkiler sunucuda denetlenir.
	CommunityRole string `db:"-" json:"community_role"`
}

func List_Member(group_id int) []Struct_List_Member {
	var l []Struct_List_Member
	query := "SELECT  " +
		"  `user`.`id`, " +
		"  `user`.`nick`, " +
		"  `user`.`image`, " +
		"  `user`.`name`, " +
		"  `user`.`badges`, " +
		"  `user`.`about_me`, " +
		"  `user`.`background`, " +
		"  `member`.`role_ids`, " +
		"  `member`.`crew_ids`, " +
		"  `member`.`block` " +
		"FROM `member`  " +
		"LEFT JOIN `user` ON `member`.`user_id` = `user`.`id` " +
		"WHERE `member`.`group_id` = ? and `member`.`block`!=2 " +
		"ORDER BY user.last_seen DESC LIMIT 300"
	rows, err := db.Query(query, group_id)
	defer rows.Close()
	if err != nil {
		log.Println("(List_Member) #SQL:  ", err)
		return l
	}
	for rows.Next() {
		var s Struct_List_Member
		err := rows.Scan(
			&s.ID,
			&s.Nick,
			&s.Image,
			&s.Name,
			&s.Badges,
			&s.AboutMe,
			&s.Background,
			&s.RoleIDS,
			&s.CrewIDS,
			&s.Block,
		)
		if err == nil {
			s.CommunityRole = Get_Community_Role(group_id, s.ID)
			l = append(l, s)
		}
	}
	return l
}

// # Member/Model_Member
type Struct_Model_Member struct {
	ID         int    `db:"id" json:"id"`
	Nick       string `db:"nick" json:"nick"`
	Image      string `db:"image" json:"image"`
	Background string `db:"background" json:"background"`
	Name       string `db:"name" json:"name"`
	Badges     string `db:"badges" json:"badges"`
	AboutMe    string `db:"about_me" json:"about_me"`
	RoleIDS    string `db:"role_ids" json:"role_ids"`
	CrewIDS    string `db:"crew_ids" json:"crew_ids"`
	Block      int    `db:"block" json:"block"`
	CommunityRole string `db:"-" json:"community_role"`
}

func Model_Member(group_id int, user_id int) *Struct_Model_Member {
	var s Struct_Model_Member
	query := "SELECT  " +
		"  `user`.`id`, " +
		"  `user`.`nick`, " +
		"  `user`.`image`, " +
		"  `user`.`background`, " +
		"  `user`.`name`, " +
		"  `user`.`badges`, " +
		"  `user`.`about_me`, " +
		"  `member`.`role_ids`, " +
		"  `member`.`crew_ids`, " +
		"  `member`.`block` " +
		"FROM `member`  " +
		"LEFT JOIN `user` ON `member`.`user_id` = `user`.`id` " +
		"WHERE `member`.`group_id`=? AND `member`.`user_id`=? AND `member`.`block`!=2 LIMIT 1"
	err := db.QueryRow(query, group_id, user_id).Scan(
		&s.ID,
		&s.Nick,
		&s.Image,
		&s.Background,
		&s.Name,
		&s.Badges,
		&s.AboutMe,
		&s.RoleIDS,
		&s.CrewIDS,
		&s.Block,
	)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("(Model_Member) #SQL:  ", err)
		}
		return nil
	}
	s.CommunityRole = Get_Community_Role(group_id, user_id)
	return &s
}

// # Member/Model_Member_From_GroupID
type Struct_Model_Member_From_GroupID struct {
	ID      int    `db:"id" json:"id"`
	GroupID int    `db:"group_id" json:"group_id"`
	RoleIDS string `db:"role_ids" json:"role_ids"`
	CrewIDS string `db:"crew_ids" json:"crew_ids"`
	Block   int    `db:"block" json:"block"`
}

func Model_Member_From_GroupID(group_id int, user_id int) *Struct_Model_Member_From_GroupID {
	var s Struct_Model_Member_From_GroupID
	query := "SELECT `id`,`group_id`, `role_ids`, `crew_ids`, `block` FROM `member` WHERE `group_id`=? AND `user_id`=? LIMIT 1"
	err := db.QueryRow(query, group_id, user_id).Scan(
		&s.ID,
		&s.GroupID,
		&s.RoleIDS,
		&s.CrewIDS,
		&s.Block,
	)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("(Model_Member_From_GroupID) #SQL:  ", err)
		}
		return nil
	}
	return &s
}

// # Member/Model_Member_RoleIDS
func Model_Member_RoleIDS(group_id int, user_id int) string {
	var role_ids string
	query := "SELECT `role_ids` FROM `member` WHERE `group_id`=? AND `user_id`=? LIMIT 1"
	err := db.QueryRow(query, group_id, user_id).Scan(&role_ids)
	if err != nil {
		// log.Println("Not Found:", err)
		return ""
	}
	return role_ids
}

// # Member/Route_Member_Get
func Route_Member_Get(r *http.Request, param map[string]interface{}) Response {

	user_nick := String(param, "user_nick")
	var user_id int
	if user_nick != "" {
		user_id = SelectInt("SELECT `id` FROM `user` WHERE `nick`=?", user_nick)
	} else {
		user_id = Int(param, "user_id")
	}

	if user_id < 1 {
		return Error(0, "user not found")
	}

	group_id := Int(param, "group_id")
	if group_id < 0 {
		return Error(0, "group not found")
	}

	return Success(Model_Member(group_id, user_id))

}

// # Member/Route_Member_Info
func Route_Member_Info(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(0, "user not found")
	}

	group_id := Func_Group_ID(param)
	if group_id < 0 {
		return Error(0, "group not found")
	}

	return Success(Model_Member(group_id, user_id))
}

// # Member/Route_Member_Kick
func Route_Member_Kick(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(0, "user not found")
	}

	group_id := Func_Group_ID(param)
	if group_id < 1 {
		return Error(0, "group not found")
	}

	member_id := Int(param, "user_id")
	if member_id < 1 {
		return Error(0, "member not found")
	}

	power := Func_Permission_Power(group_id, user_id)
	if power.Member == 0 {
		return Error(0, "permission error")
	}

	owner_id := SelectInt("SELECT `owner_id` FROM `group` WHERE `id`=?", group_id)
	if owner_id == member_id {
		return Error(nil, "the group founder cannot leave the group")
	}

	// Hiyerarsi: esit veya yuksek siradaki uye atilamaz.
	actor_role := Get_Community_Role(group_id, user_id)
	target_role := Get_Community_Role(group_id, member_id)
	if target_role != "" && Community_Role_Rank(target_role) >= Community_Role_Rank(actor_role) {
		return Error(0, "permission error")
	}

	tx, err := db.Begin()
	if err != nil {
		return Error(0, "error")
	}
	defer tx.Rollback() // commit olmazsa geri al

	if _, err := tx.Exec("DELETE mr FROM `member_role` mr JOIN `member` m ON mr.`member_id`=m.`id` WHERE m.`user_id`=? AND m.`group_id`=?", member_id, group_id); err != nil {
		return Error(0, "error")
	}
	if _, err := tx.Exec("DELETE mc FROM `member_crew` mc JOIN `member` m ON mc.`member_id`=m.`id` WHERE m.`user_id`=? AND m.`group_id`=?", member_id, group_id); err != nil {
		return Error(0, "error")
	}
	if _, err := tx.Exec("DELETE FROM `community_user_roles` WHERE `community_id`=? AND `user_id`=?", group_id, member_id); err != nil {
		return Error(0, "error")
	}
	res, err := tx.Exec("DELETE FROM `member` WHERE `user_id`=? AND `group_id`=?", member_id, group_id)
	if err != nil {
		return Error(0, "error")
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	if err := tx.Commit(); err != nil {
		return Error(0, "error")
	}
	response := int(_rows)
	go Signal(group_id, 0, 0, "-groups."+IntegerToString(group_id)+".$member."+IntegerToString(member_id))
	go Signal(0, 0, member_id, "?mygroups /!api/group/list {} idfy")
	go Signal(0, 0, member_id, "?groups."+IntegerToString(group_id)+".>permission /!api/permission/power {\"group_id\":"+IntegerToString(group_id)+"} setify")
	go Bot("group/kick", group_id, 0, 0, member_id, 0, "")
	go UpdateGroupReadOnlyMemberCount(group_id)

	return Success(response, "user kicked")
}

// # Member/Route_Member_List
func Route_Member_List(r *http.Request, param map[string]interface{}) Response {
	group_id := Func_Group_ID(param)

	if group_id < 1 {
		return Error(nil, "group not found")
	}

	if !Can_View_Community(group_id, Func_User_ID(r)) {
		return Error(nil, "permission denied")
	}

	return Success(List_Member(group_id), "members")

}

// # Member/Route_Member_Role_Set
func Route_Member_Role_Set(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(0, "user not found")
	}

	group_id := Func_Group_ID(param)
	if group_id < 1 {
		return Error(0, "group not found")
	}

	member_id := Int(param, "user_id")
	if member_id < 1 {
		return Error(0, "member not found")
	}

	member := Model_Member_From_GroupID_Read(group_id, member_id)
	if member == nil {
		return Error(0, "member not found")
	}

	power := Func_Permission_Power(group_id, user_id)
	if power.Member == 0 {
		return Error(0, "permission error")
	}

	// Eski ozel rol atama yolu: kullanici kendisine rol atayamaz ve yalnizca
	// ozel rol yonetimi yetkisi (power_role) olanlar veya topluluk
	// sahibi/yöneticileri bu ucu kullanabilir.
	if member_id == user_id {
		return Error(0, "permission error")
	}
	if power.Role == 0 && !Is_Community_Admin(group_id, user_id) {
		return Error(0, "permission error")
	}

	role_ids := String(param, "role_ids")
	role_ids = JoinInt(SplitInt(role_ids))

	Set_Member(member.ID, member.GroupID, member_id, role_ids, member.CrewIDS)

	_, removeIDS := DiffIDS(member.RoleIDS, role_ids)

	model_member := ToJson(Model_Member(member.GroupID, member_id))
	signal := ">groups." + IntegerToString(member.GroupID) + ".$member." + IntegerToString(member_id) + " " + model_member + "\n"

	for _, a := range removeIDS {
		signal += "-groups." + IntegerToString(member.GroupID) + ".$role." + IntegerToString(a) + ".$member." + IntegerToString(member_id) + "\n"
	}

	defer Signal(0, 0, member_id, "?groups."+IntegerToString(group_id)+".>permission /!api/permission/power {\"group_id\":"+IntegerToString(group_id)+"} setify")
	defer Signal(member.GroupID, 0, 0, signal)
	return Success(1, "roles setted")
}

func DiffIDS(oldIDs, newIDs string) (added, removed []int) {
	// helper: parse "1,2,5" into map[int]bool
	toMap := func(s string) map[int]bool {
		m := make(map[int]bool)
		if s == "" {
			return m
		}
		for _, part := range strings.Split(s, ",") {
			part = strings.TrimSpace(part)
			if part == "" {
				continue
			}
			if id, err := strconv.Atoi(part); err == nil {
				m[id] = true
			}
		}
		return m
	}

	oldMap := toMap(oldIDs)
	newMap := toMap(newIDs)

	// find added
	for id := range newMap {
		if !oldMap[id] {
			added = append(added, id)
		}
	}
	// find removed
	for id := range oldMap {
		if !newMap[id] {
			removed = append(removed, id)
		}
	}

	return
}

// # Member/Route_Member_Waiter_Accept
func Route_Member_Waiter_Accept(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(0, "user not found")
	}

	group_id := Func_Group_ID(param)
	if group_id < 1 {
		return Error(0, "group not found")
	}

	member_id := Int(param, "user_id")
	if member_id < 1 {
		return Error(0, "member not found")
	}

	power := Func_Permission_Power(group_id, user_id)
	if power.Member == 0 {
		return Error(0, "permission error")
	}

	model_group_joinlistuser := Model_Group_JoinListUser(group_id, member_id)
	if model_group_joinlistuser == nil {
		return Error(nil, "user has not sent a request to join the group")
	}

	Delete("DELETE FROM `group_joinlist` WHERE `user_id`=? AND `group_id`=?", member_id, group_id)

	id := Add_Member(group_id, member_id, "", "")
	member := ToJson(Model_Member(group_id, member_id))
	go Signal(group_id, 0, 0, ">groups."+IntegerToString(group_id)+".$member."+IntegerToString(member_id)+" "+member+"\n")
	go Signal(group_id, 0, 0, "-groups."+IntegerToString(group_id)+".$joinlist."+IntegerToString(member_id))
	go Signal(0, 0, member_id, "?mygroups /!api/group/list {} idfy")
	go Signal(0, 0, member_id, "?groups."+IntegerToString(group_id)+".>permission /!api/permission/power {\"group_id\":"+IntegerToString(group_id)+"} setify")

	go Bot("group/join", group_id, 0, 0, member_id, 0, "")
	go UpdateGroupReadOnlyMemberCount(group_id)

	nid := Add_Notification(member_id, "accept_group", user_id, group_id, 0, 0, "")
	Push_Notification(nid)
	return Success(id)
}

// # Member/Route_Member_Waiter_Reject
func Route_Member_Waiter_Reject(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(0, "user not found")
	}

	group_id := Func_Group_ID(param)
	if group_id < 1 {
		return Error(0, "group not found")
	}

	member_id := Int(param, "user_id")
	if member_id < 1 {
		return Error(0, "member not found")
	}

	power := Func_Permission_Power(group_id, user_id)
	if power.Member == 0 {
		return Error(0, "permission error")
	}

	model_group_joinlistuser := Model_Group_JoinListUser(group_id, member_id)
	if model_group_joinlistuser == nil {
		return Error(nil, "user has not sent a request to join the group")
	}

	response := Delete("DELETE FROM `group_joinlist` WHERE `user_id`=? AND `group_id`=?", member_id, group_id)

	defer Signal(group_id, 0, 0, "-groups."+IntegerToString(group_id)+".$joinlist."+IntegerToString(member_id))

	return Success(response, "member rejected")
}

// # Message/Add_Message
type Struct_Get_Message struct {
	ID           int    `db:"id" json:"id"`
	SourceUserID int    `db:"source_user_id" json:"source_user_id"`
	TargetUserID int    `db:"target_user_id" json:"target_user_id"`
	Code         string `db:"code" json:"code"`
	Text         string `db:"text" json:"text"`
	Info         string `db:"info" json:"info"`
}

func Add_Message(SourceUserID int, TargetUserID int, Code string, Text string, Info string, ReplyTo int) int {
	res, err := db.Exec("INSERT INTO `message` (`source_user_id`,`target_user_id`,`code`,`text`,`info`,`reply_to`) VALUES (?,?,?,?,?,?)",
		SourceUserID, TargetUserID, Code, Text, Info, ReplyTo)

	if err != nil {
		log.Println("(Add_Message) #SQL:  ", err)
		return 0
	}
	_id, err := res.LastInsertId()
	if err != nil {
		_id = 0
	}
	return int(_id)
}

func Set_Message(id int, SourceUserID int, TargetUserID int, Code string, Text string, Info string) int {
	res, err := db.Exec("UPDATE `message` SET `source_user_id` = ?,`target_user_id` = ?,`code` = ?,`text` = ?,`info` = ? WHERE `id`=?",
		SourceUserID, TargetUserID, Code, Text, Info, id)

	if err != nil {
		log.Println("(Add_Message) #SQL:  ", err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	return int(_rows)
}

func Delete_Message(id int) int {
	res, err := db.Exec("DELETE FROM `message` WHERE `id`=?", id)
	if err != nil {
		log.Println("(Add_Message) #SQL:  ", err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	return int(_rows)
}

func Get_Message(id int) *Struct_Get_Message {
	var s Struct_Get_Message
	query := "SELECT source_user_id,target_user_id,code,text,info FROM `message` WHERE `id`=? LIMIT 1"
	err := db.QueryRow(query, id).Scan(
		&s.SourceUserID,
		&s.TargetUserID,
		&s.Code,
		&s.Text,
		&s.Info,
	)
	if err != nil {
		log.Println("(Add_Message) #SQL:  ", err)
		return nil
	}
	s.ID = id
	return &s
}

// # Message/Fix_Message
func Fix_Message() int {
	Update("UPDATE message SET code = CONCAT( 'u', LEAST(source_user_id, target_user_id),'-',GREATEST(source_user_id, target_user_id) ) WHERE target_user_id != 0 AND source_user_id != 0")
	return 1

}

// # Message/List_Messages
type Struct_List_Messages struct {
	MessageCode      string `db:"message_code" json:"message_code"`
	MessageID        int    `db:"message_id" json:"message_id"`
	UserID           int    `db:"user_id" json:"user_id"`
	UserNick         string `db:"user_nick" json:"user_nick"`
	UserName         string `db:"user_name" json:"user_name"`
	UserImage        string `db:"user_image" json:"user_image"`
	MessageText      string `db:"message_text" json:"message_text"`
	MessageInfo      string `db:"message_info" json:"message_info"`
	MessageCreatedAt string `db:"message_created_at" json:"message_created_at"`
	MessageSeen      int    `db:"message_seen" json:"message_seen"`
	MessageUnread    int    `db:"message_unread" json:"message_unread"`
	MessageIsMine    int    `db:"message_is_mine" json:"message_is_mine"`
}

func List_Messages(user_id int, remote_id int) []Struct_List_Messages {
	var l []Struct_List_Messages
	query := "WITH conv AS ( " +
		"    SELECT DISTINCT " +
		"        CASE " +
		"            WHEN source_user_id = ? THEN target_user_id " +
		"            ELSE source_user_id " +
		"        END AS user_id " +
		"    FROM message " +
		"    WHERE  " +
		"        (source_user_id = ? OR target_user_id = ?) " +
		"        AND source_user_id != 0 " +
		"        AND target_user_id != 0 " +
		"), " +
		"last_msg AS ( " +
		"    SELECT " +
		"        LEAST(source_user_id, target_user_id) AS a, " +
		"        GREATEST(source_user_id, target_user_id) AS b, " +
		"        MAX(id) AS last_id " +
		"    FROM message " +
		"    WHERE  " +
		"        source_user_id != 0 AND target_user_id != 0 " +
		"    GROUP BY  " +
		"        LEAST(source_user_id, target_user_id), " +
		"        GREATEST(source_user_id, target_user_id) " +
		") " +
		"SELECT " +
		"    CONCAT(\"u\", c.user_id) as message_code, " +
		"    m.id AS message_id, " +
		"    c.user_id, " +
		"    u.nick AS user_nick, " +
		"    u.name AS user_name, " +
		"    u.image AS user_image, " +
		"    m.text AS message_text, " +
		"    m.info AS message_info, " +
		"    m.created_at AS message_created_at, " +
		"    m.seen AS message_seen, " +
		"    ( " +
		"        SELECT COUNT(*) " +
		"        FROM message " +
		"        WHERE  " +
		"            source_user_id = c.user_id " +
		"            AND target_user_id = ? " +
		"            AND seen = 0 " +
		"    ) AS message_unread, " +
		" " +
		"    CASE " +
		"        WHEN m.source_user_id = ? THEN 1 " +
		"        ELSE 0 " +
		"    END AS message_is_mine " +
		" " +
		"FROM conv c " +
		"JOIN last_msg lm  " +
		"    ON ( " +
		"        lm.a = LEAST(?, c.user_id)  " +
		"        AND lm.b = GREATEST(?, c.user_id) " +
		"    ) " +
		"JOIN message m ON m.id = lm.last_id " +
		"LEFT JOIN user u ON u.id = c.user_id " +
		"WHERE  " +
		"(?=0 OR ( ?!=0 AND ?=c.user_id) ) " +
		"ORDER BY m.created_at DESC"
	rows, err := db.Query(query, user_id, user_id, user_id, user_id, user_id, user_id, user_id, remote_id, remote_id, remote_id)
	defer rows.Close()
	if err != nil {
		log.Println("(List_Messages) #SQL:  ", err)
		return l
	}
	for rows.Next() {
		var s Struct_List_Messages
		err := rows.Scan(
			&s.MessageCode,
			&s.MessageID,
			&s.UserID,
			&s.UserNick,
			&s.UserName,
			&s.UserImage,
			&s.MessageText,
			&s.MessageInfo,
			&s.MessageCreatedAt,
			&s.MessageSeen,
			&s.MessageUnread,
			&s.MessageIsMine,
		)
		if err == nil {
			l = append(l, s)
		}
	}
	return l
}

// # Message/List_User_Message
type Struct_List_User_Message struct {
	ID           int    `db:"id" json:"id"`
	Text         string `db:"text" json:"text"`
	Info         string `db:"info" json:"info"`
	Seen         int    `db:"seen" json:"seen"`
	SourceUserID int    `db:"source_user_id" json:"source_user_id"`
	ReplyTo      int    `db:"reply_to" json:"reply_to"`
	CreatedTime  int    `db:"created_time" json:"created_time"`
}

func List_User_Message(code string) []Struct_List_User_Message {
	var l []Struct_List_User_Message
	query := "SELECT `id`,`text`, `info`,`seen`,`source_user_id`, `reply_to`, UNIX_TIMESTAMP(created_at) as 'created_time' " +
		"FROM `message`  " +
		"WHERE code=?  " +
		"ORDER BY `id` DESC " +
		"LIMIT 200"
	rows, err := db.Query(query, code)
	defer rows.Close()
	if err != nil {
		log.Println("(List_User_Message) #SQL:  ", err)
		return l
	}
	for rows.Next() {
		var s Struct_List_User_Message
		err := rows.Scan(
			&s.ID,
			&s.Text,
			&s.Info,
			&s.Seen,
			&s.SourceUserID,
			&s.ReplyTo,
			&s.CreatedTime,
		)
		if err == nil {
			l = append(l, s)
		}
	}
	return l
}

// # Message/Model_User_Message
type Struct_Model_User_Message struct {
	ID           int    `db:"id" json:"id"`
	Text         string `db:"text" json:"text"`
	Info         string `db:"info" json:"info"`
	Seen         int    `db:"seen" json:"seen"`
	SourceUserID int    `db:"source_user_id" json:"source_user_id"`
	ReplyTo      int    `db:"reply_to" json:"reply_to"`
	CreatedTime  int    `db:"created_time" json:"created_time"`
}

func Model_User_Message(id int) *Struct_Model_User_Message {
	var s Struct_Model_User_Message
	query := "SELECT `id`,`text`, `info`,`seen`,`source_user_id`, `reply_to`, UNIX_TIMESTAMP(created_at) as 'created_time' " +
		"FROM `message`  " +
		"WHERE id=? LIMIT 1"
	err := db.QueryRow(query, id).Scan(
		&s.ID,
		&s.Text,
		&s.Info,
		&s.Seen,
		&s.SourceUserID,
		&s.ReplyTo,
		&s.CreatedTime,
	)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("(Model_User_Message) #SQL:  ", err)
		}
		return nil
	}
	return &s
}

// # Message/Route_Message_Get
func Route_Message_Get(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not found")
	}
	remote_id := Int(param, "user_id")
	if remote_id < 1 {
		return Error(nil, "user not found")
	}
	code := Func_Message_Code(user_id, remote_id)
	messages := List_User_Message(code)
	users := List_Users(JoinInt([]int{user_id, remote_id}))
	response := map[string]interface{}{"messages": messages, "users": users}

	Update("UPDATE `message` SET `seen`=1 WHERE `target_user_id`=? AND `source_user_id`=?", user_id, remote_id)

	first_user2remote := First(List_Messages(user_id, remote_id))
	first_remote2user := First(List_Messages(remote_id, user_id))
	if first_user2remote != nil {
		defer Signal(0, 0, user_id, "=$messages.u"+ToString(remote_id)+" "+ToJson(first_user2remote))
	}
	if first_remote2user != nil {
		defer Signal(0, 0, remote_id, "=$messages.u"+ToString(user_id)+" "+ToJson(first_remote2user))
	}

	return Success(response)
}

// # Message/Route_Message_Get_User
func Route_Message_Get_User(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not found")
	}
	remote_id := Int(param, "user_id")
	if remote_id < 1 {
		return Error(nil, "user not found")
	}
	code := Func_Message_Code(user_id, remote_id)
	return Success(List_User_Message(code))
}

func Func_Message_Code(user1 int, user2 int) string {
	if user1 < user2 {
		return "u" + ToString(user1) + "-" + ToString(user2)
	} else {
		return "u" + ToString(user2) + "-" + ToString(user1)
	}
}

// # Message/Route_Message_List_User
func Route_Message_List_User(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	return Success(List_Messages(user_id, 0))
}

// # Message/Route_Message_Read
func Route_Message_Read(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}
	remote_id := Int(param, "user_id")
	if remote_id < 0 {
		return Error(nil, "user not found")
	}
	count := Update("UPDATE `message` SET seen=1 WHERE `source_user_id`=? AND `target_user_id`=? AND seen!=1", user_id, remote_id)
	return Success(count)
}

// # Message/Route_Message_Send
func Route_Message_Send(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}

	if !Limiter("message/send/", user_id, 10, 10) {
		return Error(nil, "rate limit error")
	}

	message := String(param, "message")
	if message == "" {
		return Error(nil, "message can not be empty")
	}

	remote_id := Int(param, "user_id")
	if remote_id > 0 {

		// Kullanıcı Var Mı?
		target_user := Model_Private_User(remote_id)
		if target_user == nil {
			return Error(nil, "user not found")
		}

		if !Is_Moderator(user_id) { // @mod
			// Kullanıcı Seni Engelledi Mi?
			is_blocked := SelectInt("SELECT `id` FROM `block` WHERE `target_id`=? AND `user_id`=?", user_id, remote_id)
			if is_blocked > 0 {
				return Error(nil, "user blocked you")
			}

			is_bot := strings.HasPrefix(target_user.Nick, "bot") || strings.HasSuffix(target_user.Nick, "bot")
			accept_message := target_user.EveryoneMessage
			is_friend := Func_Is_Friend(user_id, remote_id)
			///! BURASI GEÇİCİ OLARAK ATLANIYOR
			is_friend = 1
			first_message_from_remote := SelectInt("SELECT `id` FROM `message` WHERE `target_user_id`=? AND `source_user_id`=? LIMIT 1", user_id, remote_id)
			if is_bot == false && accept_message == 0 && is_friend == 0 && first_message_from_remote == 0 {
				return Error(nil, "user accept message only friends")
			}
		}

		//+ Burada Mesaj Gönderiyoruz
		code := Func_Message_Code(remote_id, user_id)
		// Yardimci guvenlik sinyali: mesaj basina yalnizca bir kez, hata toleransli calisir.
		safety_info := ""
		raw_message, _ := param["message"].(string)
		if result, err := SafetyAnalyze(raw_message); err == nil {
			safety_info = FormatSafetyInfo(result)
		} else {
			log.Println("(Route_Message_Send) safety engine atlandi:", err)
		}
		reply_to := Int(param, "reply_to")
		if reply_to > 0 {
			rid := SelectInt("SELECT `id` FROM `message` WHERE `id`=? AND `code`=? LIMIT 1", reply_to, code)
			if rid == 0 {
				reply_to = 0
			}
		}
		id := Add_Message(user_id, remote_id, code, message, safety_info, reply_to)

		if strings.HasPrefix(target_user.Nick, "bot") || strings.HasSuffix(target_user.Nick, "bot") {
			go Bot("message/send", 0, remote_id, 0, user_id, 0, message)
		}

		//! Signal Gönderme
		message_json := ToJson(Model_User_Message(id))
		go Signal(0, 0, remote_id, "+messages.u"+ToString(user_id)+".messages "+message_json)
		go Signal(0, 0, user_id, "+messages.u"+ToString(remote_id)+".messages "+message_json)

		go Signal(0, 0, user_id, "=$messages.u"+ToString(remote_id)+" "+ToJson(List_Messages(user_id, remote_id)[0]))
		go Signal(0, 0, remote_id, "=$messages.u"+ToString(user_id)+" "+ToJson(List_Messages(remote_id, user_id)[0]))

		go func() {
			enable_notification_message := SelectInt("SELECT `enable_notification_message` FROM `user` WHERE id=? LIMIT 1", remote_id)
			if enable_notification_message == 1 {
				var push Struct_PushNotification
				push.Body = message
				me_user := Model_Private_User(user_id)
				push.Title = me_user.Name + ":"
				push.Icon = me_user.Image
				//! BURADAYA LINK GELECEK
				Send_Notification_ToUser(remote_id, &push)
			}
		}()

		Fix_Message()
		return Success(id)
	}

	return Error(nil)
}

func substring(str string, start int, end int) string {
	if end > len(str) {
		end = len(str)
	}
	return str[start:end]
}

// # Notification/Add_Notification
type Struct_Get_Notification struct {
	ID              int    `db:"id" json:"id"`
	UserID          int    `db:"user_id" json:"user_id"`
	Type            string `db:"type" json:"type"`
	SourceUserID    int    `db:"source_user_id" json:"source_user_id"`
	SourceGroupID   int    `db:"source_group_id" json:"source_group_id"`
	SourceChannelID int    `db:"source_channel_id" json:"source_channel_id"`
	SourcePostID    int    `db:"source_post_id" json:"source_post_id"`
	Text            string `db:"text" json:"text"`
}

func Add_Notification(UserID int, Type string, SourceUserID int, SourceGroupID int, SourceChannelID int, SourcePostID int, Text string) int {
	res, err := db.Exec("INSERT INTO `notification` (`user_id`,`type`,`source_user_id`,`source_group_id`,`source_channel_id`,`source_post_id`,`text`) VALUES (?,?,?,?,?,?,?)",
		UserID, Type, SourceUserID, SourceGroupID, SourceChannelID, SourcePostID, Text)

	if err != nil {
		log.Println("(Add_Notification) #SQL:  ", err)
		return 0
	}
	_id, err := res.LastInsertId()
	if err != nil {
		_id = 0
	}
	return int(_id)
}

func Set_Notification(id int, UserID int, Type string, SourceUserID int, SourceGroupID int, SourceChannelID int, SourcePostID int, Text string) int {
	res, err := db.Exec("UPDATE `notification` SET `user_id` = ?,`type` = ?,`source_user_id` = ?,`source_group_id` = ?,`source_channel_id` = ?,`source_post_id` = ?,`text` = ? WHERE `id`=?",
		UserID, Type, SourceUserID, SourceGroupID, SourceChannelID, SourcePostID, Text, id)

	if err != nil {
		log.Println("(Add_Notification) #SQL:  ", err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	return int(_rows)
}

func Delete_Notification(id int) int {
	res, err := db.Exec("DELETE FROM `notification` WHERE `id`=?", id)
	if err != nil {
		log.Println("(Add_Notification) #SQL:  ", err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	return int(_rows)
}

func Get_Notification(id int) *Struct_Get_Notification {
	var s Struct_Get_Notification
	query := "SELECT `user_id`,`type`,`source_user_id`,`source_group_id`,`source_channel_id`,`source_post_id`,`text` FROM `notification` WHERE `id`=? LIMIT 1"
	err := db.QueryRow(query, id).Scan(
		&s.UserID,
		&s.Type,
		&s.SourceUserID,
		&s.SourceGroupID,
		&s.SourceChannelID,
		&s.SourcePostID,
		&s.Text,
	)
	if err != nil {
		log.Println("(Add_Notification) #SQL:  ", err)
		return nil
	}
	s.ID = id
	return &s
}

// # Notification/Add_Session
type Struct_Get_Session struct {
	ID              int    `db:"id" json:"id"`
	UserID          int    `db:"user_id" json:"user_id"`
	Token           string `db:"token" json:"token"`
	Ip              string `db:"ip" json:"ip"`
	Info            string `db:"info" json:"info"`
	CreatedAt       int    `db:"created_at" json:"created_at"`
	Expire          int    `db:"expire" json:"expire"`
	Name            string `db:"name" json:"name"`
	PushEndpoint    string `db:"push_endpoint" json:"push_endpoint"`
	VapidPublicKey  string `db:"vapid_public_key" json:"vapid_public_key"`
	VapidPrivateKey string `db:"vapid_private_key" json:"vapid_private_key"`
}

func Add_Session(UserID int, Token string, Ip string, Info string, CreatedAt int, Expire int, Name string, PushEndpoint string, VapidPublicKey string, VapidPrivateKey string) int {
	res, err := db.Exec("INSERT INTO `session` (`user_id`,`token`,`ip`,`info`,`created_at`,`expire`,`name`,`push_endpoint`,`vapid_public_key`,`vapid_private_key`) VALUES (?,?,?,?,?,?,?,?,?,?)",
		UserID, Token, Ip, Info, CreatedAt, Expire, Name, PushEndpoint, VapidPublicKey, VapidPrivateKey)

	if err != nil {
		log.Println("(Add_Session) #SQL:  ", err)
		return 0
	}
	_id, err := res.LastInsertId()
	if err != nil {
		_id = 0
	}
	return int(_id)
}

func Set_Session(id int, UserID int, Token string, Ip string, Info string, CreatedAt int, Expire int, Name string, PushEndpoint string, VapidPublicKey string, VapidPrivateKey string) int {
	res, err := db.Exec("UPDATE `session` SET `user_id` = ?,`token` = ?,`ip` = ?,`info` = ?,`created_at` = ?,`expire` = ?,`name` = ?,`push_endpoint` = ?,`vapid_public_key` = ?,`vapid_private_key` = ? WHERE `id`=?",
		UserID, Token, Ip, Info, CreatedAt, Expire, Name, PushEndpoint, VapidPublicKey, VapidPrivateKey, id)

	if err != nil {
		log.Println("(Add_Session) #SQL:  ", err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	return int(_rows)
}

func Delete_Session(id int) int {
	res, err := db.Exec("DELETE FROM `session` WHERE `id`=?", id)
	if err != nil {
		log.Println("(Add_Session) #SQL:  ", err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	return int(_rows)
}

func Get_Session(id int) *Struct_Get_Session {
	var s Struct_Get_Session
	query := "SELECT id,user_id,token,ip,info,created_at,expire,name,push_endpoint,vapid_public_key,vapid_private_key " +
		"FROM `session` WHERE `id`=? LIMIT 1"
	err := db.QueryRow(query, id).Scan(
		&s.ID,
		&s.UserID,
		&s.Token,
		&s.Ip,
		&s.Info,
		&s.CreatedAt,
		&s.Expire,
		&s.Name,
		&s.PushEndpoint,
		&s.VapidPublicKey,
		&s.VapidPrivateKey,
	)
	if err != nil {
		log.Println("(Add_Session) #SQL:  ", err)
		return nil
	}
	s.ID = id
	return &s
}

// # Notification/Fix_Notification
func Fix_Notification(notification *Struct_List_Notification) {
	if notification.Type == "mention" {
		mention_user := Model_Public_User_From_ID(notification.SourceUserID)
		var parameters []string
		if mention_user != nil {
			parameters = append(parameters, mention_user.Name)
		}

		group := Model_Group_From_ID(notification.SourceGroupID)
		if group != nil {
			notification.Image = group.Image
		}

		channel := Get_Channel(notification.SourceChannelID)
		if channel != nil {
			notification.Link = "/" + group.Nick + "/" + channel.Nick
			parameters = append(parameters, channel.Nick)
		}
		notification.Parameters = ToJson(parameters)
	}

	if notification.Type == "turbo_gift" {
		gift_user := Model_Public_User_From_ID(notification.SourceUserID)
		if gift_user != nil {
			var parameters []string
			parameters = append(parameters, gift_user.Name)
			notification.Image = gift_user.Image
			notification.Link = "/@" + gift_user.Nick
			notification.Parameters = ToJson(parameters)
		}
	}

	if notification.Type == "friend_join" {
		friend_user := Model_Public_User_From_ID(notification.SourceUserID)
		if friend_user != nil {
			var parameters []string
			parameters = append(parameters, friend_user.Name)
			notification.Image = friend_user.Image
			notification.Link = "/@" + friend_user.Nick
			notification.Parameters = ToJson(parameters)
		}
	}

	if notification.Type == "turbo_transfer" {
		sender_user := Model_Public_User_From_ID(notification.SourceUserID)
		if sender_user != nil {
			var parameters []string
			parameters = append(parameters, sender_user.Name)
			parameters = append(parameters, strconv.FormatFloat(float64(notification.SourcePostID)/float64(1000), 'f', -1, 64))
			notification.Image = sender_user.Image
			notification.Link = "/@" + sender_user.Nick
			notification.Parameters = ToJson(parameters)
		}
	}

	if notification.Type == "member_joined" {
		member_user := Model_Public_User_From_ID(notification.SourceUserID)
		group_name := SelectString("SELECT `name` FROM `group` WHERE `id`=? LIMIT 1", notification.SourceGroupID)
		if member_user != nil {
			var parameters []string
			parameters = append(parameters, member_user.Name)
			parameters = append(parameters, group_name)
			notification.Image = member_user.Image
			notification.Link = "/@" + member_user.Nick
			notification.Parameters = ToJson(parameters)
		}
	}

	if notification.Type == "member_accept" {
		group := Model_Group_From_ID(notification.SourceGroupID)
		if group != nil {
			var parameters []string
			parameters = append(parameters, group.Name)
			notification.Image = group.Image
			notification.Link = "/@" + group.Nick
			notification.Parameters = ToJson(parameters)
		}
	}

}

// # Notification/List_Notification
type Struct_List_Notification struct {
	ID              int    `db:"id" json:"id"`
	Image           string `db:"image" json:"image"`
	Parameters      string `db:"parameters" json:"parameters"`
	UserID          int    `db:"user_id" json:"user_id"`
	Text            string `db:"text" json:"text"`
	Link            string `db:"link" json:"link"`
	CreatedAt       int    `db:"created_at" json:"created_at"`
	Readed          int    `db:"readed" json:"readed"`
	Type            string `db:"type" json:"type"`
	SourceUserID    int    `db:"source_user_id" json:"source_user_id"`
	SourceGroupID   int    `db:"source_group_id" json:"source_group_id"`
	SourceChannelID int    `db:"source_channel_id" json:"source_channel_id"`
	SourcePostID    int    `db:"source_post_id" json:"source_post_id"`
}

func List_Notification(id int, user_id int, post_id int) []Struct_List_Notification {
	var l []Struct_List_Notification
	query := "SELECT  " +
		"id,'' as image,'[]' as parameters, user_id, text, '' as link, UNIX_TIMESTAMP(created_at) as 'created_at', readed,  " +
		"type, source_user_id,source_group_id,source_channel_id,source_post_id " +
		"FROM `notification`  " +
		"WHERE  " +
		"`type`!=\"\" AND " +
		"(?=0 OR ?=`id`) AND " +
		"(?=0 OR ?=`user_id`) AND " +
		"(?=0 OR ?=`source_post_id`) " +
		"ORDER BY `id` DESC LIMIT 100"
	rows, err := db.Query(query, id, id, user_id, user_id, post_id, post_id)
	defer rows.Close()
	if err != nil {
		log.Println("(List_Notification) #SQL:  ", err)
		return l
	}
	for rows.Next() {
		var s Struct_List_Notification
		err := rows.Scan(
			&s.ID,
			&s.Image,
			&s.Parameters,
			&s.UserID,
			&s.Text,
			&s.Link,
			&s.CreatedAt,
			&s.Readed,
			&s.Type,
			&s.SourceUserID,
			&s.SourceGroupID,
			&s.SourceChannelID,
			&s.SourcePostID,
		)
		if err == nil {
			l = append(l, s)
		}
	}
	return l
}

// # Notification/Route_Notification_Get_Push_Key
func Route_Notification_Get_Push_Key(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}

	token := Func_Client_Key(r)

	vapid_public_key := SelectString("SELECT `vapid_public_key` FROM `session` WHERE `token` =? LIMIT 1", token)
	if vapid_public_key == "" {
		public_key, private_key := VAPIDKey()
		Update("UPDATE `session` SET vapid_public_key=? , vapid_private_key=? WHERE `token`=?", public_key, private_key, token)
		return Success(public_key)
	} else {
		return Success(vapid_public_key)
	}
}

// # Notification/Route_Notification_List
func Route_Notification_List(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}
	list := List_Notification(0, user_id, 0)
	for i, _ := range list {
		Fix_Notification(&list[i])
	}
	return Success(list)
}

// # Notification/Route_Notification_Read
func Route_Notification_Read(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	id := Int(param, "id")
	Update("UPDATE `notification` SET readed=1 WHERE id=? AND user_id=?", id, user_id)
	defer Signal(0, 0, user_id, "=$notification."+ToString(id)+".readed 1")
	return Success(id, "success")
}

// # Notification/Route_Notification_Read_All
func Route_Notification_Read_All(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}

	Update("UPDATE `notification` SET readed=1 WHERE user_id=?", user_id)
	defer Signal(0, 0, user_id, "=all_notification_readed 1")
	return Success(1)
}

// # Notification/Route_Notification_Set_Push_Endpoint
func Route_Notification_Set_Push_Endpoint(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}

	token := Func_Client_Key(r)
	endpoint := String(param, "endpoint")

	Update("UPDATE `session` SET push_endpoint=? WHERE `token`=?", endpoint, token)

	session_id := SelectInt("SELECT `id` FROM `session` WHERE `token`=?", token)
	var push Struct_PushNotification
	push.Title = "Bildirimler Açıldı"
	push.Body = "Artık anlık olarak arkadaşlarından bildirim alabilirsin =)"
	Send_Notification_ToSession(session_id, &push)
	return Success(1)
}

// # Notification/Send_Notification
func Push_Notification(notification_id int) {
	notifications := List_Notification(notification_id, 0, 0)
	if len(notifications) == 0 {
		return
	}
	var notification Struct_List_Notification = notifications[0]
	Fix_Notification(&notification)
	Signal(0, 0, notification.UserID, "=$notification."+ToString(notification_id)+" "+ToJson(notification))
	var push Struct_PushNotification
	push.Title = notification.Text
	push.Body = notification.Text
	push.Icon = notification.Image
	push.Url = notification.Link

	user := Model_Private_User(notification.UserID)
	var send_notify bool = false
	if notification.Type == "mention" && user.EnableNotificationMention == 1 {
		send_notify = true
		push.Title = Lang("$0 mentioned you in $1", user.Lang, ParseParameters(notification.Parameters))
	}
	if notification.Type == "turbo_gift" && user.EnableNotificationTurbo == 1 {
		send_notify = true
	}
	if notification.Type == "turbo_transfer" && user.EnableNotificationTurbo == 1 {
		send_notify = true
	}
	if notification.Type == "friend_join" && user.EnableNotificationFriendship == 1 {
		send_notify = true
	}
	if notification.Type == "member_joined" {
		send_notify = true
		push.Title = Lang("new user in $1", user.Lang, ParseParameters(notification.Parameters))
		push.Body = ParseParameters(notification.Parameters)[0]
	}
	if notification.Type == "member_accept" {
		push.Title = ParseParameters(notification.Parameters)[0]
		push.Body = "Artık bu gruba üyesin"
	}

	if send_notify == true {
		Send_Notification_ToUser(notification.UserID, &push)
	}
}

func CreateFCMSubscription(token string) *webpush.Subscription {
	keys := strings.Split(token, ";;")
	return &webpush.Subscription{
		Endpoint: keys[0],
		Keys: webpush.Keys{
			P256dh: keys[1], // FCM için yok
			Auth:   keys[2], // FCM için yok
		},
	}
}

type Struct_PushNotification struct {
	Title string `json:"title"`
	Body  string `json:"body"`
	Icon  string `json:"icon"`
	Url   string `json:"url"`
}

func Send_Notification_ToUser(user_id int, message *Struct_PushNotification) {
	for _, i := range SelectInts("SELECT `id` FROM `session` WHERE `user_id`=? AND push_endpoint!='' ", user_id) {
		Send_Notification_ToSession(i, message)
	}
}

func Send_Notification_ToSession(session_id int, message *Struct_PushNotification) {
	session := Get_Session(session_id)

	jsonPayload, _ := json.Marshal(message)
	subscription := CreateFCMSubscription(session.PushEndpoint)

	resp, err := webpush.SendNotification(
		jsonPayload,
		subscription,
		&webpush.Options{
			Subscriber:      "mailto:[email protected]",
			VAPIDPublicKey:  session.VapidPublicKey,
			VAPIDPrivateKey: session.VapidPrivateKey,
			TTL:             60,
		},
	)

	if err != nil {
		log.Println("Push error:", err)
	}
	defer resp.Body.Close()
}

// # Park/Route_Park_Del
func Route_Park_Del(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not found")
	}
	channel_id := Int(param, "channel_id")
	if channel_id < 1 {
		group_nick := String(param, "group_nick")
		channel_nick := String(param, "channel_nick")
		channel_id = SelectInt("SELECT `channel`.id FROM `channel` LEFT JOIN `group` ON `group`.id=`channel`.group_id WHERE `group`.nick=? AND `channel`.nick=?", group_nick, channel_nick)
	}

	key := String(param, "key", "*")
	access := Func_Permission_Channel(channel_id, user_id)
	if access&1 == 0 {
		return Error(nil, "permission denied")
	}

	//target_id := Int(param,"user_id")
	var response string
	if key == "*" {
		ids := SelectIntsDB(dbPark, "SELECT id FROM `park` WHERE `channel_id`=? AND `user_id`=?", channel_id, user_id)
		DeleteDB(dbPark, "DELETE FROM `park` WHERE `channel_id`=? AND `user_id`=?", channel_id, user_id)
		message := ""
		for _, id := range ids {
			message += "-$park." + ToString(channel_id) + "." + ToString(id) + "\n"
		}
		go Signal(0, channel_id, 0, message)

	} else {
		ids := SelectIntsDB(dbPark, "SELECT id FROM `park` WHERE `channel_id`=? AND `user_id`=? AND `key`=? ", channel_id, user_id, key)
		DeleteDB(dbPark, "DELETE FROM `park` WHERE `channel_id`=? AND `user_id`=? AND `key`=? ", channel_id, user_id, key)
		message := ""
		for _, id := range ids {
			message += "-$park." + ToString(channel_id) + "." + ToString(id) + "\n"
		}
		go Signal(0, channel_id, 0, message)
		//response = SelectCSVDB(dbPark,"SELECT `park`.*, `user`.name as user_name, `user`.nick as user_nick, `user`.image as user_image FROM park LEFT JOIN `db`.`user` ON park.user_id = `user`.id WHERE `channel_id`=? AND `key`=?",channel_id,key)
		//response = SelectCSVDB(dbPark,"SELECT * FROM `park` WHERE `channel_id`=? AND `key`=?",channel_id,key)
	}

	return Success(response)
}

// # Park/Route_Park_List
func Route_Park_List(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not found")
	}
	channel_id := Int(param, "channel_id")
	if channel_id < 1 {
		group_nick := String(param, "group_nick")
		channel_nick := String(param, "channel_nick")
		channel_id = SelectInt("SELECT `channel`.id FROM `channel` LEFT JOIN `group` ON `group`.id=`channel`.group_id WHERE `group`.nick=? AND `channel`.nick=?", group_nick, channel_nick)
	}

	key := String(param, "key", "*")
	access := Func_Permission_Channel(channel_id, user_id)
	if access&1 == 0 {
		return Error(nil, "permission denied")
	}

	//target_id := Int(param,"user_id")
	var response string
	if key == "*" {
		response = SelectCSVDB(dbPark, "SELECT `park`.*, `user`.name as user_name, `user`.nick as user_nick, `user`.image as user_image FROM park LEFT JOIN `db`.`user` ON park.user_id = `user`.id WHERE `park`.channel_id=? LIMIT 128", channel_id)
	} else {
		response = SelectCSVDB(dbPark, "SELECT `park`.*, `user`.name as user_name, `user`.nick as user_nick, `user`.image as user_image FROM park LEFT JOIN `db`.`user` ON park.user_id = `user`.id WHERE `channel_id`=? AND `key`=? LIMIT 128", channel_id, key)
	}

	return Success(response, "=$park."+ToString(channel_id))
}

// # Park/Route_Park_Set
func Route_Park_Set(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not found")
	}
	channel_id := Int(param, "channel_id")
	if channel_id < 1 {
		group_nick := String(param, "group_nick")
		channel_nick := String(param, "channel_nick")
		channel_id = SelectInt("SELECT `channel`.id FROM `channel` LEFT JOIN `group` ON `group`.id=`channel`.group_id WHERE `group`.nick=? AND `channel`.nick=?", group_nick, channel_nick)
	}

	key := String(param, "key")
	val := String(param, "val")

	access := Func_Permission_Channel(channel_id, user_id)
	if access&2 == 0 {
		return Error(nil, "permission denied")
	}

	parkID := SelectIntDB(dbPark, "SELECT `id` FROM `park` WHERE `channel_id`=? AND `user_id`=? AND `key`=?", channel_id, user_id, key)
	if parkID == 0 {
		// New Value
		id := InsertDB(dbPark, "INSERT INTO `park` (`channel_id`,`user_id`,`key`,`val`) VALUES (?,?,?,?)", channel_id, user_id, key, val)
		if id != 0 {
			//user := Model_Private_User(user_id)
			//data := "{\"user_id\":"+ ToJson(user_id) + ",\"user_name\":"+ ToJson(user.Name) + ",\"user_nick\":" + ToJson(user.Nick) + ",\"user_image\":"+ ToJson(user.Image) +",\"key\":"+ToJson(key)+",\"val\":"+ToJson(val)+"}"
			//go Signal(0,channel_id,0,"=$park."+ToString(channel_id)+"."+ToString(id) + " " + data )
			data := SelectCSVDB(dbPark, "SELECT `park`.*, `user`.name as user_name, `user`.nick as user_nick, `user`.image as user_image FROM park LEFT JOIN `db`.`user` ON park.user_id = `user`.id WHERE `park`.id=?", id)
			go Signal(0, channel_id, 0, "=$park."+ToString(channel_id)+"."+ToString(id)+" "+ToJson(data))
			return Success(id)
		} else {
			return Error(0)
		}
	} else {
		// Set Value
		changed := UpdateDB(dbPark, "UPDATE `park` SET `val`=? WHERE `channel_id`=? AND `user_id`=? AND `key`=?", val, channel_id, user_id, key)
		if changed != 0 {
			//user := Model_Private_User(user_id)
			//data := "{\"user_id\":"+ ToJson(user_id) + ",\"user_name\":"+ ToJson(user.Name) + ",\"user_nick\":" + ToJson(user.Nick) + ",\"user_image\":"+ ToJson(user.Image) +",\"key\":"+ToJson(key)+",\"val\":"+ToJson(val)+"}"
			//go Signal(0,channel_id,0,"=$park."+ToString(channel_id)+"."+ToString(parkID) + " " + data )
			data := SelectCSVDB(dbPark, "SELECT `park`.*, `user`.name as user_name, `user`.nick as user_nick, `user`.image as user_image FROM park LEFT JOIN `db`.`user` ON park.user_id = `user`.id WHERE `park`.id=?", parkID)
			go Signal(0, channel_id, 0, "=$park."+ToString(channel_id)+"."+ToString(parkID)+" "+ToJson(data))
			return Success(changed)
		}
		return Success(0)
	}

	return Error(0)

}

// # Pass/Route_Pass_Get
func Route_Pass_Get(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not found")
	}
	if !Limiter("route/pass/get", user_id, 10, 10) {
		return Error(nil, "rate limit error")
	}
	code := random_hex(64)
	Insert("INSERT INTO `pass` (user_id,pass_code) VALUES(?,?)", user_id, code)
	return Success(code)
}

// # Pass/Route_Pass_Use
func Route_Pass_Use(r *http.Request, param map[string]interface{}) Response {

	pass_code := String(param, "pass_code")
	if len(pass_code) < 64 {
		return Error(nil, "'pass_code' parameter not found")
	}

	Delete("DELETE FROM `pass` WHERE `created_at` < NOW() - INTERVAL 1 MINUTE")
	target_id := SelectInt("SELECT user_id FROM `pass` WHERE `pass_code`=?", pass_code)
	if target_id < 1 {
		return Error(0, "user not found")
	}

	user := Model_Public_User_From_ID(target_id)
	response := map[string]interface{}{
		"id":    user.ID,
		"nick":  user.Nick,
		"name":  user.Name,
		"image": user.Image,
	}

	return Success(response)
}

// # Permission/Func_Permission_Channel
func contains(arr []int, val int) bool {
	for _, v := range arr {
		if v == val {
			return true
		}
	}
	return false
}

func intersect(a, b []int) []int {
	m := make(map[int]bool)
	var result []int
	for _, v := range a {
		m[v] = true
	}
	for _, v := range b {
		if m[v] {
			result = append(result, v)
		}
	}
	return result
}

func Func_Permission_Channel(channel_id int, user_id int) int {

	if Is_Moderator(user_id) {
		return 7
	}

	var channel_GroupID int
	var channel_ReadRole, channel_WriteRole, channel_ControlRole, channel_ReadPlusUser, channel_ReadMinusUser, channel_WritePlusUser, channel_WriteMinusUser, channel_ControlPlusUser, channel_ControlMinusUser string
	var channel_Type int

	//@ Main Blocked
	var blocked int
	db.QueryRow("SELECT `blocked` FROM `user` WHERE `id` = ? LIMIT 1", user_id).Scan(&blocked)
	if blocked != 0 {
		return 0
	}

	//@ MemberBlocked

	var err error
	if joinReads {
		// Asama 4: kanal izinleri join tablolarindan CSV biciminde okunur.
		err = db.QueryRow("SELECT `group_id`,`type` FROM `channel` WHERE `id` = ? LIMIT 1", channel_id).Scan(
			&channel_GroupID,
			&channel_Type,
		)
		if err == nil {
			channel_ReadRole = Join_Channel_RoleIDS(channel_id, "read")
			channel_WriteRole = Join_Channel_RoleIDS(channel_id, "write")
			channel_ControlRole = Join_Channel_RoleIDS(channel_id, "control")
			channel_ReadPlusUser = Join_Channel_UserIDS(channel_id, "read", 1)
			channel_ReadMinusUser = Join_Channel_UserIDS(channel_id, "read", 0)
			channel_WritePlusUser = Join_Channel_UserIDS(channel_id, "write", 1)
			channel_WriteMinusUser = Join_Channel_UserIDS(channel_id, "write", 0)
			channel_ControlPlusUser = Join_Channel_UserIDS(channel_id, "control", 1)
			channel_ControlMinusUser = Join_Channel_UserIDS(channel_id, "control", 0)
		}
	} else {
		err = db.QueryRow("SELECT `group_id`,`read_role_ids`,`write_role_ids`,`control_role_ids`,`read_plus_user_ids`,`read_minus_user_ids`,`write_plus_user_ids`,`write_minus_user_ids`,`control_plus_user_ids`,`control_minus_user_ids`,`type` FROM `channel` WHERE `id` = ? LIMIT 1", channel_id).Scan(
			&channel_GroupID,
			&channel_ReadRole,
			&channel_WriteRole,
			&channel_ControlRole,
			&channel_ReadPlusUser,
			&channel_ReadMinusUser,
			&channel_WritePlusUser,
			&channel_WriteMinusUser,
			&channel_ControlPlusUser,
			&channel_ControlMinusUser,
			&channel_Type,
		)
	}
	if err != nil {
		return 0
	}

	group_id := channel_GroupID
	var group_owner_number int
	db.QueryRow("SELECT `owner_id` FROM `group` WHERE `id` = ?", group_id).Scan(&group_owner_number)

	userIsMember := false
	var rolesRow string
	var member_block int
	if joinReads {
		err = db.QueryRow("SELECT COALESCE(GROUP_CONCAT(`member_role`.`role_id` ORDER BY `member_role`.`role_id` SEPARATOR ','),''), `member`.`block` FROM `member` LEFT JOIN `member_role` ON `member_role`.`member_id`=`member`.`id` WHERE `member`.`group_id` = ? AND `member`.`user_id` = ? GROUP BY `member`.`id`, `member`.`block` LIMIT 1", group_id, user_id).Scan(&rolesRow, &member_block)
	} else {
		err = db.QueryRow("SELECT `member`.`role_ids`,`member`.block FROM `member` WHERE `member`.`group_id` = ? AND `member`.`user_id` = ? LIMIT 1", group_id, user_id).Scan(&rolesRow, &member_block)
	}

	if member_block != 0 {
		return 0
	}

	userRoles := ""
	if err == nil {
		userRoles = rolesRow
		userIsMember = true
	}

	userRolesArr := SplitInt(userRoles)
	readRoles := SplitInt(channel_ReadRole)
	writeRoles := SplitInt(channel_WriteRole)
	controlRoles := SplitInt(channel_ControlRole)
	readPlusUsers := SplitInt(channel_ReadPlusUser)
	readMinusUsers := SplitInt(channel_ReadMinusUser)

	writePlusUsers := SplitInt(channel_WritePlusUser)
	writeMinusUsers := SplitInt(channel_WriteMinusUser)
	controlPlusUsers := SplitInt(channel_ControlPlusUser)
	controlMinusUsers := SplitInt(channel_ControlMinusUser)

	// Group owner
	if group_owner_number == user_id {
		return 7
	}

	// Topluluk sabit rolu: admin tum yetkileri, moderator okuma+kontrolu alir.
	// Acik yasak (minus) listeleri asagida yine de uygulanir.
	fixedRole := Get_Community_Role(group_id, user_id)

	// Permission calculation
	power := 0

	// Explicitly authorized
	for _, uid := range readPlusUsers {
		if uid == user_id {
			power = power | 1
		}
	}
	for _, uid := range writePlusUsers {
		if uid == user_id {
			power = power | 2
		}
	}
	for _, uid := range controlPlusUsers {
		if uid == user_id {
			power = power | 4
		}
	}

	if contains(readRoles, -1) {
		power = power | 1
	} else if contains(readRoles, 0) && userIsMember {
		power = power | 1
	} else if len(intersect(userRolesArr, readRoles)) > 0 {
		power = power | 1
	}

	//if user_id > 0 && !contains([]int{2, 10, 20, -20}, channel_Type) {
	if contains(writeRoles, -1) {
		power = power | 2
	} else if contains(writeRoles, 0) && userIsMember {
		power = power | 2
	} else if len(intersect(userRolesArr, writeRoles)) > 0 {
		power = power | 2
	}
	//}

	//if user_id > 0 && !contains([]int{10, 20}, channel_Type) {
	if len(intersect(userRolesArr, controlRoles)) > 0 {
		power = power | 4
	}
	//}

	if fixedRole == CommunityRoleAdmin {
		power = power | 7
	} else if fixedRole == CommunityRoleModerator {
		power = power | 5
	}

	// Explicitly banned
	for _, uid := range readMinusUsers {
		if uid == user_id {
			power = power &^ 1
		}
	}
	for _, uid := range writeMinusUsers {
		if uid == user_id {
			power = power &^ 2
		}
	}
	for _, uid := range controlMinusUsers {
		if uid == user_id {
			power = power &^ 4
		}
	}

	return power
}

// # Permission/Func_Permission_Power
// Platform rolleri topluluk yetkisi vermez: platform moderatoru/yöneticisi
// yalnizca gercekten uye oldugu toplulukta yetki alir. Topluluk sabit rolleri
// (owner/admin/moderator) eski ozel rol yetkileriyle (role.power_*) birlestirilir.
func Func_Permission_Power(group_id int, user_id int) *Struct_Model_Permission_Power {
	empty := &Struct_Model_Permission_Power{}
	if user_id < 1 || group_id < 1 {
		return empty
	}

	var blocked int
	if err := db.QueryRow("SELECT `blocked` FROM `user` WHERE `id` = ? LIMIT 1", user_id).Scan(&blocked); err != nil || blocked != 0 {
		return empty
	}

	var group_owner_number int
	if err := db.QueryRow("SELECT `owner_id` FROM `group` WHERE `id` = ?", group_id).Scan(&group_owner_number); err != nil {
		return empty
	}
	if group_owner_number == 0 {
		return empty
	}

	communityRole := Get_Community_Role(group_id, user_id)
	if group_owner_number == user_id {
		// Sahip, uye satiri kisitli olsa bile toplulugu yonetir; ancak
		// kisitli (block!=0) uye satiri Get_Community_Role'da bos doner.
		if communityRole != CommunityRoleOwner {
			return empty
		}
		return &Struct_Model_Permission_Power{IsMember: 1, Post: 1, Group: 1, Role: 1, Member: 1, Channel: 1, Room: 1, Team: 1, Mention: 1, CommunityRole: CommunityRoleOwner}
	}

	base := Model_Permission_Power(group_id, user_id)
	if base == nil {
		base = &Struct_Model_Permission_Power{}
	}
	base.CommunityRole = communityRole

	switch communityRole {
	case CommunityRoleAdmin:
		base.IsMember = 1
		base.Group = 1
		base.Member = 1
		base.Channel = 1
		base.Post = 1
		base.Room = 1
		base.Team = 1
		base.Mention = 1
	case CommunityRoleModerator:
		base.IsMember = 1
		base.Post = 1
	}
	return base
}

// # Permission/Limiter
func Limiter(namespace string, user_id int, count int, period int) bool {
	var total int = -1
	var query string
	query = "SELECT COUNT(*) as 'total' FROM `limit` WHERE user_id = ? AND namespace = ? AND created_at >= DATE_SUB(NOW(), INTERVAL ? SECOND)"
	db.QueryRow(query, user_id, namespace, period).Scan(&total)

	if total >= count {
		return false
	}
	db.Exec("INSERT INTO `limit` (user_id, namespace) VALUES (?, ?)", user_id, namespace)
	db.Exec("DELETE FROM `limit` WHERE created_at < NOW() - INTERVAL 1 DAY")
	return true
}

// # Permission/Model_Permission_Power
type Struct_Model_Permission_Power struct {
	IsMember int `db:"is_member" json:"is_member"`
	Group    int `db:"group" json:"group"`
	Role     int `db:"role" json:"role"`
	Member   int `db:"member" json:"member"`
	Channel  int `db:"channel" json:"channel"`
	Room     int `db:"room" json:"room"`
	Post     int `db:"post" json:"post"`
	Team     int `db:"team" json:"team"`
	Mention  int `db:"mention" json:"mention"`
	Block    int `db:"block" json:"block"`
	// CommunityRole, kullanicinin bu topluluktaki sabit roludur
	// (owner/admin/moderator/member; uye degilse bos). Bilgi amacli alan
	// frontend gorunurlugu icindir; yetki denetimleri sunucuda yapilir.
	CommunityRole string `db:"-" json:"community_role"`
}

func Model_Permission_Power(group_id int, user_id int) *Struct_Model_Permission_Power {
	var s Struct_Model_Permission_Power
	roleJoin := "LEFT JOIN `role` " +
		"ON FIND_IN_SET(`role`.`id`,`member`.`role_ids`) "
	if joinReads {
		// Asama 4: uye rolleri member_role uzerinden.
		roleJoin = "LEFT JOIN `member_role` " +
			"ON `member_role`.`member_id` = `member`.`id` " +
			"LEFT JOIN `role` " +
			"ON `role`.`id` = `member_role`.`role_id` "
	}
	query := "SELECT  " +
		"  CASE WHEN COUNT(*)>0 THEN 1 ELSE 0 END as 'is_member', " +
		"  COALESCE(MAX(`role`.`power_group`),0) as 'group', " +
		"  COALESCE(MAX(`role`.`power_role`),0) as 'role', " +
		"  COALESCE(MAX(`role`.`power_member`),0) as 'member', " +
		"  COALESCE(MAX(`role`.`power_channel`),0) as 'channel', " +
		"  COALESCE(MAX(`role`.`power_room`),0) as 'room', " +
		"  COALESCE(MAX(`role`.`power_post`),0) as 'post', " +
		"  COALESCE(MAX(`role`.`power_team`),0) as 'team', " +
		"  COALESCE(MAX(`role`.`power_mention`),0) as 'mention', " +
		"  COALESCE(`member`.`block`,0) as 'block' " +
		"FROM `member`  " +
		roleJoin +
		"WHERE `member`.`group_id`=? AND `member`.`user_id`=? AND `member`.`block`=0 LIMIT 1"
	err := db.QueryRow(query, group_id, user_id).Scan(
		&s.IsMember,
		&s.Group,
		&s.Role,
		&s.Member,
		&s.Channel,
		&s.Room,
		&s.Post,
		&s.Team,
		&s.Mention,
		&s.Block,
	)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("(Model_Permission_Power) #SQL:  ", err)
		}
		return nil
	}
	return &s
}

// # Permission/Route_Permission_Channel
// Izin yalnizca oturum kullanicisi icin hesaplanir; istemcinin gonderdigi
// user_id alanina guvenilmez.
func Route_Permission_Channel(r *http.Request, param map[string]interface{}) Response {
	return Success(Func_Permission_Channel(Int(param, "channel_id"), Func_User_ID(r)))
}

// # Permission/Route_Permission_Power
func Route_Permission_Power(r *http.Request, param map[string]interface{}) Response {
	group_id := Func_Group_ID(param)
	user_id := Func_User_ID(r)
	return Success(Func_Permission_Power(group_id, user_id))
}

// # Post/Add_Post
type Struct_Get_Post struct {
	ID           int    `db:"name" json:"id"`
	Code         string `db:"code" json:"code"`
	Text         string `db:"text" json:"text"`
	UserID       int    `db:"user_id" json:"user_id"`
	ChannelID    int    `db:"channel_id" json:"channel_id"`
	EditorUserID int    `db:"editor_user_id" json:"editor_user_id"`
}

func Add_Post(Code string, Text string, UserID int, ChannelID int, EditorUserID int) int {
	res, err := db.Exec("INSERT INTO `post` (`code`,`text`,`user_id`,`channel_id`,`editor_user_id`) VALUES (?,?,?,?,?)",
		Code, Text, UserID, ChannelID, EditorUserID)

	if err != nil {
		log.Println("(Add_Post) #SQL:  ", err)
		return 0
	}
	_id, err := res.LastInsertId()
	if err != nil {
		_id = 0
	}
	return int(_id)
}

func Set_Post(id int, Code string, Text string, UserID int, ChannelID int, EditorUserID int) int {
	res, err := db.Exec("UPDATE `post` SET `code` = ?,`text` = ?,`user_id` = ?,`channel_id` = ?,`editor_user_id` = ? WHERE `id`=?",
		Code, Text, UserID, ChannelID, EditorUserID, id)

	if err != nil {
		log.Println("(Add_Post) #SQL:  ", err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	return int(_rows)
}

func Delete_Post(id int) int {
	res, err := db.Exec("DELETE FROM `post` WHERE `id`=?", id)
	if err != nil {
		log.Println("(Add_Post) #SQL:  ", err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	return int(_rows)
}

func Get_Post(id int) *Struct_Get_Post {
	var s Struct_Get_Post
	query := "SELECT `code`, `text`, `user_id`, `channel_id`, `editor_user_id` FROM `post` WHERE `id`=? LIMIT 1"
	err := db.QueryRow(query, id).Scan(
		&s.Code,
		&s.Text,
		&s.UserID,
		&s.ChannelID,
		&s.EditorUserID,
	)
	if err != nil {
		log.Println("(Add_Post) #SQL:  ", err)
		return nil
	}
	s.ID = id
	return &s
}

// # Post/Func_Find_Mention
var mentionRegex = regexp.MustCompile(`@([\w]+)`)

func Func_Find_Mention(s string) map[string]bool {
	matches := mentionRegex.FindAllStringSubmatch(s, -1)
	mentions := make(map[string]bool)
	for _, m := range matches {
		if len(m) > 1 {
			mentions[m[1]] = true
		}
	}
	return mentions
}

func Mention(user_id int, group_id int, group_nick string, channel_id int, post_id int, text string) {
	text = substring(text, 0, 250)
	var mentions map[string]bool = Func_Find_Mention(text)
	var everyone_used bool = false
	for mention, _ := range mentions {
		if mention == "here" || mention == "everyone" || mention == "millet" || mention == "arkadaşlar" {
			if everyone_used == true {
				continue
			}
			everyone_used = true
			power := Func_Permission_Power(group_id, user_id)
			if power.Mention == 1 {
				Insert("INSERT INTO `notification` (`user_id`, `type`,`source_user_id`,`source_group_id`,`source_channel_id`,`source_post_id`,`text`) "+
					"SELECT `member`.`user_id`,'mention', ?,?,?,?,? "+
					"FROM `member` WHERE `member`.`group_id`=? AND `block`=0",
					user_id, group_id, channel_id, post_id, text, group_id)

				notifications := List_Notification(0, 0, post_id)
				for i, _ := range notifications {
					Push_Notification(notifications[i].ID)
				}
			}
		} else {
			if Limiter("mention", user_id, 1, 10) {
				target_user_id := UserID_From_Nick(mention)
				if strings.HasPrefix(mention, "bot") || strings.HasSuffix(mention, "bot") {
					go Bot("post/mention", group_id, channel_id, post_id, user_id, target_user_id, text)
				}
				if target_user_id > 0 {
					id := Add_Notification(target_user_id, "mention", user_id, group_id, channel_id, post_id, text)
					Push_Notification(id)
				}
			}
		}
	}
}

// # Post/List_Post
type Struct_List_Post struct {
	ID           int              `db:"id" json:"id"`
	Code         string           `db:"code" json:"code"`
	Text         string           `db:"text" json:"text"`
	EditorUserID int              `db:"editor_user_id" json:"editor_user_id"`
	UserID       int              `db:"user_id" json:"user_id"`
	Nick         string           `db:"nick" json:"nick"`
	Image        string           `db:"image" json:"image"`
	Badges       string           `db:"badges" json:"badges"`
	ReplyTo      int              `db:"reply_to" json:"reply_to"`
	CreatedAt    int              `db:"created_at" json:"created_at"`
	Reactions    map[string][]int `db:"-" json:"reactions"`
}

func List_Post(channel_id int, after int, before int) []Struct_List_Post {
	var l []Struct_List_Post
	query := "SELECT  " +
		"  `post`.`id` as 'id',  " +
		"  `post`.`code` as 'code', " +
		"  `post`.`text` as 'text', " +
		"  `post`.`editor_user_id`, " +
		"  `post`.`reply_to`, " +
		"  `user`.`id`   as 'user_id', " +
		"  `user`.`nick` as 'nick',  " +
		"  `user`.`image` as 'image',  " +
		"  `user`.`badges` as 'badges',  " +
		"  UNIX_TIMESTAMP(`post`.`created_at`) as 'created_at' " +
		"FROM `post` LEFT JOIN `user` ON `post`.`user_id`=`user`.`id`  " +
		"WHERE channel_id=? AND `post`.`id` > ? AND `post`.id < ?  AND `post`.hide=0 " +
		"ORDER BY id DESC LIMIT 20"
	rows, err := db.Query(query, channel_id, after, before)
	defer rows.Close()
	if err != nil {
		log.Println("(List_Post) #SQL:  ", err)
		return l
	}
	for rows.Next() {
		var s Struct_List_Post
		err := rows.Scan(
			&s.ID,
			&s.Code,
			&s.Text,
			&s.EditorUserID,
			&s.ReplyTo,
			&s.UserID,
			&s.Nick,
			&s.Image,
			&s.Badges,
			&s.CreatedAt,
		)
		if err == nil {
			l = append(l, s)
		}
	}
	l = Attach_Post_Reactions(l)
	return l
}

// # Post/Model_Post
type Struct_Model_Post struct {
	ID           int              `db:"id" json:"id"`
	Code         string           `db:"code" json:"code"`
	Text         string           `db:"text" json:"text"`
	EditorUserID int              `db:"editor_user_id" json:"editor_user_id"`
	UserID       int              `db:"user_id" json:"user_id"`
	Nick         string           `db:"nick" json:"nick"`
	Image        string           `db:"image" json:"image"`
	Badges       string           `db:"badges" json:"badges"`
	ReplyTo      int              `db:"reply_to" json:"reply_to"`
	CreatedAt    int              `db:"created_at" json:"created_at"`
	Reactions    map[string][]int `db:"-" json:"reactions"`
}

func Model_Post(post_id int) *Struct_Model_Post {
	var s Struct_Model_Post
	query := "SELECT  " +
		"  `post`.`id` as 'id',  " +
		"  `post`.`code` as 'code', " +
		"  `post`.`text` as 'text', " +
		"  `post`.`editor_user_id`, " +
		"  `post`.`reply_to`, " +
		"  `user`.`id`   as 'user_id', " +
		"  `user`.`nick` as 'nick',  " +
		"  `user`.`image` as 'image',  " +
		"  `user`.`badges` as 'badges',  " +
		"  UNIX_TIMESTAMP(`post`.`created_at`) as 'created_at' " +
		"FROM `post` LEFT JOIN `user` ON `post`.`user_id`=`user`.`id`  " +
		"WHERE `post`.id=? LIMIT 1"
	err := db.QueryRow(query, post_id).Scan(
		&s.ID,
		&s.Code,
		&s.Text,
		&s.EditorUserID,
		&s.ReplyTo,
		&s.UserID,
		&s.Nick,
		&s.Image,
		&s.Badges,
		&s.CreatedAt,
	)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("(Model_Post) #SQL:  ", err)
		}
		return nil
	}
	s.Reactions = List_Post_Reactions(s.ID)
	return &s
}

// # Post/List_Post_Reactions
func List_Post_Reactions(post_id int) map[string][]int {
	reactions := map[string][]int{}
	rows, err := db.Query("SELECT emoji, user_id FROM post_reaction WHERE post_id=? ORDER BY id", post_id)
	if err != nil {
		log.Println("(List_Post_Reactions) #SQL:  ", err)
		return reactions
	}
	defer rows.Close()
	for rows.Next() {
		var emoji string
		var user_id int
		if err := rows.Scan(&emoji, &user_id); err == nil {
			reactions[emoji] = append(reactions[emoji], user_id)
		}
	}
	return reactions
}

func Attach_Post_Reactions(l []Struct_List_Post) []Struct_List_Post {
	index := map[int]int{}
	ids := []string{}
	for i, post := range l {
		l[i].Reactions = map[string][]int{}
		index[post.ID] = i
		ids = append(ids, ToString(post.ID))
	}
	if len(ids) == 0 {
		return l
	}
	placeholders := strings.TrimSuffix(strings.Repeat("?,", len(ids)), ",")
	args := make([]interface{}, len(ids))
	for i, id := range ids {
		args[i] = id
	}
	rows, err := db.Query("SELECT post_id, emoji, user_id FROM post_reaction WHERE post_id IN ("+placeholders+") ORDER BY id", args...)
	if err != nil {
		log.Println("(Attach_Post_Reactions) #SQL:  ", err)
		return l
	}
	defer rows.Close()
	for rows.Next() {
		var post_id, user_id int
		var emoji string
		if err := rows.Scan(&post_id, &emoji, &user_id); err == nil {
			if i, ok := index[post_id]; ok {
				l[i].Reactions[emoji] = append(l[i].Reactions[emoji], user_id)
			}
		}
	}
	return l
}

// # Post/Route_Post_Add
func Route_Post_Add(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not found")
	}
	channel_id := Int(param, "channel_id")
	if channel_id < 1 {
		group_nick := String(param, "group_nick")
		channel_nick := String(param, "channel_nick")
		channel_id = SelectInt("SELECT `channel`.id FROM `channel` LEFT JOIN `group` ON `group`.id=`channel`.group_id WHERE `group`.nick=? AND `channel`.nick=?", group_nick, channel_nick)
	}

	text := String(param, "text")
	if text == "" {
		return Error(nil, "text can not be empty")
	}
	code := String(param, "code")
	reply_to := Int(param, "reply_to")

	access := Func_Permission_Channel(channel_id, user_id)
	if access&2 == 0 {
		return Error(nil, "permission denied")
	}

	var group_id int
	var group_nick string
	var abuse_filter int
	db.QueryRow("SELECT COALESCE(`group`.`id`,0),COALESCE(`group`.`nick`,''),COALESCE(`group`.`abuse_filter`,0) FROM `channel` LEFT JOIN `group` ON `group`.id=`channel`.group_id WHERE `channel`.`id`=?", channel_id).Scan(&group_id, &group_nick, &abuse_filter)
	if abuse_filter > 0 {
		text = Abuse_Filter_Text(text)
	}

	id := Add_Post(code, text, user_id, channel_id, 0)
	if id != 0 {
		if reply_to > 0 {
			replied := SelectInt("SELECT `id` FROM `post` WHERE `id`=? AND `channel_id`=? LIMIT 1", reply_to, channel_id)
			if replied > 0 {
				Update("UPDATE `post` SET `reply_to`=? WHERE `id`=?", reply_to, id)
			}
		}
		go Signal(0, channel_id, 0, ">$post."+ToString(channel_id)+"."+ToString(id)+" "+ToJson(Model_Post(id)))
		go Mention(user_id, group_id, group_nick, channel_id, id, text)

		if strings.HasPrefix(text, "!") {
			go Bot("post/add", group_id, channel_id, id, user_id, 0, text)
		}

	}

	return Success(id)
}

// # Post/Route_Post_Bumote
func Route_Post_Bumote(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not found")
	}

	post_id := Int(param, "post_id")
	if post_id < 1 {
		return Error(nil, "post not found")
	}
	channel_id := SelectInt("SELECT `channel_id` FROM `post` WHERE `id`=? LIMIT 1", post_id)

	if channel_id < 1 {
		return Error(nil, "channel not found")
	}
	group_id := SelectInt("SELECT `group_id` FROM `channel` WHERE `id`=? LIMIT 1", channel_id)

	code := String(param, "code")
	if code == "" {
		return Error(nil, "code can not be empty")
	}

	access := Func_Permission_Channel(channel_id, user_id)
	if access&1 == 0 {
		return Error(nil, "permission denied")
	}

	bot_id := SelectInt("SELECT `user_id`    FROM `post` WHERE `id`=? LIMIT 1", post_id)

	go Bot("post/bumote", group_id, channel_id, post_id, user_id, bot_id, code)

	return Success(1)
}

// # Post/Route_Post_Del
func Route_Post_Del(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not login")
	}
	post_id := Int(param, "post_id")
	if post_id < 1 {
		return Error(nil, "post not found")
	}

	var post_user_id int
	var post_channel_id int
	var post_group_id int

	query := "SELECT `post`.`user_id`,`post`.`channel_id`,`channel`.`group_id` FROM `post` LEFT JOIN `channel` ON `channel`.`id`=`post`.`channel_id`  WHERE `post`.`id`=? LIMIT 1;"
	err := db.QueryRow(query, post_id).Scan(&post_user_id, &post_channel_id, &post_group_id)
	if err != nil {
		return Error(nil, "post not found")
	}

	access := Func_Permission_Channel(post_channel_id, user_id)
	if access&4 > 0 || user_id == post_user_id {
		res, _ := db.Exec("UPDATE `post` SET `hide`=1 WHERE `id`=?", post_id)
		if res != nil {
			id, _ := res.RowsAffected()
			defer Signal(0, post_channel_id, 0, "-$post."+ToString(post_channel_id)+"."+ToString(post_id))
			return Success(id, "post removed")
		}
	} else {
		return Error(nil, "permission denied")
	}
	return Error(nil, "unknown problem")
}

// # Post/Route_Post_Get
func Route_Post_Get(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)

	post_id := Int(param, "post_id")
	if post_id < 1 {
		return Error(nil, "post not found")
	}

	var post_user_id int
	var post_channel_id int
	var post_group_id int

	query := "SELECT `post`.`user_id`,`post`.`channel_id`,`channel`.`group_id` FROM `post` LEFT JOIN `channel` ON `channel`.`id`=`post`.`channel_id`  WHERE `post`.`id`=? LIMIT 1;"
	err := db.QueryRow(query, post_id).Scan(&post_user_id, &post_channel_id, &post_group_id)
	if err != nil {
		return Error(nil, "post not found")
	}

	access := Func_Permission_Channel(post_channel_id, user_id)
	if access > 0 {
		return Success(Get_Post(post_id))
	} else {
		return Error(nil, "permission problem")
	}
}

// # Post/Route_Post_List
func Route_Post_List(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	channel_id := Int(param, "channel_id")
	after := Int(param, "after", 0)
	before := Int(param, "before", 999999999)

	if channel_id < 1 {
		group_nick := String(param, "group_nick")
		channel_nick := String(param, "channel_nick")
		channel_id = SelectInt("SELECT `channel`.id FROM `channel` LEFT JOIN `group` ON `group`.id=`channel`.group_id WHERE `group`.nick=? AND `channel`.nick=?", group_nick, channel_nick)
	}

	if channel_id < 1 {
		return Error(0, "channel not found")
	}
	access := Func_Permission_Channel(channel_id, user_id)
	if access == 0 {
		return Error(0, "permission problem")
	}

	return Success(List_Post(channel_id, after, before))
}

// # Post/Route_Post_Set
func Route_Post_Set(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not login")
	}

	post_id := Int(param, "post_id")

	channel_id := Int(param, "channel_id")
	code := String(param, "code")
	if channel_id != 0 && code != "" {
		post_id = SelectInt("SELECT `id` FROM `post` WHERE `code`=? AND `channel_id`=?", code, channel_id)
	}
	if post_id < 1 {
		return Error(nil, "post not found")
	}

	text := strings.Trim(String(param, "text"), " ")
	if text == "" {
		return Error(nil, "text can not be empty")
	}

	var post_user_id int
	var post_channel_id int
	var post_group_id int

	query := "SELECT `post`.`user_id`,`post`.`channel_id`,`channel`.`group_id` FROM `post` LEFT JOIN `channel` ON `channel`.`id`=`post`.`channel_id`  WHERE `post`.`id`=? LIMIT 1;"
	err := db.QueryRow(query, post_id).Scan(&post_user_id, &post_channel_id, &post_group_id)
	if err != nil {
		return Error(nil, "post not found")
	}

	access := Func_Permission_Channel(post_channel_id, user_id)
	if access&4 > 0 || user_id == post_user_id {
		post := Get_Post(post_id)
		Insert("INSERT INTO `post_log` (post_id,user_id,editor_user_id,text) VALUES(?,?,?,?)",
			post_id, post.UserID, user_id, post.Text)
		res, _ := db.Exec("UPDATE `post` SET `text`=?, `editor_user_id`=? WHERE `id`=? AND `hide`=0", text, user_id, post_id)
		if res != nil {
			id, _ := res.RowsAffected()
			defer Signal(0, post_channel_id, 0, "=$post."+ToString(post_channel_id)+"."+ToString(post_id)+" "+ToJson(Model_Post(post_id)))
			return Success(id, "post updated")
		}
	} else {
		return Error(nil, "permission denied")
	}
	return Error(nil, "unknown problem")
}

// # Post/Route_Post_Reaction_Set
func Route_Post_Reaction_Set(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not found")
	}
	post_id := Int(param, "post_id")
	emoji := String(param, "emoji")
	if post_id < 1 || emoji == "" {
		return Error(nil, "invalid parameters")
	}
	if len([]rune(emoji)) > 8 {
		return Error(nil, "invalid emoji")
	}
	var channel_id int
	db.QueryRow("SELECT `channel_id` FROM `post` WHERE `id`=? LIMIT 1", post_id).Scan(&channel_id)
	if channel_id < 1 {
		return Error(nil, "post not found")
	}
	access := Func_Permission_Channel(channel_id, user_id)
	if access&1 == 0 {
		return Error(nil, "permission denied")
	}
	exists := SelectInt("SELECT `id` FROM `post_reaction` WHERE `post_id`=? AND `user_id`=? AND `emoji`=? LIMIT 1", post_id, user_id, emoji)
	if exists > 0 {
		Update("DELETE FROM `post_reaction` WHERE `id`=?", exists)
	} else {
		if !Limiter("post/reaction", user_id, 30, 60) {
			return Error(nil, "rate limit error")
		}
		Insert("INSERT INTO `post_reaction` (`post_id`,`user_id`,`emoji`) VALUES (?,?,?)", post_id, user_id, emoji)
	}
	reactions := List_Post_Reactions(post_id)
	go Signal(0, channel_id, 0, ">$post."+ToString(channel_id)+"."+ToString(post_id)+".reactions "+ToJson(reactions))
	return Success(reactions)
}

// # Public/List_SearchUser
type Struct_List_SearchUser struct {
	UserID int    `db:"user_id" json:"user_id"`
	Nick   string `db:"nick" json:"nick"`
	Name   string `db:"name" json:"name"`
	Image  string `db:"image" json:"image"`
}

func List_SearchUser(nick string, name string) []Struct_List_SearchUser {
	var l []Struct_List_SearchUser
	query := "SELECT  " +
		"  id as 'user_id', " +
		"  nick, " +
		"  name, " +
		"  image  " +
		"FROM `user`  " +
		"WHERE  " +
		"  `nick` LIKE CONCAT( ?, \"%\") OR " +
		"  `name` LIKE CONCAT( ?, \"%\") " +
		"LIMIT 10"
	rows, err := db.Query(query, nick, name)
	defer rows.Close()
	if err != nil {
		log.Println("(List_SearchUser) #SQL:  ", err)
		return l
	}
	for rows.Next() {
		var s Struct_List_SearchUser
		err := rows.Scan(
			&s.UserID,
			&s.Nick,
			&s.Name,
			&s.Image,
		)
		if err == nil {
			l = append(l, s)
		}
	}
	return l
}

// # Public/List_SearchUserID
type Struct_List_SearchUserID struct {
	UserID int    `db:"user_id" json:"user_id"`
	Nick   string `db:"nick" json:"nick"`
	Name   string `db:"name" json:"name"`
	Image  string `db:"image" json:"image"`
}

func List_SearchUserID(id int) []Struct_List_SearchUserID {
	var l []Struct_List_SearchUserID
	query := "SELECT  " +
		"  id as 'user_id', " +
		"  nick, " +
		"  name, " +
		"  image  " +
		"FROM `user`  " +
		"WHERE `id` = ? LIMIT 1"
	rows, err := db.Query(query, id)
	defer rows.Close()
	if err != nil {
		log.Println("(List_SearchUserID) #SQL:  ", err)
		return l
	}
	for rows.Next() {
		var s Struct_List_SearchUserID
		err := rows.Scan(
			&s.UserID,
			&s.Nick,
			&s.Name,
			&s.Image,
		)
		if err == nil {
			l = append(l, s)
		}
	}
	return l
}

// # Public/Route_Public_Search
func Route_Public_Search(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if Limiter("public/search", user_id, 4, 10) == false {
		return Error(0, "rate limit exceeded")
	}
	search := String(param, "text")

	if strings.HasPrefix(search, "#") {
		num := ToInt(search[1:])
		list := List_SearchUserID(num)
		if len(list) == 0 {
			return Error("not found")
		} else {
			return Success(list)
		}
	} else {
		list := List_SearchUser(search, search)
		if len(list) == 0 {
			return Error("not found")
		} else {
			return Success(list)
		}
	}
}

// # Public/Route_Public_UserNickAvailable
func Route_Public_UserNickAvailable(r *http.Request, param map[string]interface{}) Response {
	nick := strings.TrimSpace(String(param, "nick"))

	if len(nick) < 4 {
		return Error(0, "username length must be at least 4 characters")
	}

	var id int
	db.QueryRow("SELECT `id` FROM `user` WHERE `nick`=? LIMIT 1", nick).Scan(&id)

	if id == 0 {
		return Success(1)
	}
	if id == Func_User_ID(r) {
		return Success(1)
	}

	return Error(0)

}

// # Role/Add_Role
type Struct_Get_Role struct {
	ID           int    `db:"id" json:"id"`
	Name         string `db:"name" json:"name"`
	Color        string `db:"color" json:"color"`
	Image        string `db:"image" json:"image"`
	GroupID      int    `db:"group_id" json:"group_id"`
	PowerGroup   int    `db:"power_group" json:"power_group"`
	PowerRole    int    `db:"power_role" json:"power_role"`
	PowerMember  int    `db:"power_member" json:"power_member"`
	PowerChannel int    `db:"power_channel" json:"power_channel"`
	PowerPost    int    `db:"power_post" json:"power_post"`
	PowerRoom    int    `db:"power_room" json:"power_room"`
	PowerTeam    int    `db:"power_team" json:"power_team"`
	PowerMention int    `db:"power_mention" json:"power_mention"`
	Order        int    `db:"order" json:"order"`
}

func Add_Role(Name string, Color string, Image string, GroupID int, PowerGroup int, PowerRole int, PowerMember int, PowerChannel int, PowerPost int, PowerRoom int, PowerTeam int, PowerMention int, Order int) int {
	res, err := db.Exec("INSERT INTO `role` (`name`,`color`,`image`,`group_id`,`power_group`,`power_role`,`power_member`,`power_channel`,`power_post`,`power_room`,`power_team`,`power_mention`,`order`) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)",
		Name, Color, Image, GroupID, PowerGroup, PowerRole, PowerMember, PowerChannel, PowerPost, PowerRoom, PowerTeam, PowerMention, Order)

	if err != nil {
		log.Println("(Add_Role) #SQL:  ", err)
		return 0
	}
	_id, err := res.LastInsertId()
	if err != nil {
		_id = 0
	}
	return int(_id)
}

func Set_Role(id int, Name string, Color string, Image string, GroupID int, PowerGroup int, PowerRole int, PowerMember int, PowerChannel int, PowerPost int, PowerRoom int, PowerTeam int, PowerMention int, Order int) int {
	res, err := db.Exec("UPDATE `role` SET `name` = ?,`color` = ?,`image` = ?,`group_id` = ?,`power_group` = ?,`power_role` = ?,`power_member` = ?,`power_channel` = ?,`power_post` = ?,`power_room` = ?,`power_team` = ?,`power_mention` = ?,`order` = ? WHERE `id`=?",
		Name, Color, Image, GroupID, PowerGroup, PowerRole, PowerMember, PowerChannel, PowerPost, PowerRoom, PowerTeam, PowerMention, Order, id)

	if err != nil {
		log.Println("(Add_Role) #SQL:  ", err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	return int(_rows)
}

func Delete_Role(id int) int {
	res, err := db.Exec("DELETE FROM `role` WHERE `id`=?", id)
	if err != nil {
		log.Println("(Add_Role) #SQL:  ", err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	return int(_rows)
}

func Get_Role(id int) *Struct_Get_Role {
	var s Struct_Get_Role
	query := "SELECT `name`, `color`, `image`, `group_id`, `power_group`, `power_role`, `power_member`, `power_channel`, `power_post`, `power_room`, `power_team`,`power_mention`,`order` FROM `role`  WHERE `id`=? LIMIT 1"
	err := db.QueryRow(query, id).Scan(
		&s.Name,
		&s.Color,
		&s.Image,
		&s.GroupID,
		&s.PowerGroup,
		&s.PowerRole,
		&s.PowerMember,
		&s.PowerChannel,
		&s.PowerPost,
		&s.PowerRoom,
		&s.PowerTeam,
		&s.PowerMention,
		&s.Order,
	)
	if err != nil {
		log.Println("(Add_Role) #SQL:  ", err)
		return nil
	}
	s.ID = id
	return &s
}

// # Role/List_Role_Private
type Struct_List_Role_Private struct {
	ID           int    `db:"id" json:"id"`
	Name         string `db:"name" json:"name"`
	Color        string `db:"color" json:"color"`
	Image        string `db:"image" json:"image"`
	GroupID      int    `db:"group_id" json:"group_id"`
	PowerGroup   int    `db:"power_group" json:"power_group"`
	PowerRole    int    `db:"power_role" json:"power_role"`
	PowerMember  int    `db:"power_member" json:"power_member"`
	PowerChannel int    `db:"power_channel" json:"power_channel"`
	PowerPost    int    `db:"power_post" json:"power_post"`
	PowerRoom    int    `db:"power_room" json:"power_room"`
	PowerTeam    int    `db:"power_team" json:"power_team"`
	PowerMention int    `db:"power_mention" json:"power_mention"`
	Order        int    `db:"order" json:"order"`
}

func List_Role_Private(id int) []Struct_List_Role_Private {
	var l []Struct_List_Role_Private
	query := "SELECT * FROM `role` WHERE `group_id`=? ORDER BY `order`"
	rows, err := db.Query(query, id)
	defer rows.Close()
	if err != nil {
		log.Println("(List_Role_Private) #SQL:  ", err)
		return l
	}
	for rows.Next() {
		var s Struct_List_Role_Private
		err := rows.Scan(
			&s.ID,
			&s.Name,
			&s.Color,
			&s.Image,
			&s.GroupID,
			&s.PowerGroup,
			&s.PowerRole,
			&s.PowerMember,
			&s.PowerChannel,
			&s.PowerPost,
			&s.PowerRoom,
			&s.PowerTeam,
			&s.PowerMention,
			&s.Order,
		)
		if err == nil {
			l = append(l, s)
		}
	}
	return l
}

// # Role/List_Role_Public
type Struct_List_Role_Public struct {
	ID      int    `db:"id" json:"id"`
	GroupID int    `db:"group_id" json:"group_id"`
	Name    string `db:"name" json:"name"`
	Image   string `db:"image" json:"image"`
	Color   string `db:"color" json:"color"`
	Order   int    `db:"order" json:"order"`
}

func List_Role_Public(id int) []Struct_List_Role_Public {
	var l []Struct_List_Role_Public
	query := "SELECT `id`,`group_id`,`name`,`image`,`color`,`order` FROM `role` WHERE `group_id`=? ORDER BY `order`"
	rows, err := db.Query(query, id)
	defer rows.Close()
	if err != nil {
		log.Println("(List_Role_Public) #SQL:  ", err)
		return l
	}
	for rows.Next() {
		var s Struct_List_Role_Public
		err := rows.Scan(
			&s.ID,
			&s.GroupID,
			&s.Name,
			&s.Image,
			&s.Color,
			&s.Order,
		)
		if err == nil {
			l = append(l, s)
		}
	}
	return l
}

// # Role/Model_Role_Private
type Struct_Model_Role_Private struct {
	ID           int    `db:"id" json:"id"`
	Name         string `db:"name" json:"name"`
	Color        string `db:"color" json:"color"`
	Image        string `db:"image" json:"image"`
	GroupID      int    `db:"group_id" json:"group_id"`
	PowerGroup   int    `db:"power_group" json:"power_group"`
	PowerRole    int    `db:"power_role" json:"power_role"`
	PowerMember  int    `db:"power_member" json:"power_member"`
	PowerChannel int    `db:"power_channel" json:"power_channel"`
	PowerPost    int    `db:"power_post" json:"power_post"`
	PowerRoom    int    `db:"power_room" json:"power_room"`
	PowerTeam    int    `db:"power_team" json:"power_team"`
	PowerMention int    `db:"power_mention" json:"power_mention"`
	Order        int    `db:"order" json:"order"`
}

func Model_Role_Private(id int) *Struct_Model_Role_Private {
	var s Struct_Model_Role_Private
	query := "SELECT * FROM `role` WHERE `id`=? LIMIT 1"
	err := db.QueryRow(query, id).Scan(
		&s.ID,
		&s.Name,
		&s.Color,
		&s.Image,
		&s.GroupID,
		&s.PowerGroup,
		&s.PowerRole,
		&s.PowerMember,
		&s.PowerChannel,
		&s.PowerPost,
		&s.PowerRoom,
		&s.PowerTeam,
		&s.PowerMention,
		&s.Order,
	)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("(Model_Role_Private) #SQL:  ", err)
		}
		return nil
	}
	return &s
}

// # Role/Model_Role_Public
type Struct_Model_Role_Public struct {
	ID      int    `db:"id" json:"id"`
	GroupID int    `db:"group_id" json:"group_id"`
	Name    string `db:"name" json:"name"`
	Image   string `db:"image" json:"image"`
	Color   string `db:"color" json:"color"`
	Order   int    `db:"order" json:"order"`
}

func Model_Role_Public(id int) *Struct_Model_Role_Public {
	var s Struct_Model_Role_Public
	query := "SELECT `id`,`group_id`,`name`,`image`,`color`,`order` FROM `role` WHERE `id`=? LIMIT 1"
	err := db.QueryRow(query, id).Scan(
		&s.ID,
		&s.GroupID,
		&s.Name,
		&s.Image,
		&s.Color,
		&s.Order,
	)
	if err != nil {
		// log.Println("Not Found:", err)
		return nil
	}
	return &s
}

// # Role/Route_Role_Add
func Route_Role_Add(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(0, "user not found")
	}

	group_id := Int(param, "group_id")
	if group_id < 0 {
		return Error(0, "group not found")
	}

	access := Func_Permission_Power(group_id, user_id)
	if access.Role == 0 {
		return Error(0, "permission problem")
	}

	role_count := SelectInt("SELECT COUNT(`id`) FROM `role` WHERE `group_id`=?", group_id)
	if role_count > 31 {
		return Error(nil, "role count can be max 19")
	}

	name := String(param, "name")
	if len(name) < 3 {
		return Error(0, "role name length must be at least 3 characters")
	}
	color := String(param, "color")
	image := String(param, "image")
	if image != "" && !Is_Uploaded_Image_URL(image) {
		return Error(0, "image not found")
	}

	power_group := Int(param, "power_group")
	power_role := Int(param, "power_role")
	power_channel := Int(param, "power_channel")
	power_post := Int(param, "power_post")
	power_member := Int(param, "power_member")
	power_room := Int(param, "power_room")
	power_team := Int(param, "power_team")
	power_mention := Int(param, "power_mention")

	id := Add_Role(name, color, image, group_id, power_group, power_role, power_member, power_channel, power_post, power_room, power_team, power_mention, 9999999)

	//defer Signal(group_id,0,0,"groups/"+IntegerToString(group_id)+"/$role+"+IntegerToString(id) )
	defer Signal(group_id, 0, 0, ">groups."+IntegerToString(group_id)+".$role."+IntegerToString(id)+" "+ToJson(Get_Role(id)))
	return Success(id)
}

// # Role/Route_Role_Del
func Route_Role_Del(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(0, "user not found")
	}

	role_id := Int(param, "role_id")
	role := Model_Role_Private(role_id)
	if role == nil {
		return Error(0, "role not found")
	}

	access := Func_Permission_Power(role.GroupID, user_id)

	if access.Role == 0 {
		return Error(0, "permission problem")
	}

	count := Delete_Role(role_id)

	defer Signal(role.GroupID, 0, 0, "-groups."+IntegerToString(role.GroupID)+".$role."+IntegerToString(role.ID))
	return Success(count, "role deleted")
}

// # Role/Route_Role_Get
func Route_Role_Get(r *http.Request, param map[string]interface{}) Response {
	role_id := Int(param, "role_id")
	if role_id < 1 {
		return Error(0, "role not found")
	}
	role_public := Model_Role_Public(role_id)
	if role_public == nil {
		return Error(0, "role not found")
	}

	access := Func_Permission_Power(role_public.GroupID, Func_User_ID(r))
	if access.Role == 1 {
		role_private := Model_Role_Private(role_id)
		return Success(role_private)
	}
	return Success(role_public)
}

// # Role/Route_Role_List
func Route_Role_List(r *http.Request, param map[string]interface{}) Response {
	group_id := Func_Group_ID(param)
	if group_id < 1 {
		return Error(nil, "group not found")
	}

	access := Func_Permission_Power(group_id, Func_User_ID(r))
	if access.Role == 1 {
		return Success(List_Role_Private(group_id))
	} else {
		return Success(List_Role_Public(group_id))
	}
}

// # Role/Route_Role_Set
func Route_Role_Set(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(0, "user not found")
	}

	role_id := Int(param, "role_id")
	role := Model_Role_Private(role_id)
	if role == nil {
		return Error(0, "role not found")
	}

	access := Func_Permission_Power(role.GroupID, user_id)

	if access.Role == 0 {
		return Error(0, "permission problem")
	}

	name := String(param, "name")
	if len(name) < 3 {
		return Error(0, "role name length must be at least 3 characters")
	}
	color := String(param, "color")
	image := String(param, "image")
	if image != "" && !Is_Uploaded_Image_URL(image) {
		return Error(0, "image not found")
	}

	power_group := Int(param, "power_group")
	power_role := Int(param, "power_role")
	power_channel := Int(param, "power_channel")
	power_post := Int(param, "power_post")
	power_member := Int(param, "power_member")
	power_room := Int(param, "power_room")
	power_team := Int(param, "power_team")
	power_mention := Int(param, "power_mention")

	rows := Set_Role(role_id, name, color, image, role.GroupID, power_group, power_role, power_member, power_channel, power_post, power_room, power_team, power_mention, role.Order)

	defer Signal(role.GroupID, 0, 0, ">groups."+IntegerToString(role.GroupID)+".$role."+IntegerToString(role.ID)+" "+ToJson(Get_Role(role_id)))

	members := SelectInts("SELECT `user_id` FROM `member` WHERE FIND_IN_SET(?,`role_ids`)", role_id)
	for _, member_id := range members {
		defer Signal(0, 0, member_id, "?groups."+IntegerToString(role.GroupID)+".>permission /!api/permission/power {\"group_id\":"+IntegerToString(role.GroupID)+"} setify")
	}

	return Success(rows)
}

// # Role/Route_Role_Sort
func Route_Role_Sort(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(0, "user not found")
	}

	group_id := Int(param, "group_id")

	access := Func_Permission_Power(group_id, user_id)
	if access.Role == 0 {
		return Error(0, "permission problem")
	}

	role_ids := String(param, "role_ids")
	ids := SplitInt(role_ids)

	for index, id := range ids {
		db.Exec("UPDATE `role` SET `order` = ? WHERE `id`=? AND `group_id`=?", index, id, group_id)
	}

	defer Signal(group_id, 0, 0, "role:"+role_ids)

	return Success(1)

}

// # Team/Add_Team
type Struct_Get_Team struct {
	ID        int    `db:"name" json:"id"`
	Name      string `db:"name" json:"name"`
	Nick      string `db:"nick" json:"nick"`
	Image     string `db:"image" json:"image"`
	Color     string `db:"color" json:"color"`
	Content   string `db:"content" json:"content"`
	GroupID   int    `db:"group_id" json:"group_id"`
	OwnerID   int    `db:"owner_id" json:"owner_id"`
	MemberIDS string `db:"member_ids" json:"member_ids"`
	Order     int    `db:"order" json:"order"`
}

func Add_Team(Name string, Nick string, Image string, Color string, Content string, GroupID int, OwnerID int, MemberIDS string, Order int) int {
	tx, err := db.Begin()
	if err != nil {
		log.Println("(Add_Team) #TX:  ", err)
		return 0
	}
	defer tx.Rollback() // commit olmazsa geri al

	res, err := tx.Exec("INSERT INTO `team` (`name`,`nick`,`image`,`color`,`content`,`group_id`,`owner_id`,`member_ids`,`order`) VALUES (?,?,?,?,?,?,?,?,?)",
		Name, Nick, Image, Color, Content, GroupID, OwnerID, MemberIDS, Order)

	if err != nil {
		log.Println(err)
		return 0
	}
	_id, err := res.LastInsertId()
	if err != nil {
		_id = 0
	}
	if _id < 1 {
		return 0 // id bilinmiyorsa join satirlari yazilamaz; tx geri alinir
	}
	if err := Sync_TeamMemberTX(tx, int(_id), MemberIDS); err != nil {
		log.Println("(Add_Team) #JOIN:  ", err)
		return 0
	}
	if err := tx.Commit(); err != nil {
		log.Println("(Add_Team) #COMMIT:  ", err)
		return 0
	}
	return int(_id)
}

func Set_Team(id int, Name string, Nick string, Image string, Color string, Content string, GroupID int, OwnerID int, MemberIDS string, Order int) int {
	tx, err := db.Begin()
	if err != nil {
		log.Println("(Set_Team) #TX:  ", err)
		return 0
	}
	defer tx.Rollback() // commit olmazsa geri al

	res, err := tx.Exec("UPDATE `team` SET `name` = ?,`nick` = ?,`image` = ?,`color` = ?,`content` = ?,`group_id` = ?,`owner_id` = ?,`member_ids` = ?,`order` = ? WHERE `id`=?",
		Name, Nick, Image, Color, Content, GroupID, OwnerID, MemberIDS, Order, id)

	if err != nil {
		log.Println(err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	if err := Sync_TeamMemberTX(tx, id, MemberIDS); err != nil {
		log.Println("(Set_Team) #JOIN:  ", err)
		return 0
	}
	if err := tx.Commit(); err != nil {
		log.Println("(Set_Team) #COMMIT:  ", err)
		return 0
	}
	return int(_rows)
}

func Delete_Team(id int) int {
	tx, err := db.Begin()
	if err != nil {
		log.Println("(Delete_Team) #TX:  ", err)
		return 0
	}
	defer tx.Rollback() // commit olmazsa geri al

	if _, err := tx.Exec("DELETE FROM `team_member` WHERE `team_id`=?", id); err != nil {
		log.Println("(Delete_Team) #JOIN:  ", err)
		return 0
	}
	res, err := tx.Exec("DELETE FROM `team` WHERE `id`=?", id)
	if err != nil {
		log.Println(err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	if err := tx.Commit(); err != nil {
		log.Println("(Delete_Team) #COMMIT:  ", err)
		return 0
	}
	return int(_rows)
}

func Get_Team(id int) *Struct_Get_Team {
	var s Struct_Get_Team
	query := "SELECT `id`, `name`,`nick`,`image`,`color`,`content`,`group_id`,`owner_id`,`member_ids`,`order` FROM `team` WHERE `id`=? LIMIT 1"
	err := db.QueryRow(query, id).Scan(
		&s.ID,
		&s.Name,
		&s.Nick,
		&s.Image,
		&s.Color,
		&s.Content,
		&s.GroupID,
		&s.OwnerID,
		&s.MemberIDS,
		&s.Order,
	)
	if err != nil {
		log.Println(err)
		return nil
	}
	return &s
}

// # Team/List_Team
type Struct_List_Team struct {
	ID        int    `db:"id" json:"id"`
	Name      string `db:"name" json:"name"`
	Nick      string `db:"nick" json:"nick"`
	Image     string `db:"image" json:"image"`
	Color     string `db:"color" json:"color"`
	Content   string `db:"content" json:"content"`
	GroupID   int    `db:"group_id" json:"group_id"`
	OwnerID   int    `db:"owner_id" json:"owner_id"`
	MemberIDS string `db:"member_ids" json:"member_ids"`
	Order     int    `db:"order" json:"order"`
	CreatedAt string `db:"created_at" json:"created_at"`
}

func List_Team(group_id int) []Struct_List_Team {
	var l []Struct_List_Team
	query := "SELECT * FROM `team` WHERE `group_id`=? ORDER BY `order`"
	rows, err := db.Query(query, group_id)
	if err != nil {
		log.Println("(List_Team) #SQL:  ", err)
		return l
	}
	defer rows.Close()
	for rows.Next() {
		var s Struct_List_Team
		err := rows.Scan(
			&s.ID,
			&s.Name,
			&s.Nick,
			&s.Image,
			&s.Color,
			&s.Content,
			&s.GroupID,
			&s.OwnerID,
			&s.MemberIDS,
			&s.Order,
			&s.CreatedAt,
		)
		if err == nil {
			l = append(l, s)
		}
	}
	return l
}

// # Team/Route_Team_List
func Route_Team_List(r *http.Request, param map[string]interface{}) Response {
	group_id := Func_Group_ID(param)
	if group_id < 1 {
		return Error(nil, "group not found")
	}

	return Success(List_Team(group_id))
}

// # Test/Route_Test_IP
func Route_Test_IP(r *http.Request, param map[string]interface{}) Response {
	if Limiter("route/test", Func_User_ID(r), 4, 10) {
		return Success(Func_User_IP_Address(r))
	} else {
		return Error(0, "rate limit exceeded")
	}
}

// # Test/Route_Test_Time
func Route_Test_Time(r *http.Request, param map[string]interface{}) Response {
	return Success(time.Now().Unix())
}

// # Turbo/List_History
type Struct_List_History struct {
	ID            int     `db:"id" json:"id"`
	SourceUserID  int     `db:"source_user_id" json:"source_user_id"`
	TargetUserID  int     `db:"target_user_id" json:"target_user_id"`
	TargetGroupID int     `db:"target_group_id" json:"target_group_id"`
	Quantity      float32 `db:"quantity" json:"quantity"`
	Message       string  `db:"message" json:"message"`
	CreatedAt     string  `db:"created_at" json:"created_at"`
}

func List_History(user_id int, limit int, offset int) []Struct_List_History {
	var l []Struct_List_History
	query := "SELECT `id`,`source_user_id`,`target_user_id`,`target_group_id`,`quantity`,`message`,`created_at`  " +
		"FROM `turbo_transfer_history` WHERE `source_user_id`=? OR `target_user_id`=? " +
		"ORDER BY `id` DESC " +
		"LIMIT ? OFFSET ?"
	rows, err := db.Query(query, user_id, user_id, limit, offset)
	defer rows.Close()
	if err != nil {
		log.Println("(List_History) #SQL:  ", err)
		return l
	}
	for rows.Next() {
		var s Struct_List_History
		err := rows.Scan(
			&s.ID,
			&s.SourceUserID,
			&s.TargetUserID,
			&s.TargetGroupID,
			&s.Quantity,
			&s.Message,
			&s.CreatedAt,
		)
		if err == nil {
			l = append(l, s)
		}
	}
	return l
}

// # Turbo/Route_Turbo_History_List
func Route_Turbo_History_List(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}
	limit := Int(param, "limit", 10)
	offset := Int(param, "offset", 0)
	if limit > 100 {
		limit = 100
	}
	return Success(List_History(user_id, limit, offset))
}

// # Turbo/Route_Turbo_Transfer
func Route_Turbo_Transfer(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}

	remote_id := Int(param, "user_id")
	if remote_id < 1 || remote_id == user_id {
		return Error(nil, "user not found")
	}

	quantity := Float(param, "quantity")
	if quantity < 0.01 {
		return Error(nil, "quantity must be greater than 0.01")
	}

	// Transaction başlat
	tx, err := db.Begin()
	if err != nil {
		return Error(nil, "internal error")
	}
	defer tx.Rollback() // commit olmazsa geri al

	// 1. Kullanıcı bakiyesi kilitleyerek al
	var user_turbo float64
	err = tx.QueryRow("SELECT `turbo` FROM `user` WHERE `id`=? FOR UPDATE", user_id).Scan(&user_turbo)
	if err != nil {
		return Error(nil, "user not found")
	}

	if user_turbo < quantity {
		return Error(nil, "you have not turbo balance")
	}

	// 2. Hedef kullanıcıya turbo ekle
	_, err = tx.Exec("UPDATE `user` SET `turbo`=`turbo`+? WHERE `id`=?", quantity, remote_id)
	if err != nil {
		return Error(nil, "failed to update target")
	}

	// 3. Kaynak kullanıcıdan turbo düş
	_, err = tx.Exec("UPDATE `user` SET `turbo`=`turbo`-? WHERE `id`=?", quantity, user_id)
	if err != nil {
		return Error(nil, "failed to update source")
	}

	// 4. Transfer geçmişi ekle
	message := FirstString(String(param, "message"), 255)
	res, err := tx.Exec(
		"INSERT INTO `turbo_transfer_history` (source_user_id, target_user_id, quantity, message) VALUES(?,?,?,?)",
		user_id, remote_id, quantity, message,
	)
	if err != nil {
		return Error(nil, "failed to log transfer")
	}

	transfer_id, _ := res.LastInsertId()

	// Transaction commit
	if err := tx.Commit(); err != nil {
		return Error(nil, "transaction commit failed")
	}

	// Bildirim işlemleri transaction dışında yapılabilir
	nid := Add_Notification(remote_id, "turbo_transfer", user_id, 0, int(transfer_id), int(quantity*1000), message)
	Push_Notification(nid)
	go Signal(0, 0, user_id, "=user.turbo "+SelectString("SELECT turbo FROM `user` WHERE `id`=? LIMIT 1", user_id))
	go Signal(0, 0, remote_id, "=user.turbo "+SelectString("SELECT turbo FROM `user` WHERE `id`=? LIMIT 1", remote_id))

	go Bot("turbo/transfer", remote_id, 0, int(transfer_id), user_id, 0, ToJson(map[string]interface{}{"quantity": quantity, "message": message}))

	return Success(nid, "success")
}

// # User/Add_NickNameLog
type Struct_Get_NickNameLog struct {
	ID      int    `db:"name" json:"id"`
	OldNick string `db:"old_nick" json:"old_nick"`
	NewNick string `db:"new_nick" json:"new_nick"`
	UserID  int    `db:"user_id" json:"user_id"`
}

func Add_NickNameLog(OldNick string, NewNick string, UserID int) int {
	res, err := db.Exec("INSERT INTO `nick_name_log` (`old_nick`,`new_nick`,`user_id`) VALUES (?,?,?)",
		OldNick, NewNick, UserID)

	if err != nil {
		log.Println(err)
		return 0
	}
	_id, err := res.LastInsertId()
	if err != nil {
		_id = 0
	}
	return int(_id)
}

func Set_NickNameLog(id int, OldNick string, NewNick string, UserID int) int {
	res, err := db.Exec("UPDATE `nick_name_log` SET `old_nick` = ?,`new_nick` = ?,`user_id` = ? WHERE `id`=?",
		OldNick, NewNick, UserID, id)

	if err != nil {
		log.Println(err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	return int(_rows)
}

func Delete_NickNameLog(id int) int {
	res, err := db.Exec("DELETE FROM `nick_name_log` WHERE `id`=?", id)
	if err != nil {
		log.Println(err)
		return 0
	}
	_rows, err := res.RowsAffected()
	if err != nil {
		_rows = 0
	}
	return int(_rows)
}

func Get_NickNameLog(id int) *Struct_Get_NickNameLog {
	var s Struct_Get_NickNameLog
	query := "SELECT `old_nick`,`new_nick`,`user_id` FROM `nick_name_log` LIMIT 1 WHERE `id`=? LIMIT 1"
	err := db.QueryRow(query, id).Scan(
		&s.OldNick,
		&s.NewNick,
		&s.UserID,
	)
	if err != nil {
		log.Println(err)
		return nil
	}
	s.ID = id
	return &s
}

// # User/Func_User_ID
type contextKey string

const userIDKey contextKey = "user_id"

var group_nick_to_id = make(map[string]int)

func Func_Group_ID(param map[string]interface{}) int {
	group_id := Int(param, "group_id", -1)
	if group_id != -1 {
		return group_id
	}
	group_nick := String(param, "group_nick")
	if group_nick != "" {
		if val, ok := group_nick_to_id[group_nick]; ok {
			return val
		}
		err := db.QueryRow("SELECT id FROM `group` WHERE nick = ?", group_nick).Scan(&group_id)
		if err != nil {
			return 0
		}
		group_nick_to_id[group_nick] = group_id
		return group_id
	}
	return 0
}

func Func_User_ID(r *http.Request) int {
	// Check if user_id already exists in context
	if val := r.Context().Value(userIDKey); val != nil {
		if uid, ok := val.(int); ok {
			return uid
		}
	}

	var user_id int = 0

	// Token kaynaklari: Authorization Bearer, TopluyoACCESS ve auth_session cookie.
	// Gecersiz bir Bearer degeri, gecerli cookie'nin onune gecmemeli; bu yuzden
	// adaylarin hepsi sirayla denenir.
	var tokens []string
	authHeader := r.Header.Get("Authorization")
	if strings.HasPrefix(authHeader, "Bearer ") {
		if token := strings.TrimSpace(strings.TrimPrefix(authHeader, "Bearer ")); token != "" && token != "NONE" {
			tokens = append(tokens, token)
		}
	}
	for _, cookieName := range []string{"TopluyoACCESS", "auth_session"} {
		if cookie, err := r.Cookie(cookieName); err == nil && cookie.Value != "" && cookie.Value != "NONE" {
			tokens = append(tokens, cookie.Value)
		}
	}

	// DB lookup
	for _, token := range tokens {
		var uid int
		if err := db.QueryRow("SELECT `user_id` FROM `session` WHERE `token` = ? AND `expire` > UNIX_TIMESTAMP()", token).Scan(&uid); err == nil && uid > 0 {
			user_id = uid
			break
		}
	}

	if user_id == 0 {
		user_id = Func_User_New_Negative_Hash_Number(Func_User_IP_Address(r))
	}

	ctx := context.WithValue(r.Context(), userIDKey, user_id)
	*r = *r.WithContext(ctx)

	return user_id
}

func Func_Client_Key(r *http.Request) string {
	var token string = ""
	authHeader := r.Header.Get("Authorization")
	if authHeader != "" && strings.HasPrefix(authHeader, "Bearer ") {
		token = strings.TrimPrefix(authHeader, "Bearer ")
	}
	if token == "" {
		if cookie, err := r.Cookie("TopluyoACCESS"); err == nil {
			token = cookie.Value
		}
	}
	if token == "" {
		cookie, err := r.Cookie("auth_session")
		if err == nil {
			token = cookie.Value
		}
	}
	return token
}

// # User/Func_User_IP_Address
func Func_User_IP_Address(r *http.Request) string {
	headers := []string{
		"CF-Connecting-IP", // Cloudflare
		"X-Forwarded-For",  // Standard proxies
		"X-Real-IP",        // Nginx
	}

	for _, h := range headers {
		ips := r.Header.Get(h)
		if ips != "" {
			ip := strings.Split(ips, ",")[0]
			return strings.TrimSpace(ip)
		}
	}

	ip, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr // as last resort
	}
	return ip
}

// # User/Func_User_New_Negative_Hash_Number
func Func_User_New_Negative_Hash_Number(s string) int {
	h := fnv.New32a()
	h.Write([]byte(s))
	return -int(h.Sum32() & 0x7FFFFFFF)
}

// # User/List_User_BlockedList
type Struct_List_User_BlockedList struct {
	ID    int    `db:"id" json:"id"`
	Image string `db:"image" json:"image"`
	Nick  string `db:"nick" json:"nick"`
	Name  string `db:"name" json:"name"`
}

func List_User_BlockedList(user_id int) []Struct_List_User_BlockedList {
	var l []Struct_List_User_BlockedList
	query := "SELECT " +
		"  `user`.`id`, " +
		"  `user`.`image`, " +
		"  `user`.`nick`, " +
		"  `user`.`name` " +
		"FROM `block` " +
		"LEFT JOIN `user` " +
		"ON `user`.id = `block`.`target_id` " +
		"WHERE `block`.`user_id`=?"
	rows, err := db.Query(query, user_id)
	defer rows.Close()
	if err != nil {
		log.Println("(List_User_BlockedList) #SQL:  ", err)
		return l
	}
	for rows.Next() {
		var s Struct_List_User_BlockedList
		err := rows.Scan(
			&s.ID,
			&s.Image,
			&s.Nick,
			&s.Name,
		)
		if err == nil {
			l = append(l, s)
		}
	}
	return l
}

// # User/List_User_Devices
type Struct_List_User_Devices struct {
	ID        int    `db:"id" json:"id"`
	UserID    int    `db:"user_id" json:"user_id"`
	Token     string `db:"token" json:"-"`
	Ip        string `db:"ip" json:"ip"`
	Info      string `db:"info" json:"info"`
	CreatedAt int    `db:"created_at" json:"created_at"`
	Expire    int    `db:"expire" json:"expire"`
	Name      string `db:"name" json:"name"`
	Current   bool   `json:"current"`
}

func List_User_Devices(user_id int, current_token string) []Struct_List_User_Devices {
	var l []Struct_List_User_Devices
	query := "SELECT id,user_id,token,ip,info,created_at,expire,name FROM `session` WHERE `user_id`=?"
	rows, err := db.Query(query, user_id)
	defer rows.Close()
	if err != nil {
		log.Println("(List_User_Devices) #SQL:  ", err)
		return l
	}
	for rows.Next() {
		var s Struct_List_User_Devices
		err := rows.Scan(
			&s.ID,
			&s.UserID,
			&s.Token,
			&s.Ip,
			&s.Info,
			&s.CreatedAt,
			&s.Expire,
			&s.Name,
		)
		if err == nil {
			s.Current = current_token != "" && s.Token == current_token
			l = append(l, s)
		}
	}
	return l
}

// # User/List_User_Friends
type Struct_List_User_Friends struct {
	Online     int    `db:"online" json:"online"`
	Image      string `db:"image" json:"image"`
	Background string `db:"background" json:"background"`
	Nick       string `db:"nick" json:"nick"`
	Name       string `db:"name" json:"name"`
	Accept     int    `db:"accept" json:"accept"`
	Direction  int    `db:"direction" json:"direction"`
	ID         int    `db:"id" json:"id"`
	CreatedAt  int64  `db:"created_at" json:"created_at"`
	AcceptedAt int64  `db:"accepted_at" json:"accepted_at"`
}

func List_User_Friends(user_id int) []Struct_List_User_Friends {
	var l []Struct_List_User_Friends
	query := "SELECT  " +
		"    CASE WHEN `online`.id IS NULL THEN 0 ELSE 1 END AS online, " +
		"    u.image, " +
		"    u.background, " +
		"    u.nick, " +
		"    u.name, " +
		"    f.accept, " +
		"    f.direction, " +
		"    f.user_id AS id, " +
		"    UNIX_TIMESTAMP(f.created_at) as 'created_at', " +
		"    UNIX_TIMESTAMP(f.accepted_at) as 'accepted_at' " +
		"FROM ( " +
		"    SELECT DISTINCT  " +
		"        CASE WHEN source_id = ? THEN target_id ELSE source_id END AS user_id, " +
		"        accept, " +
		"        CASE WHEN source_id = ? THEN 1 ELSE -1 END AS direction, " +
		"        created_at, accepted_at " +
		"    FROM follow " +
		"    WHERE source_id = ? OR target_id = ? " +
		"    LIMIT 1000 " +
		") AS f " +
		"JOIN user u ON u.id = f.user_id " +
		"LEFT JOIN online ON online.id = u.id"
	rows, err := db.Query(query, user_id, user_id, user_id, user_id)
	defer rows.Close()
	if err != nil {
		log.Println("(List_User_Friends) #SQL:  ", err)
		return l
	}
	for rows.Next() {
		var s Struct_List_User_Friends
		err := rows.Scan(
			&s.Online,
			&s.Image,
			&s.Background,
			&s.Nick,
			&s.Name,
			&s.Accept,
			&s.Direction,
			&s.ID,
			&s.CreatedAt,
			&s.AcceptedAt,
		)
		if err == nil {
			l = append(l, s)
		}
	}
	return l
}

// # User/List_User_Waiting_List
type Struct_List_User_Waiting_List struct {
	Online    int    `db:"online" json:"online"`
	Image     string `db:"image" json:"image"`
	Nick      string `db:"nick" json:"nick"`
	Name      string `db:"name" json:"name"`
	Accept    int    `db:"accept" json:"accept"`
	Direction int    `db:"direction" json:"direction"`
	ID        int    `db:"id" json:"id"`
	CreatedAt int    `db:"created_at" json:"created_at"`
}

func List_User_Waiting_List(user_id int) []Struct_List_User_Waiting_List {
	var l []Struct_List_User_Waiting_List
	query := "SELECT  " +
		"    CASE WHEN `online`.id IS NULL THEN 0 ELSE 1 END AS online, " +
		"    u.image, " +
		"    u.nick, " +
		"    u.name, " +
		"    f.accept, " +
		"    f.direction, " +
		"    f.user_id AS id, " +
		"    UNIX_TIMESTAMP(f.created_at) as 'created_at' " +
		"FROM ( " +
		"    SELECT DISTINCT  " +
		"        CASE WHEN source_id = ? THEN target_id ELSE source_id END AS user_id, " +
		"        accept, " +
		"        CASE WHEN source_id = ? THEN 1 ELSE -1 END AS direction, " +
		"        created_at " +
		"    FROM follow " +
		"    WHERE (source_id = ? OR target_id = ?) AND accept=0 " +
		"    LIMIT 1000 " +
		") AS f " +
		"JOIN user u ON u.id = f.user_id " +
		"LEFT JOIN online ON online.id = u.id"
	rows, err := db.Query(query, user_id, user_id, user_id, user_id)
	defer rows.Close()
	if err != nil {
		log.Println("(List_User_Waiting_List) #SQL:  ", err)
		return l
	}
	for rows.Next() {
		var s Struct_List_User_Waiting_List
		err := rows.Scan(
			&s.Online,
			&s.Image,
			&s.Nick,
			&s.Name,
			&s.Accept,
			&s.Direction,
			&s.ID,
			&s.CreatedAt,
		)
		if err == nil {
			l = append(l, s)
		}
	}
	return l
}

// # User/List_Users
type Struct_List_Users struct {
	ID    int    `db:"id" json:"id"`
	Name  string `db:"name" json:"name"`
	Nick  string `db:"nick" json:"nick"`
	Image string `db:"image" json:"image"`
}

func List_Users(list string) []Struct_List_Users {
	var l []Struct_List_Users
	query := "SELECT id, name, nick, image FROM `user` WHERE id IN (" + list + ") LIMIT 20"
	rows, err := db.Query(query)
	defer rows.Close()
	if err != nil {
		log.Println("(List_Users) #SQL:  ", err)
		return l
	}
	for rows.Next() {
		var s Struct_List_Users
		err := rows.Scan(
			&s.ID,
			&s.Name,
			&s.Nick,
			&s.Image,
		)
		if err == nil {
			l = append(l, s)
		}
	}
	return l
}

// # User/Model_Private_User
type Struct_Model_Private_User struct {
	ID                           int     `db:"id" json:"id"`
	Hash                         string  `db:"hash" json:"hash"`
	Name                         string  `db:"name" json:"name"`
	Nick                         string  `db:"nick" json:"nick"`
	Email                        string  `db:"email" json:"email"`
	Phone                        string  `db:"phone" json:"phone"`
	Lang                         string  `db:"lang" json:"lang"`
	Image                        string  `db:"image" json:"image"`
	Background                   string  `db:"background" json:"background"`
	AboutMe                      string  `db:"about_me" json:"about_me"`
	KickNick                     string  `db:"kick_nick" json:"kick_nick"`
	Ref                          int     `db:"ref" json:"ref"`
	Pass                         string  `db:"pass" json:"pass"`
	DATA2fa                      string  `db:"2fa" json:"2fa"`
	DATA2faVerify                int     `db:"2fa_verify" json:"2fa_verify"`
	EmailVerify                  int     `db:"email_verify" json:"email_verify"`
	EmailVerifyCode              string  `db:"email_verify_code" json:"email_verify_code"`
	LastSeen                     int     `db:"last_seen" json:"last_seen"`
	NickNameChangeTime           int     `db:"nick_name_change_time" json:"nick_name_change_time,omitempty"`
	DisableEmailNotification     int     `db:"disable_email_notification" json:"disable_email_notification"`
	DisableBrowserNotification   int     `db:"disable_browser_notification" json:"disable_browser_notification"`
	EnableNotificationMention    int     `db:"enable_notification_mention" json:"enable_notification_mention"`
	EnableNotificationTurbo      int     `db:"enable_notification_turbo" json:"enable_notification_turbo"`
	EnableNotificationMessage    int     `db:"enable_notification_message" json:"enable_notification_message"`
	EnableNotificationFriendship int     `db:"enable_notification_friendship" json:"enable_notification_friendship"`
	EnableNotificationNews       int     `db:"enable_notification_news" json:"enable_notification_news"`
	Status                       int     `db:"status" json:"status"`
	Badges                       string  `db:"badges" json:"badges"`
	EveryoneCall                 int     `db:"everyone_call" json:"everyone_call"`
	EveryoneMessage              int     `db:"everyone_message" json:"everyone_message"`
	SocialInstagram              string  `db:"social_instagram" json:"social_instagram"`
	SocialX                      string  `db:"social_x" json:"social_x"`
	SocialYoutube                string  `db:"social_youtube" json:"social_youtube"`
	SocialTiktok                 string  `db:"social_tiktok" json:"social_tiktok"`
	SocialKick                   string  `db:"social_kick" json:"social_kick"`
	SocialTwitch                 string  `db:"social_twitch" json:"social_twitch"`
	SocialSteam                  string  `db:"social_steam" json:"social_steam"`
	SocialGithub                 string  `db:"social_github" json:"social_github"`
	SocialLinkedin               string  `db:"social_linkedin" json:"social_linkedin"`
	SocialWebsite                string  `db:"social_website" json:"social_website"`
	Turbo                        float64 `db:"turbo" json:"turbo"`
	Hide                         int     `db:"hide" json:"hide"`
	Closed                       int     `db:"closed" json:"closed"`
	Blocked                      int     `db:"blocked" json:"blocked"`
	BlockedReason                string  `db:"blocked_reason" json:"blocked_reason"`
	CreatedIp                    string  `db:"created_ip" json:"created_ip"`
	CreatedAt                    string  `db:"created_at" json:"created_at"`
	// Hesaplanan alan: yalnizca arayuz kosullari icin; yetki kaniti degildir.
	IsModerator bool `json:"is_moderator"`
	IsAdmin     bool `json:"is_admin"`
}

func Model_Private_User(user_id int) *Struct_Model_Private_User {
	var s Struct_Model_Private_User
	query := "SELECT * FROM `user` WHERE id=? LIMIT 1"
	err := db.QueryRow(query, user_id).Scan(
		&s.ID,
		&s.Hash,
		&s.Name,
		&s.Nick,
		&s.Email,
		&s.Phone,
		&s.Lang,
		&s.Image,
		&s.Background,
		&s.AboutMe,
		&s.KickNick,
		&s.Ref,
		&s.Pass,
		&s.DATA2fa,
		&s.DATA2faVerify,
		&s.EmailVerify,
		&s.EmailVerifyCode,
		&s.LastSeen,
		&s.NickNameChangeTime,
		&s.DisableEmailNotification,
		&s.DisableBrowserNotification,
		&s.EnableNotificationMention,
		&s.EnableNotificationTurbo,
		&s.EnableNotificationMessage,
		&s.EnableNotificationFriendship,
		&s.EnableNotificationNews,
		&s.Status,
		&s.Badges,
		&s.EveryoneCall,
		&s.EveryoneMessage,
		&s.SocialInstagram,
		&s.SocialX,
		&s.SocialYoutube,
		&s.SocialTiktok,
		&s.SocialKick,
		&s.SocialTwitch,
		&s.SocialSteam,
		&s.SocialGithub,
		&s.SocialLinkedin,
		&s.SocialWebsite,
		&s.Turbo,
		&s.Hide,
		&s.Closed,
		&s.Blocked,
		&s.BlockedReason,
		&s.CreatedIp,
		&s.CreatedAt,
	)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("(Model_Private_User) #SQL:  ", err)
		}
		return nil
	}
	s.IsModerator, s.IsAdmin = Platform_Permissions(s.ID)
	return &s
}

// # User/Model_Public_User_From_ID
type Struct_Model_Public_User_From_ID struct {
	ID              int    `db:"id" json:"id"`
	Nick            string `db:"nick" json:"nick"`
	Name            string `db:"name" json:"name"`
	Image           string `db:"image" json:"image"`
	Background      string `db:"background" json:"background"`
	Badges          string `db:"badges" json:"badges"`
	AboutMe         string `db:"about_me" json:"about_me"`
	Blocked         int    `db:"blocked" json:"blocked"`
	BlockedReason   string `db:"blocked_reason" json:"blocked_reason"`
	SocialInstagram string `db:"social_instagram" json:"social_instagram"`
	SocialX         string `db:"social_x" json:"social_x"`
	SocialYoutube   string `db:"social_youtube" json:"social_youtube"`
	SocialTiktok    string `db:"social_tiktok" json:"social_tiktok"`
	SocialKick      string `db:"social_kick" json:"social_kick"`
	SocialTwitch    string `db:"social_twitch" json:"social_twitch"`
	SocialSteam     string `db:"social_steam" json:"social_steam"`
	SocialGithub    string `db:"social_github" json:"social_github"`
	SocialLinkedin  string `db:"social_linkedin" json:"social_linkedin"`
	SocialWebsite   string `db:"social_website" json:"social_website"`
}

func Model_Public_User_From_ID(user_id int) *Struct_Model_Public_User_From_ID {
	var s Struct_Model_Public_User_From_ID
	query := "SELECT user.`id`,`nick`,`name`,`image`,`background`,`badges`,`about_me`,`blocked`,`blocked_reason`, " +
		"`social_instagram`,`social_x`,`social_youtube`,`social_tiktok`,`social_kick`,`social_twitch`,`social_steam`,`social_github`,`social_linkedin`,`social_website` " +
		"FROM `user`  " +
		"WHERE `user`.id=? LIMIT 1"
	err := db.QueryRow(query, user_id).Scan(
		&s.ID,
		&s.Nick,
		&s.Name,
		&s.Image,
		&s.Background,
		&s.Badges,
		&s.AboutMe,
		&s.Blocked,
		&s.BlockedReason,
		&s.SocialInstagram,
		&s.SocialX,
		&s.SocialYoutube,
		&s.SocialTiktok,
		&s.SocialKick,
		&s.SocialTwitch,
		&s.SocialSteam,
		&s.SocialGithub,
		&s.SocialLinkedin,
		&s.SocialWebsite,
	)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("(Model_Public_User_From_ID) #SQL:  ", err)
		}
		return nil
	}
	return &s
}

// # User/Model_Public_User_From_Nick
type Struct_Model_Public_User_From_Nick struct {
	ID              int    `db:"id" json:"id"`
	Nick            string `db:"nick" json:"nick"`
	Name            string `db:"name" json:"name"`
	Image           string `db:"image" json:"image"`
	Badges          string `db:"badges" json:"badges"`
	Background      string `db:"background" json:"background"`
	AboutMe         string `db:"about_me" json:"about_me"`
	Blocked         int    `db:"blocked" json:"blocked"`
	BlockedReason   string `db:"blocked_reason" json:"blocked_reason"`
	SocialInstagram string `db:"social_instagram" json:"social_instagram"`
	SocialX         string `db:"social_x" json:"social_x"`
	SocialYoutube   string `db:"social_youtube" json:"social_youtube"`
	SocialTiktok    string `db:"social_tiktok" json:"social_tiktok"`
	SocialKick      string `db:"social_kick" json:"social_kick"`
	SocialTwitch    string `db:"social_twitch" json:"social_twitch"`
	SocialSteam     string `db:"social_steam" json:"social_steam"`
	SocialGithub    string `db:"social_github" json:"social_github"`
	SocialLinkedin  string `db:"social_linkedin" json:"social_linkedin"`
	SocialWebsite   string `db:"social_website" json:"social_website"`
}

func Model_Public_User_From_Nick(user_nick string) *Struct_Model_Public_User_From_Nick {
	var s Struct_Model_Public_User_From_Nick
	query := "SELECT user.`id`,`nick`,`name`,`image`,`badges`,`background`,`about_me`,`blocked`,`blocked_reason`, " +
		"`social_instagram`,`social_x`,`social_youtube`,`social_tiktok`,`social_kick`,`social_twitch`,`social_steam`,`social_github`,`social_linkedin`,`social_website` " +
		"FROM `user`  " +
		"WHERE `user`.nick=? LIMIT 1"
	err := db.QueryRow(query, user_nick).Scan(
		&s.ID,
		&s.Nick,
		&s.Name,
		&s.Image,
		&s.Badges,
		&s.Background,
		&s.AboutMe,
		&s.Blocked,
		&s.BlockedReason,
		&s.SocialInstagram,
		&s.SocialX,
		&s.SocialYoutube,
		&s.SocialTiktok,
		&s.SocialKick,
		&s.SocialTwitch,
		&s.SocialSteam,
		&s.SocialGithub,
		&s.SocialLinkedin,
		&s.SocialWebsite,
	)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("(Model_Public_User_From_Nick) #SQL:  ", err)
		}
		return nil
	}
	return &s
}

// # User/Route_User_2FA_Get
func Route_User_2FA_Get(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}
	user := Model_Private_User(user_id)
	if len(user.DATA2fa) < 1 {
		key, err := totp.Generate(totp.GenerateOpts{
			Issuer:      "Topluyo",
			AccountName: user.Email,
		})
		if err != nil {
			return Error(nil, "system error")
		}
		db.Exec("UPDATE `user` SET `2fa`=? WHERE `id`=?", key.Secret(), user_id)
		return Success(key.Secret())
		//fmt.Println("Secret:", key.Secret())          // store in DB
		//fmt.Println("Auth URL:", key.URL())           // QR code link
	}

	return Success(user.DATA2fa)
}

// # User/Route_User_2FA_Verify
func Verify2FACode(secret string, verifyCode string) bool {
	return totp.Validate(verifyCode, secret)
}

func Route_User_2FA_Verify(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}
	user := Model_Private_User(user_id)

	if len(user.DATA2fa) == 0 {
		return Error(nil)
	}

	code := String(param, "code")

	response := Verify2FACode(user.DATA2fa, code)

	if response == true {
		db.Exec("UPDATE `user` SET `2fa_verify`=1 WHERE `id`=?", user_id)
		defer Signal(0, 0, user_id, ">user.2fa_verify 1")
		return Success(response)
	} else {
		return Error(nil)
	}

}

// # User/Route_User_Auth
func Route_User_Auth(r *http.Request, param map[string]interface{}) Response {
	email := NormalizeEmail(String(param, "email"))
	email_is_used := SelectInt("SELECT COUNT(*) FROM `user` WHERE `email`=?", email)
	if email_is_used > 0 {
		return Route_User_Login(r, param)
	} else {
		return Route_User_Register(r, param)
	}
}

// # User/Route_User_Block
func Route_User_Block(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}

	target_user_id := Int(param, "user_id")
	if target_user_id < 1 {
		return Error(nil, "user not found")
	}

	if user_id == target_user_id {
		return Error(nil, "system error")
	}

	target_user := SelectInt("SELECT `id` FROM `user` WHERE `id`=?", target_user_id)
	if target_user == 0 {
		return Error(nil, "user not found")
	}

	response := Insert("INSERT INTO `block` (`user_id`,`target_id`) VALUES (?,?)", user_id, target_user_id)

	// Remove FriendShips
	Delete("DELETE FROM `follow` WHERE (source_id=? AND target_id=?) OR (target_id=? AND source_id=?)", user_id, target_user_id, user_id, target_user_id)
	defer Signal(0, 0, user_id, "-friends."+IntegerToString(target_user_id))
	defer Signal(0, 0, target_user_id, "-friends."+IntegerToString(user_id))

	defer Signal(0, 0, user_id, "?blocked /!api/user/blocked/users {} idfy")
	return Success(response, "user blocked")
}

// # User/Route_User_Blocked_Users
func Route_User_Blocked_Users(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}
	return Success(List_User_BlockedList(user_id))
}

// # User/Route_User_Devices
func Route_User_Devices(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}
	list := List_User_Devices(user_id, Func_Client_Key(r))
	//! Bağlı Cihazın Nereden Bağlandığını belirt daha sonrasında

	return Success(list)
}

// # User/Route_User_Friends
func Route_User_Friends(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}

	return Success(List_User_Friends(user_id), "friends")
}

// # User/Route_User_Groups
func Route_User_Groups(r *http.Request, param map[string]interface{}) Response {
	owner_id := Int(param, "owner_id")
	if owner_id > 0 {
		return Success(List_Group_From_User_Owner(owner_id))
	}

	id := Func_User_ID(r)
	if id > 0 {
		return Success(List_Group_From_User_Owner(id))
	}
	return Error(nil, "user not logined")
}

// # User/Route_User_ID
func Route_User_ID(r *http.Request, param interface{}) Response {
	return Success(Func_User_ID(r))
}

// # User/Route_User_Info
func Route_User_Info(r *http.Request, param map[string]interface{}) Response {
	param_user_id := Int(param, "id", 0)
	if param_user_id != 0 {
		user := Model_Public_User_From_ID(param_user_id)
		if user == nil {
			return Error(nil, "user not found")
		}
		return Success(user, "users."+IntegerToString(user.ID))
	}

	param_user_nick := String(param, "nick", "")
	if param_user_nick != "" {
		user := Model_Public_User_From_Nick(param_user_nick)
		if user == nil {
			return Error(nil, "user not found")
		}
		return Success(user, "users."+IntegerToString(user.ID))
	}

	user_id := Func_User_ID(r)
	if user_id > 0 {
		response_user := Model_Private_User(user_id)
		response_user.DATA2fa = ""
		return Success(response_user, "user")
	}
	return Error(nil, "user not logined")
}

// # User/Route_User_Lang_Set
func Route_User_Lang_Set(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}
	lang := String(param, "lang")
	go Update("UPDATE `user` SET `lang`=? WHERE `id`=?", lang, user_id)
	go Signal(0, 0, user_id, "=user.lang "+ToJson(lang))
	return Success(1)
}

// # User/Route_User_List
func Route_User_List(r *http.Request, param map[string]interface{}) Response {
	user_ids := FixIntList(String(param, "user_ids"))
	items := List_Users(user_ids)
	return Success(items)
}

// # User/Route_User_Login
func Route_User_Login(r *http.Request, param map[string]interface{}) Response {
	email := NormalizeEmail(String(param, "email"))
	pass := String(param, "pass")
	if Limiter("user/login/"+email, 0, 5, 600) && Limiter("user/login", Func_User_ID(r), 2, 10) && Limiter("user/login", Func_User_ID(r), 10, 600) {
		var id int
		var blocked int
		var email_verify int
		var stored_pass string
		db.QueryRow("SELECT `id`,`pass`,`blocked`,`email_verify` FROM `user` WHERE `email`=? LIMIT 1", email).Scan(&id, &stored_pass, &blocked, &email_verify)
		if id == 0 || verify_user_pass(stored_pass, pass) == false {
			return Error(nil, "incorrect password")
		}
		if user_pass_is_legacy(stored_pass) {
			// Basarili girisde eski ozet tam bcrypt'e yukseltilir
			if upgraded := hash_user_pass(pass); upgraded != "" {
				Update("UPDATE `user` SET `pass`=? WHERE `id`=?", upgraded, id)
			}
		}
		if blocked != 0 {
			return Error(nil, "you are blocked")
		}
		if email_verify == 0 {
			return Error(nil, "your email not verified")
		}
		token := login(r, id)
		return Success(token, "login success")
	} else {
		return Error(nil, "rate limit error")
	}
}

func login(r *http.Request, userID int) string {

	loginTime := 86400 * 365
	token := generate_session_hash(userID)
	createdAt := time.Now().Unix()
	expire := createdAt + int64(loginTime)

	// Get IP
	ip := Func_User_IP_Address(r)

	// Get User-Agent
	agent := r.UserAgent()
	if agent == "" {
		agent = "unknown"
	}

	// Detect browser
	browser := "Unknown"
	switch {
	case strings.Contains(agent, "Brave"):
		browser = "Brave"
	case strings.Contains(agent, "Chrome") && !strings.Contains(agent, "Edg"):
		browser = "Chrome"
	case strings.Contains(agent, "Firefox"):
		browser = "Firefox"
	case strings.Contains(agent, "Safari") && !strings.Contains(agent, "Chrome"):
		browser = "Safari"
	case strings.Contains(agent, "Edg"):
		browser = "Edge"
	case strings.Contains(agent, "OPR") || strings.Contains(agent, "Opera"):
		browser = "Opera"
	}

	// Detect OS
	os := "Unknown"
	switch {
	case strings.Contains(agent, "Windows NT"):
		os = "Windows"
	case strings.Contains(agent, "Mac OS X"):
		os = "macOS"
	case strings.Contains(agent, "Linux"):
		os = "Linux"
	case strings.Contains(agent, "Android"):
		os = "Android"
	case strings.Contains(agent, "iPhone"), strings.Contains(agent, "iPad"):
		os = "iOS"
	}

	info, _ := json.Marshal(map[string]string{
		"browser": browser,
		"os":      os,
	})

	db.Exec(`
      INSERT INTO session (user_id, token, ip, info, created_at, expire)
      VALUES (?, ?, ?, ?, ?, ?)
  `, userID, token, ip, string(info), createdAt, expire)

	return token
}

// # User/Route_User_Logout
func Route_User_Logout(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)

	// Cihaz listesinden çıkış: yalnızca kendi oturumları üzerinde işlem yapılabilir
	device_id := Int(param, "device_id")
	if device_id > 0 {
		Delete("DELETE FROM `session` WHERE `id`=? AND `user_id`=?", device_id, user_id)
		return Success(1, "logged out of the device")
	}

	other := String(param, "other")
	if other != "" {
		count := Delete("DELETE FROM `session` WHERE `token` != ? AND `user_id`=?", other, user_id)
		return Success(count, "logged out of other the device")
	}

	// Cihaz listesinden "diğer cihazları kapat": verilen oturum hariç hepsi
	other_id := Int(param, "other_id")
	if other_id > 0 {
		count := Delete("DELETE FROM `session` WHERE `id` != ? AND `user_id`=?", other_id, user_id)
		return Success(count, "logged out of other the device")
	}

	token := String(param, "token")

	if token == "" {
		token = Func_Client_Key(r)
		Delete("DELETE FROM `session` WHERE `token` = ? AND `user_id`=?", token, user_id)
		return Success(1, "logged out of the device")
	} else {
		// 64 hex (yeni) ve 128 hex (eski) oturum belirtecleri kabul edilir.
		if !isSessionToken(token) {
			return Error(0, "user not found")
		}
		Delete("DELETE FROM `session` WHERE `token` = ? AND `user_id`=?", token, user_id)
		return Success(1, "logged out of the device")
	}

}

// # User/Route_User_Notification_Info
func Route_User_Notification_Info(r *http.Request, param map[string]interface{}) Response {
	//user_id := Func_User_ID(r)
	token := Func_Client_Key(r)
	if token == "" {
		return Error(nil, "user not logined")
	}
	push_endpoint := SelectString("SELECT `push_endpoint` FROM `session` WHERE `token`=? LIMIT 1", token)
	if push_endpoint == "" {
		return Success(map[string]string{"notification": "off"})
	} else {
		return Success(map[string]string{"notification": "on"})
	}
}

// # User/Route_User_Notification_Set
func Route_User_Notification_Set(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}

	mention := Int(param, "mention")
	message := Int(param, "message")
	turbo := Int(param, "turbo")
	friendship := Int(param, "friendship")
	news := Int(param, "news")

	Update("UPDATE `user` SET enable_notification_mention = ?,enable_notification_message = ?,enable_notification_turbo = ?,enable_notification_friendship = ?,enable_notification_news = ? WHERE id=?",
		mention, message, turbo, friendship, news, user_id)

	signal := "=user.enable_notification_mention " + ToString(mention)
	signal += "\n=user.enable_notification_message " + ToString(message)
	signal += "\n=user.enable_notification_turbo " + ToString(turbo)
	signal += "\n=user.enable_notification_friendship " + ToString(friendship)
	signal += "\n=user.enable_notification_news " + ToString(news)

	go Signal(0, 0, user_id, signal)

	return Success(1, "notification settings updated")
}

// # User/Route_User_Pass
func Route_User_Pass(r *http.Request, param map[string]interface{}) Response {
	code := String(param, "code")
	user_id := SelectInt("SELECT user_id FROM `pass_user` WHERE code=? AND TIMESTAMPDIFF(HOUR, created_at, NOW()) < 24", code)
	if user_id < 1 {
		return Error(nil, "code not found")
	}

	go Delete("DELETE FROM `pass_user` WHERE user_id=?", user_id)
	go Delete("DELETE FROM `pass_user` WHERE TIMESTAMPDIFF(HOUR, created_at, NOW()) > 24")

	token := login(r, user_id)
	return Success(token, "login success")
}

// # User/Route_User_QR_Get
func Route_User_QR_Get(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)
	private_key := String(param, "private_key")
	if len(private_key) < 64 {
		return Error(nil, "private key length must be great then 64 ")
	}
	public_key := random_hex(64)

	Delete("DELETE FROM `login_qr` WHERE created_at < (NOW() - INTERVAL 10 SECOND)")

	client_id := SelectInt("SELECT `client_id` FROM `login_qr` WHERE `private_key`=? AND `user_id`=?", private_key, user_id)

	if client_id != 0 {
		client_key := login(r, client_id)
		defer Delete("DELETE FROM `login_qr` WHERE `private_key`=? AND `user_id`=?", private_key, user_id)
		return Success(map[string]interface{}{
			"client_key": client_key,
		}, "login success")
	}

	response := Update("REPLACE INTO `login_qr` (`user_id`,`public_key`,`private_key`) VALUES(?,?,?)",
		user_id, public_key, private_key)

	if response > 0 {
		return Success(map[string]interface{}{
			"public_key": public_key,
		})
	}
	return Error(nil, "system error")
}

// # User/Route_User_QR_Set
func Route_User_QR_Set(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)
	public_key := String(param, "public_key")
	if len(public_key) < 64 {
		return Error(nil, "public key length must be great then 64 ")
	}

	request_id := SelectInt("SELECT `user_id` FROM `login_qr` WHERE `public_key`=? AND `public_key`!=''", public_key)

	if request_id > 0 && user_id < 0 {
		client_key := login(r, request_id)
		return Success(map[string]interface{}{
			"client_key": client_key,
		}, "login success")
	}
	if request_id < 0 && user_id > 0 {
		//Cihaza oturum açtır
		Update("UPDATE `login_qr` SET client_id=? WHERE `public_key`=? AND `public_key`!=''", user_id, public_key)
		return Success(nil, "will login")
	}

	return Error(nil, "system error")

}

// -- email_list kuyruğu ve şema uyumluluğu -------------------------

// Table_Has_Column: kolon varlığını information_schema'dan bir kez okur.
// Migration uygulanmamış kurulumlarda kodun geriye uyumlu çalışmasını sağlar.
var tableColumnsMu sync.Mutex
var tableColumnsCache = map[string]map[string]bool{}

func Table_Has_Column(table, column string) bool {
	tableColumnsMu.Lock()
	defer tableColumnsMu.Unlock()

	columns, ok := tableColumnsCache[table]
	if !ok {
		columns = map[string]bool{}
		if db != nil {
			rows, err := db.Query("SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=?", table)
			if err != nil {
				return false // geçici hata: önbelleğe yazma, sonra tekrar dene
			}
			for rows.Next() {
				var name string
				if rows.Scan(&name) == nil {
					columns[name] = true
				}
			}
			rows.Close()
		}
		tableColumnsCache[table] = columns
	}
	return columns[column]
}

func User_Has_Column(column string) bool      { return Table_Has_Column("user", column) }
func EmailList_Has_Column(column string) bool { return Table_Has_Column("email_list", column) }

// email_list `status` değerleri.
const (
	Email_Status_Queued = 0
	Email_Status_Sent   = 1
	Email_Status_Failed = 2
)

// EmailQueue_Insert: e-postayı kuyruğa ekler ve kayıt id'sini döndürür.
// Şema eskiyse (`from`, durum kolonları yok) yalnızca ortak kolonlara yazar.
func EmailQueue_Insert(address, subject, body, sender string) int {
	if EmailList_Has_Column("sender") {
		if EmailList_Has_Column("status") {
			return Insert("INSERT INTO `email_list` (`sender`,`address`,`subject`,`body`,`status`,`attempts`) VALUES(?,?,?,?,?,?)",
				sender, address, subject, body, Email_Status_Queued, 0)
		}
		return Insert("INSERT INTO `email_list` (`sender`,`address`,`subject`,`body`) VALUES(?,?,?,?)",
			sender, address, subject, body)
	}
	// `from` ayrılmış sözcük: her zaman backtick ile.
	return Insert("INSERT INTO `email_list` (`from`,`address`,`subject`,`body`) VALUES(?,?,?,?)",
		sender, address, subject, body)
}

// EmailQueue_MarkSent: gönderici servis başarılı gönderimden sonra çağırır.
func EmailQueue_MarkSent(id int) int {
	if !EmailList_Has_Column("status") {
		return 0
	}
	return Update("UPDATE `email_list` SET `status`=?, `sent_at`=NOW(), `attempts`=`attempts`+1, `error`='' WHERE `id`=?",
		Email_Status_Sent, id)
}

// EmailQueue_MarkFailed: gönderim hatasında deneme sayısını artırır ve hata
// metnini (en fazla 500 karakter) saklar.
func EmailQueue_MarkFailed(id int, errText string) int {
	if !EmailList_Has_Column("status") {
		return 0
	}
	if len(errText) > 500 {
		errText = errText[:500]
	}
	return Update("UPDATE `email_list` SET `status`=?, `attempts`=`attempts`+1, `error`=? WHERE `id`=?",
		Email_Status_Failed, errText, id)
}

// # User/Route_User_Register
func Route_User_Register(r *http.Request, param map[string]interface{}) Response {

	user_id := Func_User_ID(r)
	if user_id > 0 {
		return Error(nil, "you are logined already")
	}

	email := String(param, "email")
	email = NormalizeEmail(email)
	email = CorrectEmail(email)
	if email == "" {
		return Error(email, "this is not a valid email address")
	}

	if IsAcceptableEmail(email) == false {
		return Error(email, "this mail address not accept")
	}

	email_is_used := SelectInt("SELECT COUNT(*) FROM `user` WHERE `email`=?", email)
	if email_is_used > 0 {
		return Error(email, "this email address is being used by another user")
	}

	password := strings.TrimSpace(String(param, "pass"))
	if len(password) < 8 {
		return Error(nil, "password must be at least 8 characters long")
	}
	if HasCharacter(password) == false {
		return Error(nil, "the password must have at least one character")
	}
	if HasSpecialCharacter(password) == false {
		return Error(nil, "the password must contain at least one special character")
	}

	ip := Func_User_IP_Address(r)
	is_registered_by_this_ip := SelectInt("SELECT COUNT(*) FROM `user` WHERE `user`.`created_ip`=? AND `user`.`created_at` >= NOW() - INTERVAL 1 DAY", ip)
	if is_registered_by_this_ip > 0 {
		return Error(nil, "another user has registered with this IP address")
	}

	ref := Int(param, "ref")
	nick := strings.TrimSpace(String(param, "nick"))
	if nick != "" {
		nick = Nickify(nick)
		if SelectInt("SELECT COUNT(*) FROM `user` WHERE `nick`=?", nick) > 0 {
			return Error(nick, "nick name already taken from another user")
		}
	} else {
		nick = "u" + random_hex(16)
	}
	verify_code, verify_hash := User_Verify_Code()
	user_pass := hash_user_pass(password)
	name := strings.TrimSpace(String(param, "name"))
	if name == "" {
		name = RandomUsername()
	}

	// email_verify_code'da düz metin değil sha256 özeti saklanır. Expire ve
	// sent_at kolonları yalnızca migration uygulanmışsa yazılır (geriye uyum).
	columns := []string{"`hash`", "`nick`", "`name`", "`email`", "`pass`", "`email_verify_code`", "`ref`", "`created_ip`"}
	values := []string{"?", "?", "?", "?", "?", "?", "?", "?"}
	args := []interface{}{random_hex(8), nick, name, email, user_pass, verify_hash, ref, ip}
	now := time.Now().Unix()
	if User_Has_Column("email_verify_expire") {
		columns = append(columns, "`email_verify_expire`")
		values = append(values, "?")
		args = append(args, now+86400)
	}
	if User_Has_Column("email_verify_sent_at") {
		columns = append(columns, "`email_verify_sent_at`")
		values = append(values, "?")
		args = append(args, now)
	}

	id := Insert("INSERT INTO `user` ("+strings.Join(columns, ",")+") VALUES ("+strings.Join(values, ",")+")", args...)

	if id > 0 {
		if User_Verify_Email(email, name, verify_code) {
			return Success(nil, "email sended")
		}
		return Error(nil, "system error")
	}
	return Error(nil, "system error")
}

func CorrectEmail(email string) string {
	email = strings.TrimSpace(email)
	if email == "" {
		return ""
	}
	if _, err := mail.ParseAddress(email); err != nil {
		return ""
	}
	parts := strings.Split(email, "@")
	if len(parts) != 2 {
		return ""
	}
	domain := parts[1]
	if len(domain) == 0 || strings.HasPrefix(domain, ".") || strings.HasSuffix(domain, ".") {
		return ""
	}
	if !strings.Contains(domain, ".") || strings.Contains(domain, "..") {
		return ""
	}
	return email
}

// acceptableDomains hızlı kontrol için map'e alındı
var acceptableDomains = map[string]struct{}{
	"gmail.com":       {},
	"yahoo.com":       {},
	"outlook.com":     {},
	"hotmail.com":     {},
	"icloud.com":      {},
	"mail.yandex.com": {},
	"mail.ru":         {},
	"gmx.com":         {},
	"topluyo.com":     {},
	"proton.me":       {},
	"hazalhost.com":   {},
}

// IsAcceptableEmail returns true if email ends with an allowed domain
func IsAcceptableEmail(email string) bool {
	email = strings.TrimSpace(email)
	if email == "" {
		return false
	}

	at := strings.LastIndex(email, "@")
	if at < 0 || at == len(email)-1 {
		return false
	}

	domain := strings.ToLower(email[at+1:])
	_, ok := acceptableDomains[domain]
	return ok
}

// normalizeDomains nokta kaldırılacak servisler
var normalizeDomains = map[string]struct{}{
	"gmail.com":      {},
	"googlemail.com": {},
}

// NormalizeEmail email adresini normalize eder
func NormalizeEmail(email string) string {
	email = strings.TrimSpace(email)
	parts := strings.Split(email, "@")
	if len(parts) != 2 {
		return strings.ToLower(email) // Geçersiz formatta sadece küçült
	}

	local := parts[0]
	domain := strings.ToLower(parts[1])

	if _, ok := normalizeDomains[domain]; ok {
		local = strings.ReplaceAll(local, ".", "") // Gmail için noktaları kaldır
	}

	return local + "@" + domain
}

func HasCharacter(password string) bool {
	for _, ch := range password {
		if unicode.IsLetter(ch) {
			return true
		}
	}
	return false
}

func HasSpecialCharacter(s string) bool {
	for _, ch := range s {
		if !unicode.IsLetter(ch) && !unicode.IsNumber(ch) {
			return true
		}
	}
	return false
}

func RandomUsername() string {
	rand.Seed(time.Now().UnixNano())

	firstWords := []string{"Zeki", "Analitik", "Enerjik", "Yenilikçi", "Pratik", "Dinamik"}
	secondWords := []string{"Aslan", "Bozkurt", "Kaplan", "Atmaca", "Bora", "Yıldırım", "Akıncı", "Şahin", "Kartal"}
	thirdWords := []string{"Parçası", "Yavrusu", "Neferi"}

	first := firstWords[rand.Intn(len(firstWords))]
	second := secondWords[rand.Intn(len(secondWords))]
	third := thirdWords[rand.Intn(len(thirdWords))]

	return first + " " + second + " " + third
}

// User_Verify_Code: e-postaya gönderilen ham kod ve DB'de saklanacak özeti.
func User_Verify_Code() (code, hash string) {
	code = "verify" + random_hex(32)
	return code, sha256_hex(code)
}

// User_Verify_Email: doğrulama bağlantısını e-posta kuyruğuna ekler.
func User_Verify_Email(email, name, code string) bool {
	email_subject := name + " topluyo'ya hoşgeldin =)"
	email_link := "https://topluyo.com/~auth/?action=verify-email-code&code=" + code
	email_body := email_subject + "Aktivasyon kodun: " + email_link
	return EmailQueue_Insert(email, email_subject, email_body, "topluyo.com ekibi =)") > 0
}

// User_Verify_Send: yeni kodu hash olarak saklar (varsa süre/zaman kolonlarıyla)
// ve e-postayı yeniden gönderir. Süre kolonları migration öncesi yoksa atlanır.
func User_Verify_Send(userID int, email, name, code string) bool {
	sets := []string{"`email_verify_code`=?"}
	args := []interface{}{sha256_hex(code)}
	now := time.Now().Unix()
	if User_Has_Column("email_verify_expire") {
		sets = append(sets, "`email_verify_expire`=?")
		args = append(args, now+86400)
	}
	if User_Has_Column("email_verify_sent_at") {
		sets = append(sets, "`email_verify_sent_at`=?")
		args = append(args, now)
	}
	args = append(args, userID)
	if Update("UPDATE `user` SET "+strings.Join(sets, ", ")+" WHERE `id`=?", args...) != 1 {
		return false
	}
	return User_Verify_Email(email, name, code)
}

// # User/Route_User_Register_Verify
func Route_User_Register_Verify(r *http.Request, param map[string]interface{}) Response {

	code := strings.TrimSpace(String(param, "code"))
	if code == "" || len(code) > 128 {
		return Error(nil, "verify code is not working")
	}

	// Yeni kayıtlarda kod sha256 özeti olarak saklanır. Migration öncesi düz
	// metin kayıtlar için ikinci sorgu geriye uyumluluk sağlar.
	stored := sha256_hex(code)
	var user_id int
	err := db.QueryRow("SELECT `id` FROM `user` WHERE `email_verify_code`=? LIMIT 1", stored).Scan(&user_id)
	if err == sql.ErrNoRows {
		stored = code
		err = db.QueryRow("SELECT `id` FROM `user` WHERE `email_verify_code`=? LIMIT 1", stored).Scan(&user_id)
	}
	if err != nil || user_id == 0 {
		return Error(nil, "verify code is not working")
	}

	if User_Has_Column("email_verify_expire") {
		var expire int
		if db.QueryRow("SELECT `email_verify_expire` FROM `user` WHERE `id`=?", user_id).Scan(&expire) == nil &&
			expire > 0 && time.Now().Unix() > int64(expire) {
			Update("UPDATE `user` SET `email_verify_code`='' WHERE `id`=? AND `email_verify_code`=?", user_id, stored)
			return Error(nil, "verify code expired")
		}
	}

	// Tek kullanımlık tüketim: koşul tutmazsa RowsAffected 0 olur ve eşzamanlı
	// ikinci istek giriş yapamaz.
	if Update("UPDATE `user` SET `email_verify_code`='', `email_verify`=1 WHERE `id`=? AND `email_verify_code`=?", user_id, stored) != 1 {
		return Error(nil, "verify code is not working")
	}

	token := login(r, user_id)

	return Success(token, "success")
}

// # User/Route_User_Register_Resend
func Route_User_Register_Resend(r *http.Request, param map[string]interface{}) Response {
	email := NormalizeEmail(String(param, "email"))
	email = CorrectEmail(email)
	if email == "" {
		return Error(email, "this is not a valid email address")
	}

	// Hız sınırı: aynı e-posta 3/10 dk, aynı IP 5/10 dk.
	ip := Func_User_IP_Address(r)
	if !Limiter("user/register/resend/"+email, 0, 3, 600) || !Limiter("user/register/resend/ip/"+ip, 0, 5, 600) {
		return Error(nil, "rate limit error")
	}

	var id, verified int
	var name string
	db.QueryRow("SELECT `id`,`email_verify`,`name` FROM `user` WHERE `email`=? LIMIT 1", email).Scan(&id, &verified, &name)
	if id == 0 || verified != 0 {
		// Hesap varlığını sızdırmamak için başarılı görün.
		return Success(nil, "if this email needs verification, a new link was sent")
	}

	code, _ := User_Verify_Code()
	if !User_Verify_Send(id, email, name, code) {
		return Error(nil, "system error")
	}
	return Success(nil, "email sended")
}

// # User/Route_User_Set_Privacy
func Route_User_Set_Privacy(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}
	everyone_call := Int(param, "everyone_call")
	everyone_message := Int(param, "everyone_message")

	Update("UPDATE `user` SET `everyone_call`=?, `everyone_message`=? WHERE `id`=?",
		everyone_call, everyone_message, user_id)

	return Success(1)
}

// # User/Route_User_Set_Profile
func Route_User_Set_Profile(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}

	image := String(param, "image")
	name := strings.TrimSpace(String(param, "name"))
	nick := Nickify(String(param, "nick"))
	about_me := String(param, "about_me")
	about_me = substring(about_me, 0, 4096)

	error_messages := ""
	//signal_message := ""

	user := Model_Private_User(user_id)

	//@ NAME
	if user.Name != name {
		if len(name) < 4 {
			error_messages += "username length must be at least 4 characters;;"
		} else {
			if Update("UPDATE `user` SET `name`=? WHERE `id`=?", name, user_id) != 0 {
				//signal_message += ">=member." + IntegerToString(user_id) + ".name " + ToString(name) + "\n"
			} else {
				error_messages += "user name change error;;"
			}
		}
	}

	//@ NICK
	if user.Nick != nick {
		if len(nick) < 5 {
			error_messages += "usernick length must be at least 4 characters;;"
		} else if strings.HasPrefix(nick, "topluyo") || strings.HasSuffix(nick, "topluyo") {
			error_messages += "usernick can not starts with or ends with topluyo;;"
		} else {
			if user.NickNameChangeTime+1296000 < int(time.Now().Unix()) {
				// Nick Değiştirilebilir
				if SelectInt("SELECT `id` FROM `user` WHERE `nick`=? LIMIT 1", nick) == 0 {
					result := Update("UPDATE `user` SET `nick`=?, `nick_name_change_time`=? WHERE id=?", nick, int(time.Now().Unix()), user_id)
					if result == 0 {
						error_messages += "nick name change error;;"
					} else {
						Add_NickNameLog(user.Nick, nick, user_id)
						//signal_message += ">=member."+IntegerToString(user_id)+".nick " + ToJson(u.Nick) +"\n"
					}
				} else {
					error_messages += "nick name already taken from another user;;"
				}
			} else {
				error_messages += "nick name change time error;;"
			}
		}
	}

	//@ ABOUT_ME
	if user.AboutMe != about_me {
		if Update("UPDATE `user` SET about_me=? WHERE `id`=?", about_me, user_id) == 0 {
			error_messages += "about me change error;;"
		} else {
			//signal_message += ">=member."+IntegerToString(user_id)+".about_me " + ToJson(u.AboutMe) +"\n"
		}
	}

	//@ BACKGROUND (afis/banner)
	background := String(param, "background")
	if user.Background != background {
		if background != "" && !Is_Uploaded_Image_URL(background) {
			error_messages += "background upload error;;"
		} else {
			if Update("UPDATE `user` SET `background`=? WHERE `id`=?", background, user_id) == 0 {
				error_messages += "background change error;;"
			}
		}
	}

	//@ IMAGE
	if user.Image != image {
		if !Is_Uploaded_Image_URL(image) {
			error_messages += "image upload error;;"
		} else {
			if Update("UPDATE `user` SET `image`=? WHERE `id`=?", image, user_id) == 0 {
				error_messages += "image change error;;"
			} else {
				//signal += ">=member."+IntegerToString(user_id)+".image " + ToJson(u.Image) +"\n"
			}
		}
	}

	group_ids_string := SelectString("SELECT IFNULL(GROUP_CONCAT(`group_id` SEPARATOR ','),'') FROM `member` WHERE `user_id`=?", user_id)
	group_ids := SplitInt(group_ids_string)
	u := Model_Public_User_From_ID(user_id)

	signal := ">=member." + IntegerToString(user_id) + ".name \"" + u.Name + "\"\n"
	signal += ">=member." + IntegerToString(user_id) + ".nick \"" + u.Nick + "\"\n"
	signal += ">=member." + IntegerToString(user_id) + ".image \"" + u.Image + "\"\n"
	signal += ">=member." + IntegerToString(user_id) + ".about_me " + ToJson(u.AboutMe) + "\n"

	for _, gid := range group_ids {
		go Signal(gid, 0, 0, signal)
	}

	if error_messages != "" {
		return Error(Model_Private_User(user_id), error_messages)
	} else {
		return Success(Model_Private_User(user_id), "user profile changed")
	}
}

// # User/Route_User_Set_Slide
func Route_User_Set_Slide(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}

	app_id := Int(param, "app_id")
	app := Get_App(app_id)

	if app == nil {
		return Error(nil, "app not found")
	}

	if app.AppTypeID != 13 {
		return Error(nil, "app is not slide")
	}

	if app.Price != 0 {
		return Error(nil, "bu kodu henüz yazmadık!")
	}

	id := Insert("REPLACE INTO `app_library` (user_id,app_id) VALUES(?,?)", user_id, app_id)
	list := List_Market(-1, app_id, "", 0, -1, "", 1)
	if len(list) == 1 {
		var app Struct_List_Market = list[0]
		defer Signal(0, 0, user_id, ">$app_library."+ToString(app_id)+" "+ToJson(app))
	}

	code := app.Css
	Update("UPDATE `user` SET `background`=? WHERE `id`=?", code, user_id)

	return Success(id, "app added into library")
}

// # User/Route_User_Set_Socials
func Route_User_Set_Socials(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}

	social_instagram := String(param, "social_instagram")
	social_x := String(param, "social_x")
	social_youtube := String(param, "social_youtube")
	social_tiktok := String(param, "social_tiktok")
	social_kick := String(param, "social_kick")
	social_twitch := String(param, "social_twitch")
	social_steam := String(param, "social_steam")
	social_github := String(param, "social_github")
	social_linkedin := String(param, "social_linkedin")
	social_website := String(param, "social_website")

	db.Exec("UPDATE `user` SET `social_instagram`=?,`social_x`=?,`social_youtube`=?,`social_tiktok`=?,`social_kick`=?,`social_twitch`=?,`social_steam`=?,`social_github`=?,`social_linkedin`=?,`social_website`=? WHERE `id`=?",
		social_instagram, social_x, social_youtube, social_tiktok, social_kick, social_twitch, social_steam, social_github, social_linkedin, social_website, user_id)

	return Success(1, "success")
}

// # User/Route_User_UnBlock
func Route_User_UnBlock(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}

	target_user_id := Int(param, "user_id")
	if target_user_id < 1 {
		return Error(nil, "user not found")
	}

	response := Delete("DELETE FROM `block` WHERE `user_id`=? AND `target_id`=?", user_id, target_user_id)

	Signal(0, 0, user_id, "-blocked."+IntegerToString(target_user_id))
	return Success(response, "user unblocked")
}

// # User/Route_User_Waiting_List
func Route_User_Waiting_List(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}
	return Success(List_User_Waiting_List(user_id))
}

// # User/UserID_From_Nick
func UserID_From_Nick(nick string) int {
	var user_id int
	db.QueryRow("SELECT `id` FROM `user` WHERE `nick`=?", nick).Scan(&user_id)
	return user_id
}

// # _Utils/Argument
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
		return text
	}
	padding := (width - len(text)) / 2
	return strings.Repeat(" ", padding) +
		text +
		strings.Repeat(" ", width-len(text)-padding)
}

func table(name string) {
	write("╔════════════════════════════════════════════════╗")
	write("║" + center(name) + "║")
	write("╚════════════════════════════════════════════════╝")
}

func row(name string) {
	write("┌────────────────────────────────────────────────┐")
	write("│" + center(name) + "│")
	write("└────────────────────────────────────────────────┘")
}

// # _Utils/Bot
func Bot(action string, group_id int, channel_id int, post_id int, user_id int, source_id int, message string) int {

	message = url.QueryEscape(message)
	action = url.QueryEscape(action)

	url := fmt.Sprintf("http://127.0.0.1:33300/!message?action=%s&group_id=%d&channel_id=%d&post_id=%d&user_id=%d&source_id=%d&message=%s",
		action, group_id, channel_id, post_id, user_id, source_id, message)

	resp, err := http.Get(url)
	if err != nil {
		fmt.Println("Error sending bot message:", err)
		return 0
	}
	defer resp.Body.Close()
	return 1
}

// # _Utils/Crypt
// Encrypt encrypts data with password using AES-256-CBC with checksum
func Encrypt(data, password string) (string, error) {
	// Create password hash using SHA256
	hasher := sha256.New()
	hasher.Write([]byte(password))
	passwordHash := hasher.Sum(nil)

	// Create 16-byte zero IV
	iv := make([]byte, 16)

	// Create checksum (first 4 characters of MD5 hash)
	md5Hasher := md5.New()
	md5Hasher.Write([]byte(data))
	checksum := hex.EncodeToString(md5Hasher.Sum(nil))[:4]
	dataWithChecksum := checksum + data

	// Create AES cipher
	block, err := aes.NewCipher(passwordHash)
	if err != nil {
		return "", err
	}

	// Pad data to be multiple of block size
	dataBytes := []byte(dataWithChecksum)
	padding := aes.BlockSize - len(dataBytes)%aes.BlockSize
	for i := 0; i < padding; i++ {
		dataBytes = append(dataBytes, byte(padding))
	}

	// Create CBC mode
	mode := cipher.NewCBCEncrypter(block, iv)

	// Encrypt
	encrypted := make([]byte, len(dataBytes))
	mode.CryptBlocks(encrypted, dataBytes)

	// Return base64 encoded result
	return base64.StdEncoding.EncodeToString(encrypted), nil
}

// Decrypt decrypts data with password using AES-256-CBC with checksum verification
func Decrypt(data, password string) (string, error) {
	// Create password hash using SHA256
	hasher := sha256.New()
	hasher.Write([]byte(password))
	passwordHash := hasher.Sum(nil)

	// Create 16-byte zero IV
	iv := make([]byte, 16)

	// Decode base64 data
	encryptedData, err := base64.StdEncoding.DecodeString(data)
	if err != nil {
		return "", err
	}

	// Create AES cipher
	block, err := aes.NewCipher(passwordHash)
	if err != nil {
		return "", err
	}

	// Create CBC mode
	mode := cipher.NewCBCDecrypter(block, iv)

	// Decrypt
	decrypted := make([]byte, len(encryptedData))
	mode.CryptBlocks(decrypted, encryptedData)

	// Remove padding
	if len(decrypted) == 0 {
		return "", fmt.Errorf("decrypted data is empty")
	}

	padding := int(decrypted[len(decrypted)-1])
	if padding > len(decrypted) || padding == 0 {
		return "", fmt.Errorf("invalid padding")
	}

	decrypted = decrypted[:len(decrypted)-padding]

	// Extract checksum and message
	if len(decrypted) < 4 {
		return "", fmt.Errorf("decrypted data too short")
	}

	checksum := string(decrypted[:4])
	message := string(decrypted[4:])

	// Verify checksum
	md5Hasher := md5.New()
	md5Hasher.Write([]byte(message))
	expectedChecksum := hex.EncodeToString(md5Hasher.Sum(nil))[:4]

	if checksum != expectedChecksum {
		return "", fmt.Errorf("checksum verification failed")
	}

	return message, nil
}

func random_hex(digit int) string {
	if digit%2 != 0 {
		digit++ // hex string needs even number of digits (2 hex chars per byte)
	}

	bytes := make([]byte, digit/2)
	_, err := crand.Read(bytes)
	if err != nil {
		panic(err)
	}
	return hex.EncodeToString(bytes)[:digit]
}

// sha256_hex: dogrulama kodlari gibi kisa omurlu sirlarin DB'de tutulacak ozeti.
func sha256_hex(text string) string {
	sum := sha256.Sum256([]byte(text))
	return hex.EncodeToString(sum[:])
}

func md5_hash(text string) string {
	hash := md5.Sum([]byte(text))
	return hex.EncodeToString(hash[:])
}

func hash_user_pass_legacy(text string) string {
	return md5_hash("OGUZ_ATAM_DEDi_Ki:" + text + "GöK ÇADIR GüNEŞ Bayrak OLSUN! 1071 Den beri bu topraklardayız! Bin yıl daha buradayız!")
}

// hash_user_pass yeni parolalari bcrypt ile ozetler (tuzlu, yavas).
func hash_user_pass(text string) string {
	pw := []byte(text)
	if len(pw) > 72 {
		pw = pw[:72]
	}
	hash, err := bcrypt.GenerateFromPassword(pw, bcrypt.DefaultCost)
	if err != nil {
		log.Println("bcrypt error:", err)
		return ""
	}
	return string(hash)
}

const legacyPassPrefix = "LEGACY1$"

// verify_user_pass bcrypt, LEGACY1$ (MD5'in bcrypt ile sarilmis hali) ve ham MD5'i destekler.
func verify_user_pass(stored, text string) bool {
	if stored == "" {
		return false
	}
	if strings.HasPrefix(stored, legacyPassPrefix) {
		return bcrypt.CompareHashAndPassword([]byte(stored[len(legacyPassPrefix):]), []byte(hash_user_pass_legacy(text))) == nil
	}
	if strings.HasPrefix(stored, "$2") {
		pw := []byte(text)
		if len(pw) > 72 {
			pw = pw[:72]
		}
		return bcrypt.CompareHashAndPassword([]byte(stored), pw) == nil
	}
	legacy := hash_user_pass_legacy(text)
	return subtle.ConstantTimeCompare([]byte(stored), []byte(legacy)) == 1
}

// user_pass_is_legacy: parola bcrypt degilse (ham MD5 veya LEGACY1$ sarmal) true.
func user_pass_is_legacy(stored string) bool {
	return stored != "" && !strings.HasPrefix(stored, "$2")
}

// Wrap_Legacy_Passwords: veritabanindaki ham MD5 ozetleri bcrypt ile sarar.
// Boylece veritabani sizsa bile dogrudan kirilabilir MD5 kalmaz; kullanici
// girisiyle hesap tam bcrypt'e yukseltilir.
func Wrap_Legacy_Passwords() {
	var rows *sql.Rows
	var err error
	for attempt := 0; attempt < 30; attempt++ {
		rows, err = db.Query("SELECT `id`, `pass` FROM `user` WHERE `pass` <> '' AND `pass` NOT LIKE '$2%' AND `pass` NOT LIKE 'LEGACY1$%'")
		if err == nil {
			break
		}
		time.Sleep(time.Second)
	}
	if err != nil {
		log.Println("(Wrap_Legacy_Passwords) #SQL:", err)
		return
	}
	type legacyItem struct {
		id   int
		pass string
	}
	var list []legacyItem
	for rows.Next() {
		var item legacyItem
		if err := rows.Scan(&item.id, &item.pass); err == nil {
			list = append(list, item)
		}
	}
	rows.Close()
	for _, item := range list {
		wrapped, err := bcrypt.GenerateFromPassword([]byte(item.pass), bcrypt.DefaultCost)
		if err != nil {
			continue
		}
		Update("UPDATE `user` SET `pass`=? WHERE `id`=? AND `pass`=?", legacyPassPrefix+string(wrapped), item.id, item.pass)
	}
	if len(list) > 0 {
		log.Println("Wrap_Legacy_Passwords: islenen hesap:", len(list))
	}
}

func generate_session_hash(userID int) string {
	// Oturum belirteci kriptografik rastgele olmalı (math/rand yeterli değil).
	// 32 bayt = 64 hex; auth.topluyo.com da aynı biçimi üretir. Eski 128 hex
	// oturumlar session.token varchar(128) içinde geçerli kalır.
	bytes := make([]byte, 32)
	if _, err := crand.Read(bytes); err != nil {
		panic(err)
	}
	return hex.EncodeToString(bytes)
}

// isSessionToken: 64 (yeni) veya 128 (eski) hex karakterli oturum belirteci.
// Geçiş döneminde iki uzunluk da kabul edilir.
func isSessionToken(token string) bool {
	if len(token) != 64 && len(token) != 128 {
		return false
	}
	_, err := hex.DecodeString(token)
	return err == nil
}

// # _Utils/Fixs
func FixIntList(s string) string {
	var out []byte
	var num int
	inNum := false
	for i := 0; i < len(s); i++ {
		c := s[i]
		if c == ' ' || c == '\t' || c == '\n' {
			continue
		}
		if c >= '0' && c <= '9' {
			num = num*10 + int(c-'0')
			inNum = true
			continue
		}
		if c == ',' {
			if inNum {
				if len(out) > 0 {
					out = append(out, ',')
				}
				out = strconv.AppendInt(out, int64(num), 10)
				num = 0
				inNum = false
			}
		}
	}

	if inNum {
		if len(out) > 0 {
			out = append(out, ',')
		}
		out = strconv.AppendInt(out, int64(num), 10)
	}

	return string(out)
}

func FixIntListSlow(s string) string {
	parts := strings.Split(s, ",")
	out := make([]string, 0, len(parts))
	for _, p := range parts {
		p = strings.TrimSpace(p)
		if p == "" {
			continue
		}
		n, err := strconv.Atoi(p)
		if err != nil {
			continue
		}
		out = append(out, strconv.Itoa(n))
	}
	return strings.Join(out, ",")
}

// # _Utils/Init_Svg_Policy
var svgPolicy *bluemonday.Policy

func Init_Svg_Policy() {
	p := bluemonday.NewPolicy()
	p.AllowElements(
		"svg", "g", "path", "circle", "rect", "ellipse",
		"line", "polyline", "polygon", "text", "tspan", "defs", "clipPath",
	)
	p.AllowAttrs("xmlns", "viewBox", "width", "height").OnElements("svg")
	p.AllowAttrs("x", "y", "rx", "ry", "r", "cx", "cy").OnElements("circle", "rect", "ellipse")
	p.AllowAttrs("x1", "y1", "x2", "y2", "points", "d").OnElements("path", "line", "polyline", "polygon")
	p.AllowAttrs("fill", "stroke", "stroke-width", "transform").OnElements("path", "circle", "rect", "line", "polygon", "polyline", "ellipse", "g", "text")
	p.AllowAttrs("font-size", "font-family", "text-anchor").OnElements("text", "tspan")
	// script, event handler (onload vb.) tamamen yasak
	svgPolicy = p
}

func SanitizeSVG(input string) string {
	return svgPolicy.Sanitize(input)
}

// # _Utils/Lang
func Lang(code string, lang string, parameters []string) string {

	if lang == "az" {
		if code == "$0 mentioned you in $1" {
			return parameters[1] + " serverinə yeni üzv"
		}
		if code == "new user in $1" {
			return parameters[1] + " +"
		}
		return "Yeni Bildiriş"
	} else {
		if code == "$0 mentioned you in $1" {
			return parameters[0] + " #" + parameters[1] + " kanalında senden bahsetti"
		}
		if code == "new user in $1" {
			return parameters[1] + " sunucusuna yeni üye"
		}
		return "Yeni Bildirim"
	}

}

func ParseParameters(input string) []string {
	if len(input) < 2 {
		return nil
	}
	b := []byte(input[1 : len(input)-1])
	var result []string
	var current []byte
	inQuotes := false
	escapeNext := false
	for _, c := range b {
		if escapeNext {
			switch c {
			case '"', '\\', '/':
				current = append(current, c)
			case 'b':
				current = append(current, '\b')
			case 'f':
				current = append(current, '\f')
			case 'n':
				current = append(current, '\n')
			case 'r':
				current = append(current, '\r')
			case 't':
				current = append(current, '\t')
			default:
				// bilinmeyen kaçış karakteri
				current = append(current, c)
			}
			escapeNext = false
			continue
		}

		if c == '\\' && inQuotes {
			escapeNext = true
			continue
		}

		if c == '"' {
			if inQuotes {
				// string bitti
				result = append(result, string(current))
				current = current[:0]
				inQuotes = false
			} else {
				// string başladı
				inQuotes = true
			}
			continue
		}
		if inQuotes {
			current = append(current, c)
		}
	}
	return result
}

// # _Utils/Nickify
func Nickify(s string) string {

	s = strings.TrimSpace(s)
	// Lowercase
	s = strings.ToLower(s)

	// Replace spaces with underscores
	s = strings.ReplaceAll(s, " ", "_")

	// Remove all characters not a-z, 0-9, underscore or dash
	reg := regexp.MustCompile(`[^a-z0-9_-]+`)
	s = reg.ReplaceAllString(s, "")

	// Collapse multiple underscores
	regUnderscore := regexp.MustCompile(`_+`)
	s = regUnderscore.ReplaceAllString(s, "_")

	// Trim underscores/dashes from start and end
	s = strings.Trim(s, "_-")

	return s
}

func Slugify(s string) string {
	// Custom character mapping
	charMap := map[rune]string{
		'İ': "I", 'ı': "i", 'Ş': "S", 'ş': "s", 'Ç': "C", 'ç': "c",
		'Ö': "O", 'ö': "o", 'Ü': "U", 'ü': "u", 'Ğ': "G", 'ğ': "g",
		'ß': "ss", 'Æ': "AE", 'æ': "ae", 'Œ': "OE", 'œ': "oe",
		'Þ': "th", 'þ': "th", 'Ł': "L", 'ł': "l",
	}

	// Step 1: apply charMap
	var mapped strings.Builder
	for _, r := range s {
		if val, ok := charMap[r]; ok {
			mapped.WriteString(val)
		} else {
			mapped.WriteRune(r)
		}
	}
	s = mapped.String()

	// Step 2: normalize (NFD) and remove diacritics
	t := norm.NFD.String(s)
	var b strings.Builder
	for _, r := range t {
		if unicode.Is(unicode.Mn, r) {
			// skip diacritic
			continue
		}
		b.WriteRune(r)
	}
	s = b.String()

	// Step 3: lowercase
	s = strings.ToLower(s)

	// Step 4: replace non-alnum with '-'
	reNonAlnum := regexp.MustCompile(`[^a-z0-9]+`)
	s = reNonAlnum.ReplaceAllString(s, "-")

	// Step 5: trim '-'
	s = strings.Trim(s, "-")

	return s
}

// # _Utils/Parse
func Int(params map[string]interface{}, key string, def ...int) int {
	d := 0
	if len(def) > 0 {
		d = def[0]
	}
	val, ok := params[key]
	if !ok {
		return d
	}
	f, ok := val.(float64)
	if !ok {
		return d
	}
	return int(f)
}

func Float(params map[string]interface{}, key string, def ...float64) float64 {
	d := 0.01
	if len(def) > 0 {
		d = def[0]
	}
	val, ok := params[key]
	if !ok {
		return d
	}
	f, ok := val.(float64)
	if !ok {
		return d
	}
	return f
}

func String(params map[string]interface{}, key string, def ...string) string {
	d := ""
	if len(def) > 0 {
		d = def[0]
	}

	val, ok := params[key]
	if !ok {
		return d
	}

	str, ok := val.(string)
	if !ok {
		return d
	}

	str = htmlReplacer.Replace(str)
	//str = strings.Join(strings.Fields(strings.TrimSpace(str)), " ")
	str = TrimInvisible(str)
	str = strings.TrimSpace(str)
	return str
}

func IntegerToString(number int) string {
	return strconv.Itoa(number)
}

func ToString(number int) string {
	return strconv.Itoa(number)
}

func StringToInt(number string) int {
	intNumber, err := strconv.Atoi(number)
	if err != nil {
		return 0
	}
	return intNumber
}

func ToInt(number string) int {
	return StringToInt(number)
}

func SplitInt(s string) []int {
	if s == "" {
		return []int{}
	}

	parts := strings.Split(s, ",")
	var result []int
	for _, part := range parts {
		trimmed := strings.TrimSpace(part)
		if trimmed == "" {
			continue
		}
		if num, err := strconv.Atoi(trimmed); err == nil {
			result = append(result, num)
		}
	}
	return result
}

func JoinInt(numbers []int) string {
	if len(numbers) == 0 {
		return ""
	}

	var b strings.Builder
	for i, num := range numbers {
		if i > 0 {
			b.WriteByte(',')
		}
		b.WriteString(strconv.Itoa(num))
	}
	return b.String()
}

func RemoveInt(slice []int, target int) []int {
	n := 0
	for _, v := range slice {
		if v != target {
			slice[n] = v
			n++
		}
	}
	return slice[:n]
}

// List of invisible/whitespace runes (add more as needed)
var invisibleRunes = map[rune]bool{
	'\u0020': true, // Space
	'\u00A0': true, // No-Break Space
	'\u2000': true, '\u2001': true, '\u2002': true, '\u2003': true,
	'\u2004': true, '\u2005': true, '\u2006': true, '\u2007': true,
	'\u2008': true, '\u2009': true, '\u200A': true, '\u2028': true,
	'\u202F': true, '\u205F': true, '\u3000': true,
	'\u0009': true, '\u000A': true, '\u000C': true, '\u001C': true,
	'\u200B': true, '\u200C': true, '\u200D': true, '\u200E': true,
	'\u200F': true, '\u202A': true, '\u202B': true, '\u202C': true,
	'\u202D': true, '\u202E': true, '\u2060': true, '\u2061': true,
	'\u2062': true, '\u2063': true, '\u2064': true, '\u2066': true,
	'\u2067': true, '\u2068': true, '\u2069': true, '\u206A': true,
	'\u206B': true, '\u206C': true, '\u206D': true, '\u206E': true,
	'\u206F': true, '\u2800': true, '\u3164': true, '\uFE00': true,
	'\uFE01': true, '\uFE02': true, '\uFE03': true, '\uFE04': true,
	'\uFE05': true, '\uFE06': true, '\uFE07': true, '\uFE08': true,
	'\uFE09': true, '\uFE0A': true, '\uFE0B': true, '\uFE0C': true,
	'\uFE0D': true, '\uFE0E': true, '\uFE0F': true, '\uFEFF': true,
	'\uFFA0': true, '\uFFFC': true, '\u115F': true, '\u1160': true,
	'\u17B4': true, '\u17B5': true, '\u180B': true, '\u180C': true,
	'\u180D': true, '\u180E': true, '\u034F': true, '\u061C': true,
	'\u00AD':     true, // Soft Hyphen
	'\U000E0001': true, // Language Tag
	'\U000E0020': true, // TAG SPACE
	'\U000E0021': true, // TAG EXCLAMATION MARK
}

// TrimInvisible removes invisible characters from both ends
func TrimInvisible(s string) string {
	// Trim from start
	start := 0
	for start < len(s) {
		r, size := utf8.DecodeRuneInString(s[start:])
		if !invisibleRunes[r] && !unicode.Is(unicode.Pattern_White_Space, r) {
			break
		}
		start += size
	}

	// Trim from end
	end := len(s)
	for end > start {
		r, size := utf8.DecodeLastRuneInString(s[:end])
		if !invisibleRunes[r] && !unicode.Is(unicode.Pattern_White_Space, r) {
			break
		}
		end -= size
	}

	return s[start:end]
}

func Wordify(s string) string {
	b := make([]byte, 0, len(s))

	for i := 0; i < len(s); i++ {
		c := s[i]

		// A-Z -> a-z
		if c >= 'A' && c <= 'Z' {
			c += 'a' - 'A'
		}

		// keep only a-z
		if c >= 'a' && c <= 'z' {
			b = append(b, c)
		}
	}

	return string(b)
}

// # _Utils/Response
type Request struct {
	API  string                 `json:"api"`
	Data map[string]interface{} `json:"data,omitempty"`
}

type Response struct {
	Status  string      `json:"status"`
	Data    interface{} `json:"data"`
	Message string      `json:"message"`
}

func Success(data interface{}, message ...string) Response {
	msg := ""
	if len(message) > 0 {
		msg = message[0]
	}
	return Response{
		Status:  "success",
		Data:    data,
		Message: msg,
	}
}

func Error(data interface{}, message ...string) Response {
	msg := ""
	if len(message) > 0 {
		msg = message[0]
	}
	return Response{
		Status:  "error",
		Data:    data,
		Message: msg,
	}
}

func ToJson(data interface{}) string {
	bytes, err := json.Marshal(data)
	if err != nil {
		return "{}"
	}
	return string(bytes)
}

// setAuthSessionCookie: oturum belirtecini JS'in okuyamayacagi HttpOnly cereze yazar.
func setAuthSessionCookie(w http.ResponseWriter, r *http.Request, token string) {
	if token == "" {
		return
	}
	secure := r.TLS != nil || strings.EqualFold(r.Header.Get("X-Forwarded-Proto"), "https")
	http.SetCookie(w, &http.Cookie{
		Name:     "auth_session",
		Value:    token,
		Path:     "/",
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
		Secure:   secure,
		MaxAge:   86400 * 365,
	})
}

// maybeSetAuthSessionCookie: yalnizca oturum belirteci donduren yanitlarda cerezi yazar.
func maybeSetAuthSessionCookie(w http.ResponseWriter, r *http.Request, res Response) {
	if res.Status != "success" {
		return
	}
	switch data := res.Data.(type) {
	case string:
		if isSessionToken(data) {
			setAuthSessionCookie(w, r, data)
		}
	case map[string]interface{}:
		if key, ok := data["client_key"].(string); ok && key != "" {
			setAuthSessionCookie(w, r, key)
		}
	}
}

// On-oturum uclari: CSRF belirteci henuz yokken cagrilir.
var csrfExemptAPIs = map[string]bool{
	"/!api/user/login":           true,
	"/!api/user/register":        true,
	"/!api/user/register/verify": true,
	"/!api/user/register/resend": true,
	"/!api/user/pass":            true,
	"/!api/user/qr/get":          true,
	"/!api/user/qr/set":          true,
	"/!api/user/logout":          true,
}

// checkCSRF: Bearer tabanli istemciler haric, cerezle kimlik dogrulanan
// degistirici isteklerde cift gonderim belirtecini dogrular.
func checkCSRF(r *http.Request, api string) bool {
	if csrfExemptAPIs[api] {
		return true
	}
	if strings.HasPrefix(r.Header.Get("Authorization"), "Bearer ") {
		return true
	}
	cookie, err := r.Cookie("csrf_token")
	if err != nil || cookie.Value == "" {
		return false
	}
	header := r.Header.Get("X-CSRF-Token")
	return header != "" && len(header) == len(cookie.Value) &&
		subtle.ConstantTimeCompare([]byte(header), []byte(cookie.Value)) == 1
}

func AnswerResponse(w http.ResponseWriter, res Response) {
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(res)
}

// AnswerModerationResponse: yetki reddini HTTP 403 ile bildirir; diger
// yanitlar AnswerResponse ile aynidir.
func AnswerModerationResponse(w http.ResponseWriter, res Response) {
	w.Header().Set("Content-Type", "application/json")
	if res.Status == "error" && res.Message == Abuse_Permission_Denied {
		w.WriteHeader(http.StatusForbidden)
	}
	json.NewEncoder(w).Encode(res)
}

func SuccessResponse(w http.ResponseWriter, data interface{}, message ...string) {
	w.Header().Set("Content-Type", "application/json")
	msg := ""
	if len(message) > 0 {
		msg = message[0]
	}
	res := Response{
		Status:  "success",
		Data:    data,
		Message: msg,
	}
	json.NewEncoder(w).Encode(res)
}

func ErrorResponse(w http.ResponseWriter, data interface{}, message ...string) {
	w.Header().Set("Content-Type", "application/json")
	msg := ""
	if len(message) > 0 {
		msg = message[0]
	}
	res := Response{
		Status:  "error",
		Data:    data,
		Message: msg,
	}
	json.NewEncoder(w).Encode(res)
}

// # _Utils/Signal
func Signal(group_id int, channel_id int, user_id int, message string) int {
	encoded := url.QueryEscape(message)
	url := fmt.Sprintf("http://0.0.0.0:3041/!direct-signal?part=%d,%d,%d&message=%s",
		group_id, channel_id, user_id, encoded)

	resp, err := http.Get(url)
	if err != nil {
		fmt.Println("Error sending signal:", err)
		return 0
	}
	defer resp.Body.Close()
	return 1
}

// # _Utils/Static
func Insert(query string, args ...interface{}) int {
	res, err := db.Exec(query, args...)
	if err != nil {
		log.Println("Insert error:", err, "Query:", query, "Args:", args)
		return 0
	}

	id, err := res.LastInsertId()
	if err != nil {
		log.Println("LastInsertId error:", err)
		return 0
	}

	return int(id)
}

func Update(query string, args ...interface{}) int {
	res, err := db.Exec(query, args...)
	if err != nil {
		log.Println("Update error:", err, "Query:", query, "Args:", args)
		return 0
	}

	rows, err := res.RowsAffected()
	if err != nil {
		log.Println("RowsAffected error:", err)
		return 0
	}

	return int(rows)
}

func Delete(query string, args ...interface{}) int {
	res, err := db.Exec(query, args...)
	if err != nil {
		log.Println("Delete error:", err, "Query:", query, "Args:", args)
		return 0
	}

	rows, err := res.RowsAffected()
	if err != nil {
		log.Println("RowsAffected error:", err)
		return 0
	}

	return int(rows)
}

func SelectInt(query string, args ...interface{}) int {
	var value int
	err := db.QueryRow(query, args...).Scan(&value)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("SelectInt error:", err, "Query:", query, "Args:", args)
		}
		return 0
	}
	return value
}

func SelectFloat(query string, args ...interface{}) float64 {
	var value float64
	err := db.QueryRow(query, args...).Scan(&value)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("SelectFloat error:", err, "Query:", query, "Args:", args)
		}
		return 0
	}
	return value
}

func SelectInts(query string, args ...interface{}) []int {
	rows, err := db.Query(query, args...)
	if err != nil {
		log.Println("SelectInts error:", err, "Query:", query, "Args:", args)
		return []int{}
	}
	defer rows.Close()

	var results []int
	for rows.Next() {
		var value int
		if err := rows.Scan(&value); err != nil {
			log.Println("SelectInts scan error:", err)
			continue
		}
		results = append(results, value)
	}

	if err := rows.Err(); err != nil {
		log.Println("SelectInts rows error:", err)
	}

	return results
}

func SelectString(query string, args ...interface{}) string {
	var value string
	err := db.QueryRow(query, args...).Scan(&value)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("SelectString error:", err, "Query:", query, "Args:", args)
		}
		return ""
	}
	return value
}

func SelectStrings(query string, args ...interface{}) []string {
	var values []string
	rows, err := db.Query(query, args...)
	if err != nil {
		log.Println("SelectStrings error:", err, "Query:", query, "Args:", args)
		return nil
	}
	defer rows.Close()

	for rows.Next() {
		var value string
		if err := rows.Scan(&value); err != nil {
			log.Println("SelectStrings scan error:", err)
			return nil
		}
		values = append(values, value)
	}

	if err := rows.Err(); err != nil {
		log.Println("SelectStrings rows error:", err)
		return nil
	}

	return values
}

func InsertTX(tx *sql.Tx, query string, args ...interface{}) int {
	res, err := tx.Exec(query, args...)
	if err != nil {
		log.Println("InsertTX error:", err, "Query:", query, "Args:", args)
		return 0
	}

	id, err := res.LastInsertId()
	if err != nil {
		log.Println("LastInsertId error:", err)
		return 0
	}

	return int(id)
}

func UpdateTX(tx *sql.Tx, query string, args ...interface{}) int {
	res, err := tx.Exec(query, args...)
	if err != nil {
		log.Println("UpdateTX error:", err, "Query:", query, "Args:", args)
		return 0
	}

	rows, err := res.RowsAffected()
	if err != nil {
		log.Println("RowsAffected error:", err)
		return 0
	}

	return int(rows)
}

func DeleteTX(tx *sql.Tx, query string, args ...interface{}) int {
	res, err := tx.Exec(query, args...)
	if err != nil {
		log.Println("DeleteTX error:", err, "Query:", query, "Args:", args)
		return 0
	}

	rows, err := res.RowsAffected()
	if err != nil {
		log.Println("RowsAffected error:", err)
		return 0
	}

	return int(rows)
}

// # _Utils/Join_Dual_Write
// CSV kolonlari hala tek okuma kaynagidir. Asama 3 (dual-write): CSV'yi yazan
// her yol, ayni transaction icinde join tablolarini da CSV ile esitler.
// Tum yardimcilar idempotenttir (ON DUPLICATE KEY UPDATE / DELETE + INSERT).

func Sync_MemberRoleTX(tx *sql.Tx, memberID int, roleIDS string) error {
	if _, err := tx.Exec("DELETE FROM `member_role` WHERE `member_id`=?", memberID); err != nil {
		return err
	}
	for _, roleID := range SplitInt(roleIDS) {
		if _, err := tx.Exec("INSERT INTO `member_role` (`member_id`,`role_id`) VALUES (?,?) ON DUPLICATE KEY UPDATE `role_id`=VALUES(`role_id`)", memberID, roleID); err != nil {
			return err
		}
	}
	return nil
}

func Sync_MemberCrewTX(tx *sql.Tx, memberID int, crewIDS string) error {
	if _, err := tx.Exec("DELETE FROM `member_crew` WHERE `member_id`=?", memberID); err != nil {
		return err
	}
	for _, crewID := range SplitInt(crewIDS) {
		if _, err := tx.Exec("INSERT INTO `member_crew` (`member_id`,`crew_id`) VALUES (?,?) ON DUPLICATE KEY UPDATE `crew_id`=VALUES(`crew_id`)", memberID, crewID); err != nil {
			return err
		}
	}
	return nil
}

func Sync_MemberJoinTX(tx *sql.Tx, memberID int, roleIDS string, crewIDS string) error {
	if err := Sync_MemberRoleTX(tx, memberID, roleIDS); err != nil {
		return err
	}
	return Sync_MemberCrewTX(tx, memberID, crewIDS)
}

func Delete_MemberJoinTX(tx *sql.Tx, memberID int) error {
	if _, err := tx.Exec("DELETE FROM `member_role` WHERE `member_id`=?", memberID); err != nil {
		return err
	}
	_, err := tx.Exec("DELETE FROM `member_crew` WHERE `member_id`=?", memberID)
	return err
}

func Sync_ChannelJoinTX(tx *sql.Tx, channelID int,
	readRoleIDS string, writeRoleIDS string, controlRoleIDS string,
	readPlusUserIDS string, readMinusUserIDS string,
	writePlusUserIDS string, writeMinusUserIDS string,
	controlPlusUserIDS string, controlMinusUserIDS string) error {

	if _, err := tx.Exec("DELETE FROM `channel_role_permission` WHERE `channel_id`=?", channelID); err != nil {
		return err
	}
	if _, err := tx.Exec("DELETE FROM `channel_user_permission` WHERE `channel_id`=?", channelID); err != nil {
		return err
	}

	rolePermissions := []struct {
		permission string
		ids        string
	}{
		{"read", readRoleIDS},
		{"write", writeRoleIDS},
		{"control", controlRoleIDS},
	}
	for _, item := range rolePermissions {
		for _, roleID := range SplitInt(item.ids) {
			if _, err := tx.Exec("INSERT INTO `channel_role_permission` (`channel_id`,`permission`,`role_id`) VALUES (?,?,?) ON DUPLICATE KEY UPDATE `role_id`=VALUES(`role_id`)", channelID, item.permission, roleID); err != nil {
				return err
			}
		}
	}

	userPermissions := []struct {
		permission string
		isAllow    int
		ids        string
	}{
		{"read", 1, readPlusUserIDS},
		{"read", 0, readMinusUserIDS},
		{"write", 1, writePlusUserIDS},
		{"write", 0, writeMinusUserIDS},
		{"control", 1, controlPlusUserIDS},
		{"control", 0, controlMinusUserIDS},
	}
	for _, item := range userPermissions {
		for _, userID := range SplitInt(item.ids) {
			if _, err := tx.Exec("INSERT INTO `channel_user_permission` (`channel_id`,`permission`,`user_id`,`is_allow`) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE `is_allow`=VALUES(`is_allow`)", channelID, item.permission, userID, item.isAllow); err != nil {
				return err
			}
		}
	}
	return nil
}

func Delete_ChannelJoinTX(tx *sql.Tx, channelID int) error {
	if _, err := tx.Exec("DELETE FROM `channel_role_permission` WHERE `channel_id`=?", channelID); err != nil {
		return err
	}
	_, err := tx.Exec("DELETE FROM `channel_user_permission` WHERE `channel_id`=?", channelID)
	return err
}

func Sync_TeamMemberTX(tx *sql.Tx, teamID int, memberIDS string) error {
	if _, err := tx.Exec("DELETE FROM `team_member` WHERE `team_id`=?", teamID); err != nil {
		return err
	}
	for _, userID := range SplitInt(memberIDS) {
		if _, err := tx.Exec("INSERT INTO `team_member` (`team_id`,`user_id`) VALUES (?,?) ON DUPLICATE KEY UPDATE `user_id`=VALUES(`user_id`)", teamID, userID); err != nil {
			return err
		}
	}
	return nil
}

func Sync_UserBadgeTX(tx *sql.Tx, userID int, badgeID int) error {
	_, err := tx.Exec("INSERT INTO `user_badge` (`user_id`,`badge_id`) VALUES (?,?) ON DUPLICATE KEY UPDATE `badge_id`=VALUES(`badge_id`)", userID, badgeID)
	return err
}

// # _Utils/Join_Reads
// Asama 4 (okuma gecisi): JOIN_READS=1 iken bazi CSV kolonlari join
// tablolarindan GROUP_CONCAT ile ayni CSV biciminde okunur. Bos kume "" doner;
// sentinel degerler (0 = uye, -1 = herkes) tabloda oldugu gibi korunur.
// GROUP_CONCAT sirali uretir; CSV tarafindaki sira onemsizdir (SplitInt + kume mantigi).

func Join_Member_RoleIDS(group_id int, user_id int) string {
	return SelectString("SELECT COALESCE(GROUP_CONCAT(`member_role`.`role_id` ORDER BY `member_role`.`role_id` SEPARATOR ','),'') FROM `member` JOIN `member_role` ON `member_role`.`member_id`=`member`.`id` WHERE `member`.`group_id`=? AND `member`.`user_id`=?", group_id, user_id)
}

func Join_Member_CrewIDS(group_id int, user_id int) string {
	return SelectString("SELECT COALESCE(GROUP_CONCAT(`member_crew`.`crew_id` ORDER BY `member_crew`.`crew_id` SEPARATOR ','),'') FROM `member` JOIN `member_crew` ON `member_crew`.`member_id`=`member`.`id` WHERE `member`.`group_id`=? AND `member`.`user_id`=?", group_id, user_id)
}

// Join_Member_CrewList: Route_Crew_Join/Leave'deki CSV sorgusunun ayni sonucu;
// yalnizca hala var olan crew kayitlari, id sirali.
func Join_Member_CrewList(group_id int, user_id int) string {
	return SelectString("SELECT COALESCE(GROUP_CONCAT(`crew`.`id` ORDER BY `crew`.`id` SEPARATOR ','),'') FROM `crew` JOIN `member_crew` ON `member_crew`.`crew_id`=`crew`.`id` JOIN `member` ON `member`.`id`=`member_crew`.`member_id` WHERE `member`.`group_id`=? AND `member`.`user_id`=?", group_id, user_id)
}

func Join_Channel_RoleIDS(channel_id int, permission string) string {
	return SelectString("SELECT COALESCE(GROUP_CONCAT(`role_id` ORDER BY `role_id` SEPARATOR ','),'') FROM `channel_role_permission` WHERE `channel_id`=? AND `permission`=?", channel_id, permission)
}

func Join_Channel_UserIDS(channel_id int, permission string, is_allow int) string {
	return SelectString("SELECT COALESCE(GROUP_CONCAT(`user_id` ORDER BY `user_id` SEPARATOR ','),'') FROM `channel_user_permission` WHERE `channel_id`=? AND `permission`=? AND `is_allow`=?", channel_id, permission, is_allow)
}

// Join_User_Has_Badge: Route_Badge_Give'daki FIND_IN_SET(`badges`) kontrolunun join karsiligi.
func Join_User_Has_Badge(user_id int, badge_id int) bool {
	return SelectInt("SELECT COUNT(*) FROM `user_badge` WHERE `user_id`=? AND `badge_id`=?", user_id, badge_id) > 0
}

// Model_Member_From_GroupID_Read: flag acikken role_ids/crew_ids alanlarini join
// tablolarindan CSV biciminde doldurur; diger alanlar Model_Member_From_GroupID ile aynidir.
func Model_Member_From_GroupID_Read(group_id int, user_id int) *Struct_Model_Member_From_GroupID {
	member := Model_Member_From_GroupID(group_id, user_id)
	if member == nil || !joinReads {
		return member
	}
	member.RoleIDS = Join_Member_RoleIDS(group_id, user_id)
	member.CrewIDS = Join_Member_CrewIDS(group_id, user_id)
	return member
}

func SelectIntTX(tx *sql.Tx, query string, args ...interface{}) int {
	var value int

	err := tx.QueryRow(query, args...).Scan(&value)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("SelectIntTX error:", err, "Query:", query, "Args:", args)
		}
		return 0
	}

	return value
}

func SelectFloatTX(tx *sql.Tx, query string, args ...interface{}) float64 {
	var value float64

	err := tx.QueryRow(query, args...).Scan(&value)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("SelectFloatTX error:", err, "Query:", query, "Args:", args)
		}
		return 0
	}

	return value
}

func SelectIntsTX(tx *sql.Tx, query string, args ...interface{}) []int {
	rows, err := tx.Query(query, args...)
	if err != nil {
		log.Println("SelectIntsTX error:", err, "Query:", query, "Args:", args)
		return []int{}
	}
	defer rows.Close()

	var results []int

	for rows.Next() {
		var value int

		if err := rows.Scan(&value); err != nil {
			log.Println("SelectIntsTX scan error:", err)
			continue
		}

		results = append(results, value)
	}

	if err := rows.Err(); err != nil {
		log.Println("SelectIntsTX rows error:", err)
	}

	return results
}

func SelectStringTX(tx *sql.Tx, query string, args ...interface{}) string {
	var value string

	err := tx.QueryRow(query, args...).Scan(&value)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("SelectStringTX error:", err, "Query:", query, "Args:", args)
		}
		return ""
	}

	return value
}

func SelectStringsTX(tx *sql.Tx, query string, args ...interface{}) []string {
	rows, err := tx.Query(query, args...)
	if err != nil {
		log.Println("SelectStringsTX error:", err, "Query:", query, "Args:", args)
		return nil
	}
	defer rows.Close()

	var values []string

	for rows.Next() {
		var value string

		if err := rows.Scan(&value); err != nil {
			log.Println("SelectStringsTX scan error:", err)
			return nil
		}

		values = append(values, value)
	}

	if err := rows.Err(); err != nil {
		log.Println("SelectStringsTX rows error:", err)
		return nil
	}

	return values
}

func InsertDB(db *sql.DB, query string, args ...interface{}) int {
	res, err := db.Exec(query, args...)
	if err != nil {
		log.Println("Insert error:", err, "Query:", query, "Args:", args)
		return 0
	}

	id, err := res.LastInsertId()
	if err != nil {
		log.Println("LastInsertId error:", err)
		return 0
	}

	return int(id)
}

func UpdateDB(db *sql.DB, query string, args ...interface{}) int {
	res, err := db.Exec(query, args...)
	if err != nil {
		log.Println("Update error:", err, "Query:", query, "Args:", args)
		return 0
	}

	rows, err := res.RowsAffected()
	if err != nil {
		log.Println("RowsAffected error:", err)
		return 0
	}

	return int(rows)
}

func DeleteDB(db *sql.DB, query string, args ...interface{}) int {
	res, err := db.Exec(query, args...)
	if err != nil {
		log.Println("Delete error:", err, "Query:", query, "Args:", args)
		return 0
	}

	rows, err := res.RowsAffected()
	if err != nil {
		log.Println("RowsAffected error:", err)
		return 0
	}

	return int(rows)
}

func SelectIntDB(db *sql.DB, query string, args ...interface{}) int {
	var value int

	err := db.QueryRow(query, args...).Scan(&value)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("SelectInt error:", err, "Query:", query, "Args:", args)
		}
		return 0
	}

	return value
}

func SelectFloatDB(db *sql.DB, query string, args ...interface{}) float64 {
	var value float64

	err := db.QueryRow(query, args...).Scan(&value)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("SelectFloat error:", err, "Query:", query, "Args:", args)
		}
		return 0
	}

	return value
}

func SelectStringDB(db *sql.DB, query string, args ...interface{}) string {
	var value string

	err := db.QueryRow(query, args...).Scan(&value)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("SelectString error:", err, "Query:", query, "Args:", args)
		}
		return ""
	}

	return value
}

func SelectIntsDB(db *sql.DB, query string, args ...interface{}) []int {
	rows, err := db.Query(query, args...)
	if err != nil {
		log.Println("SelectInts error:", err, "Query:", query, "Args:", args)
		return []int{}
	}
	defer rows.Close()

	var results []int

	for rows.Next() {
		var value int

		if err := rows.Scan(&value); err != nil {
			log.Println("SelectInts scan error:", err)
			continue
		}

		results = append(results, value)
	}

	if err := rows.Err(); err != nil {
		log.Println("SelectInts rows error:", err)
	}

	return results
}

func SelectStringsDB(db *sql.DB, query string, args ...interface{}) []string {
	rows, err := db.Query(query, args...)
	if err != nil {
		log.Println("SelectStrings error:", err, "Query:", query, "Args:", args)
		return nil
	}
	defer rows.Close()

	var values []string

	for rows.Next() {
		var value string

		if err := rows.Scan(&value); err != nil {
			log.Println("SelectStrings scan error:", err)
			return nil
		}

		values = append(values, value)
	}

	if err := rows.Err(); err != nil {
		log.Println("SelectStrings rows error:", err)
		return nil
	}

	return values
}

func appendCFGEncoded(b *strings.Builder, data []byte) {
	for _, c := range data {
		switch c {
		case ',':
			b.WriteString("&#44;")
		case '=':
			b.WriteString("&#61;")
		case '\n':
			b.WriteString("&#10;")
		default:
			b.WriteByte(c)
		}
	}
}

func SelectCFGDB(db *sql.DB, query string, params ...any) string {

	rows, err := db.Query(query, params...)
	if err != nil {
		write("ERROR ON", query, params)
		return ""
	}
	defer rows.Close()

	cols, err := rows.Columns()
	if err != nil {
		write("ERROR ON", query, params)
		return ""
	}

	prefixes := make([]string, len(cols))
	for i, col := range cols {
		prefixes[i] = col + "="
	}

	values := make([]sql.RawBytes, len(cols))
	scanArgs := make([]any, len(cols))

	for i := range values {
		scanArgs[i] = &values[i]
	}

	var builder strings.Builder
	builder.Grow(4096)

	firstRow := true

	for rows.Next() {

		if err := rows.Scan(scanArgs...); err != nil {
			return ""
		}

		if !firstRow {
			builder.WriteByte('\n')
		}
		firstRow = false

		for i := range cols {

			if i > 0 {
				builder.WriteByte(',')
			}

			builder.WriteString(prefixes[i])

			if values[i] != nil {
				appendCFGEncoded(&builder, values[i])
			}
		}
	}

	if err := rows.Err(); err != nil {
		return ""
	}

	return builder.String()
}

func appendCSVEncoded(b *strings.Builder, data []byte) {
	for _, c := range data {
		switch c {
		case ',':
			b.WriteString("&#44;")
		case '\n':
			b.WriteString("&#10;")
		default:
			b.WriteByte(c)
		}
	}
}

func SelectCSVDB(db *sql.DB, query string, params ...any) string {

	rows, err := db.Query(query, params...)
	if err != nil {
		write("ERROR ON", query, params)
		return ""
	}
	defer rows.Close()

	cols, err := rows.Columns()
	if err != nil {
		write("ERROR ON", query, params)
		return ""
	}

	values := make([]sql.RawBytes, len(cols))
	scanArgs := make([]any, len(cols))

	for i := range values {
		scanArgs[i] = &values[i]
	}

	var builder strings.Builder
	builder.Grow(4096)

	for i, col := range cols {
		if i > 0 {
			builder.WriteByte(',')
		}
		builder.WriteString(col)
	}

	for rows.Next() {

		if err := rows.Scan(scanArgs...); err != nil {
			return ""
		}

		builder.WriteByte('\n')

		for i := range cols {

			if i > 0 {
				builder.WriteByte(',')
			}

			if values[i] != nil {
				appendCSVEncoded(&builder, values[i])
			}
		}
	}

	if err := rows.Err(); err != nil {
		return ""
	}

	return builder.String()
}

func DecodeCFGText(text string) string {
	var response string = text
	response = strings.ReplaceAll(response, "&#44;", ",")
	response = strings.ReplaceAll(response, "&#61;", "=")
	response = strings.ReplaceAll(response, "&#10;", "\n")
	return response
}
func DecodeCFG(data string) map[string]string {
	var response map[string]string = make(map[string]string, 0)
	line := strings.TrimSpace(data)
	pairs := strings.Split(line, ",")
	for _, pair := range pairs {
		pair = strings.TrimSpace(pair)
		if pair == "" {
			continue
		}
		parts := strings.SplitN(pair, "=", 2)
		key := strings.TrimSpace(parts[0])
		key = DecodeCFGText(key)
		if key == "" {
			continue
		}
		value := ""
		if len(parts) > 1 {
			value = strings.TrimSpace(parts[1])
			value = DecodeCFGText(value)
		}
		response[key] = value
	}
	return response
}

func EncodeCFGText(text string) string {
	var response string = text
	response = strings.ReplaceAll(response, ",", "&#44;")
	response = strings.ReplaceAll(response, "=", "&#61;")
	response = strings.ReplaceAll(response, "\n", "&#10;")
	return response
}
func EncodeCFG(cfg map[string]string) string {
	pairs := make([]string, 0, len(cfg))
	for key, _ := range cfg {
		value := cfg[key]
		if value == "" {
			pairs = append(pairs, EncodeCFGText(key))
		} else {
			pairs = append(pairs, EncodeCFGText(key)+"="+EncodeCFGText(value))
		}
	}
	return strings.Join(pairs, ",")
}

func First[T any](list []T) *T {
	if len(list) == 0 {
		return nil
	}
	return &list[0]
}

func Last[T any](list []T) *T {
	if len(list) == 0 {
		return nil
	}
	return &list[len(list)-1]
}

func FirstString(s string, max int) string {
	r := []rune(s)
	if len(r) <= max {
		return s
	}
	return string(r[:max])
}

// # _Utils/Upload
const (
	imageKitUploadAPI       = "https://upload.imagekit.io/api/v1/files/upload"
	defaultImageKitEndpoint = "https://ik.imagekit.io/8je6i9yay"
)

// ImageKit gorsel URL uç noktası (gizli bilgi değil); env ile değiştirilebilir.
func ImageKitURLEndpoint() string {
	endpoint := strings.TrimSpace(os.Getenv("IMAGEKIT_URL_ENDPOINT"))
	if endpoint == "" {
		if id := strings.TrimSpace(os.Getenv("IMAGEKIT_ID")); id != "" {
			endpoint = "https://ik.imagekit.io/" + id
		}
	}
	if endpoint == "" {
		endpoint = defaultImageKitEndpoint
	}
	return strings.TrimRight(endpoint, "/")
}

func ImageKitConfigured() bool {
	return strings.TrimSpace(os.Getenv("IMAGEKIT_PRIVATE_KEY")) != ""
}

// Yuklenen gorsel adresi guvenli kaynaklardan birine mi ait?
func Is_Uploaded_Image_URL(value string) bool {
	if value == "" {
		return false
	}
	// Kontrol karakterleri ve ters bolu reddet.
	for _, ch := range value {
		if ch < 0x20 || ch == 0x7f || ch == '\\' {
			return false
		}
	}
	if strings.HasPrefix(value, "CDN::/") {
		rest := strings.TrimPrefix(value, "CDN::/")
		if rest == "" || strings.HasPrefix(rest, "/") || rest == ".." {
			return false
		}
		for _, segment := range strings.Split(rest, "/") {
			if segment == ".." {
				return false
			}
		}
		return true
	}
	if strings.HasPrefix(value, "https://cdn.topluyo.com/") {
		return true
	}
	for _, endpoint := range []string{ImageKitURLEndpoint(), defaultImageKitEndpoint} {
		if endpoint != "" && strings.HasPrefix(value, endpoint+"/") {
			return true
		}
	}
	return false
}

type imageKitUploadResult struct {
	URL     string `json:"url"`
	Message string `json:"message"`
}

func UploadToImageKit(data []byte, fileName, folder string) (string, error) {
	privateKey := strings.TrimSpace(os.Getenv("IMAGEKIT_PRIVATE_KEY"))
	if privateKey == "" {
		return "", fmt.Errorf("imagekit private key is not configured")
	}

	var body bytes.Buffer
	writer := multipart.NewWriter(&body)
	part, err := writer.CreateFormFile("file", fileName)
	if err != nil {
		return "", err
	}
	if _, err := part.Write(data); err != nil {
		return "", err
	}
	if err := writer.WriteField("fileName", fileName); err != nil {
		return "", err
	}
	if folder != "" {
		if err := writer.WriteField("folder", "/"+strings.Trim(folder, "/")); err != nil {
			return "", err
		}
	}
	if err := writer.WriteField("useUniqueFileName", "false"); err != nil {
		return "", err
	}
	if err := writer.Close(); err != nil {
		return "", err
	}

	req, err := http.NewRequest("POST", imageKitUploadAPI, &body)
	if err != nil {
		return "", err
	}
	req.SetBasicAuth(privateKey, "")
	req.Header.Set("Content-Type", writer.FormDataContentType())
	req.Header.Set("Accept", "application/json")

	client := &http.Client{Timeout: 25 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()

	respBody, err := io.ReadAll(io.LimitReader(resp.Body, 64*1024))
	if err != nil {
		return "", err
	}
	var result imageKitUploadResult
	_ = json.Unmarshal(respBody, &result)
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		if result.Message != "" {
			return "", fmt.Errorf("imagekit upload failed (%d): %s", resp.StatusCode, result.Message)
		}
		return "", fmt.Errorf("imagekit upload failed (%d)", resp.StatusCode)
	}
	if result.URL == "" {
		return "", fmt.Errorf("imagekit upload response missing url")
	}
	validURL := false
	for _, endpoint := range []string{ImageKitURLEndpoint(), defaultImageKitEndpoint} {
		if endpoint != "" && strings.HasPrefix(result.URL, endpoint+"/") {
			validURL = true
			break
		}
	}
	if !validURL {
		return "", fmt.Errorf("imagekit upload returned unexpected url")
	}
	return result.URL, nil
}

var UPLOAD_PATH string = func() string {
	if custom := strings.TrimSpace(os.Getenv("UPLOAD_PATH")); custom != "" {
		return custom
	}
	if exe, err := os.Executable(); err == nil {
		root := filepath.Dir(filepath.Dir(exe))
		if _, err := os.Stat(filepath.Join(root, "router.js")); err == nil {
			return filepath.Join(root, ".storage", "cdn.topluyo.com") + string(filepath.Separator)
		}
	}
	return "/webdn/cdn.topluyo.com/"
}()

func Upload(w http.ResponseWriter, r *http.Request) {
	if r.Method != "POST" {
		AnswerResponse(w, Error(0, "file not uploaded"))
		return
	}

	if !checkCSRF(r, "/!upload") {
		AnswerResponse(w, Error(0, "csrf token invalid"))
		return
	}

	user_id := Func_User_ID(r)

	// Max File Upload Limit 2 MB
	r.Body = http.MaxBytesReader(w, r.Body, 2<<20)

	type_code := r.FormValue("type")
	switch type_code {
	case "posts":
		type_code = "post/static"
	case "app_icon":
		type_code = "app/icon"
	case "app_image":
		type_code = "app/image"
	}

	// 1. GÜVENLİK ÖNLEMİ: type_code için whitelist (beyaz liste) kontrolü
	allowedTypes := map[string]int64{
		"role":        10240,  // 10KB
		"badge":       20480,  // 20KB
		"crew":        10240,  // 10KB
		"profile":     40920,  // 40KB
		"banner":      120240, // ~120KB
		"group":       40920,  // 40KB
		"channel":     10240,  // 10KB
		"app/icon":    10240,  // 10KB
		"app/image":   102400, // 100KB
		"post/static": 102400, // 100KB
	}

	max_size, exists := allowedTypes[type_code]
	if !exists {
		AnswerResponse(w, Error(0, "invalid type"))
		return
	}

	// Parse multipart form
	err := r.ParseMultipartForm(max_size)
	if err != nil {
		AnswerResponse(w, Error(0, "file too large"))
		return
	}

	group_id := StringToInt(r.FormValue("group_id"))
	if type_code == "role" || type_code == "crew" || type_code == "group" || type_code == "channel" {
		if group_id < 1 {
			AnswerResponse(w, Error(group_id, "group not found"))
			return
		}
	}

	file, header, err := r.FormFile("file")
	if err != nil {
		AnswerResponse(w, Error(group_id, "file upload error"))
		return
	}
	defer file.Close()

	file_format := strings.ToLower(filepath.Ext(header.Filename))

	// Desteklenen format kontrolü (sabit degerlere indirgenir)
	switch file_format {
	case ".webp":
		file_format = ".webp"
	case ".svg":
		file_format = ".svg"
	default:
		AnswerResponse(w, Error(group_id, "file format problem"))
		return
	}

	var file_name string
	var subFolder string
	// type_code'un alt klasör oluşturmasını güvenli hale getirme
	if type_code == "profile" {
		subFolder = "profile"
		file_name = subFolder + "/" + IntegerToString(user_id) + "-" + random_hex(24) + file_format
	} else if type_code == "banner" {
		subFolder = "banner"
		file_name = subFolder + "/" + IntegerToString(user_id) + "-" + random_hex(24) + file_format
	} else if type_code == "app/icon" || type_code == "app/image" {
		switch type_code {
		case "app/icon":
			subFolder = "app/icon"
		case "app/image":
			subFolder = "app/image"
		}
		file_name = subFolder + "/" + random_hex(36) + file_format
	} else {
		switch type_code {
		case "group":
			subFolder = "group"
		case "channel":
			subFolder = "channel"
		case "role":
			subFolder = "role"
		case "crew":
			subFolder = "crew"
		case "badge":
			subFolder = "badge"
		case "post/static":
			subFolder = "post/static"
		default:
			AnswerResponse(w, Error(group_id, "invalid type"))
			return
		}
		file_name = subFolder + "/" + IntegerToString(group_id) + "-" + random_hex(24) + file_format
	}

	data, err := io.ReadAll(io.LimitReader(file, int64(max_size)+1))
	if err != nil {
		AnswerResponse(w, Error(group_id, "file upload error"))
		return
	}
	if len(data) == 0 {
		AnswerResponse(w, Error(group_id, "file upload error"))
		return
	}
	if int64(len(data)) > max_size {
		AnswerResponse(w, Error(group_id, "file too large"))
		return
	}
	if file_format == ".svg" {
		data = []byte(SanitizeSVG(string(data)))
	}

	if ImageKitConfigured() {
		file_url, err := UploadToImageKit(data, filepath.Base(file_name), subFolder)
		if err != nil {
			log.Printf("upload imagekit error (type=%s): %v", type_code, err)
			AnswerResponse(w, Error(group_id, "file upload error"))
			return
		}
		AnswerResponse(w, Success(file_url))
		return
	}

	// ImageKit yapilandirilmamissa yerel CDN'e kaydet (yedek davranis).
	// 2. GÜVENLİK ÖNLEMİ: savePath'in UPLOAD_PATH dışına çıkmadığını kesin olarak doğrula
	savePath := filepath.Join(UPLOAD_PATH, file_name)

	// Yol kontrolü (Path traversal koruması)
	absUploadPath, err := filepath.Abs(UPLOAD_PATH)
	if err != nil {
		AnswerResponse(w, Error(group_id, "system error"))
		return
	}
	absSavePath, err := filepath.Abs(savePath)
	if err != nil || !strings.HasPrefix(absSavePath, absUploadPath+string(filepath.Separator)) {
		AnswerResponse(w, Error(group_id, "invalid file path"))
		return
	}

	// Hedef dizinin (alt klasörün) var olduğundan emin olun veya os.MkdirAll kullanın
	dir := filepath.Dir(absSavePath)
	if err := os.MkdirAll(dir, 0755); err != nil {
		AnswerResponse(w, Error(group_id, "system error"))
		return
	}

	if err := os.WriteFile(absSavePath, data, 0644); err != nil {
		AnswerResponse(w, Error(group_id, "file upload error"))
		return
	}

	file_url := "CDN::/" + filepath.ToSlash(file_name)
	AnswerResponse(w, Success(file_url))
}

// # _Utils/VAPID_KEY
func VAPIDKey() (publicKey string, privateKey string) {
	key, err := ecdsa.GenerateKey(elliptic.P256(), crand.Reader)
	if err != nil {
		panic(err)
	}

	// 🔑 Private key (32 byte, padded)
	priv := make([]byte, 32)
	dBytes := key.D.Bytes()
	copy(priv[32-len(dBytes):], dBytes)

	privateKey = base64.RawURLEncoding.EncodeToString(priv)

	// 🔓 Public key (uncompressed: 65 bytes, 0x04 + X + Y)
	pub := elliptic.Marshal(elliptic.P256(), key.PublicKey.X, key.PublicKey.Y)
	publicKey = base64.RawURLEncoding.EncodeToString(pub)

	return
}
