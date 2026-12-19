package main

import (
	"crypto/aes"
	"crypto/cipher"
	"crypto/md5"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"fmt"
  "math/rand"
  "regexp"

  "crypto/ecdsa"
	"crypto/elliptic"
	crand "crypto/rand"
)

import (
  "path/filepath"
  "io"
  "os"
  "database/sql"
  "log"
  "context"
  "net"
  "net/http"
  "net/url"
  "net/mail"
  "unicode"
  "unicode/utf8"
  "strings"
  "strconv"
  "time"
  "hash/fnv"
  "encoding/json"
  _ "github.com/go-sql-driver/mysql"
  "github.com/pquerna/otp/totp"
  "github.com/microcosm-cc/bluemonday"
  "golang.org/x/text/unicode/norm"
  "golang.org/x/crypto/bcrypt"
  "golang.org/x/crypto/pbkdf2"
  "crypto/subtle"
)

import "github.com/SherClockHolmes/webpush-go"

var db *sql.DB
var dblog *sql.DB
var dbPark *sql.DB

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
		if origin != "" {
			// "*" yerine gelen Origin'i dönmek daha güvenlidir
			w.Header().Set("Access-Control-Allow-Origin", origin)
		}

		w.Header().Set("Vary", "Origin")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With")
		w.Header().Set("Access-Control-Expose-Headers", "Content-Length, Content-Type")
		w.Header().Set("Access-Control-Allow-Credentials", "true")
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
  
  //db, err = sql.Open("mysql", "master:master@tcp(127.0.0.1:3306)/db")
  db, err = sql.Open(
    "mysql", 
    "master:master@unix(/run/mysqld/mysqld.sock)/db?parseTime=true",
  )

  db.SetMaxOpenConns(50)
  db.SetMaxIdleConns(50)
  db.SetConnMaxLifetime(5 * time.Minute)


  dblog, _ = sql.Open(
    "mysql", 
    "master:master@unix(/run/mysqld/mysqld.sock)/log?parseTime=true",
  )
  dblog.SetMaxOpenConns(50)
  dblog.SetMaxIdleConns(50)
  dblog.SetConnMaxLifetime(5 * time.Minute)



  dbPark, _ = sql.Open(
    "mysql", 
    "master:master@unix(/run/mysqld/mysqld.sock)/park?parseTime=true",
  )
  dbPark.SetMaxOpenConns(50)
  dbPark.SetMaxIdleConns(50)
  dbPark.SetConnMaxLifetime(5 * time.Minute)

  if err != nil {
    log.Fatal(err)
  }
  defer db.Close()


  //@INIT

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

//@APIS

  mux.HandleFunc("/!apis", func(w http.ResponseWriter, r *http.Request) {   
    var requests []Request
    err := json.NewDecoder(r.Body).Decode(&requests)
    if err != nil {
      AnswerResponse(w, Error(0,"Invalid JSON"))
      return
    }

    if(len(requests)>30){
      AnswerResponse(w,Error(nil,"too long request"))
      return
    }
    

    response := make(map[int]Response)
    response_start := time.Now()
    for index, req := range requests {
      //@CODE
    }

    
    go func(){
      user_id := Func_User_ID(r)
      if(user_id>0){
        Update("UPDATE `user` SET last_seen = UNIX_TIMESTAMP() WHERE id = ?",user_id)
        dblog.Exec("Insert INTO `ip_log` (`user_id`,`ip`) VALUES(?,?)",user_id,Func_User_IP_Address(r))
      }
    }()

    user_id := Func_User_ID(r)
    if(user_id>0){
      //! HERE HERE HERE
      w.Header().Set("Asena-Pass", "36000")
    }

    response_elapsed := strconv.FormatInt(time.Since(response_start).Milliseconds(), 10)
    SuccessResponse(w,response,response_elapsed)
  })

  port := argument("port")
  log.Println("Server started on :"+port)
  http.ListenAndServe(":"+port, corsMiddleware(mux))
}

//# Routers