package main

import (
	"bytes"
	"compress/gzip"
	"context"
	"crypto/rand"
	"crypto/sha1"
	"database/sql"
	"embed"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"html"
	"io"
	"io/fs"
	"log"
	"mime"
	"net/http"
	"os"
	"os/signal"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"syscall"
	"time"

	"github.com/dop251/goja"
	_ "github.com/go-sql-driver/mysql"

	//"html/template"
	"app/rendex"
)

//go:embed all:public
var publicFiles embed.FS

var RELASE bool = false
var VERSION string = "Asena-v2.16"

func ReadText(path string) string {
	data, err := os.ReadFile(path)
	if err != nil {
		panic(err)
	}
	return string(data)
}

func GetPreferredLanguage(r *http.Request) string {
	lang := r.Header.Get("Accept-Language")
	if lang == "" {
		return "tr"
	}
	if idx := strings.Index(lang, ","); idx != -1 {
		lang = lang[:idx]
	}
	return lang
}

var db *sql.DB
var views string
var lang string
var endpoints EndpointConfig

// Derlenmis rendex programi: her istekte 336KB kaynagi yeniden derlememek icin.
var renderProgram *goja.Program

const (
	csrfCookieName       = "__Host-csrf"
	legacyCSRFCookieName = "csrf_token"

	// Icerik Guvenligi Politikasi: uygulama inline script/stil ve dis kaynak
	// (font, youtube, ucuncu taraf widget/uygulama iframe) kullaniyor.
	// script-src'de 'unsafe-inline' (inline script/onclick) ve 'unsafe-eval'
	// (documenter ve $Base.tidySet new Function kullanir) zorunlu;
	// nonce'lu siki politika sablon tarafinda yapilacak is.
	contentSecurityPolicy = "default-src 'self'; " +
		"script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.youtube.com https://app.dynamic.crty-dev.com https://cdnjs.cloudflare.com; " +
		"style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com; " +
		"font-src 'self' data: https://fonts.gstatic.com; " +
		"img-src 'self' data: blob: https: http:; " +
		"media-src 'self' blob: https:; " +
		"connect-src 'self' https: ws: wss:; " +
		"frame-src 'self' https: http:; " +
		"worker-src 'self' blob:; " +
		"manifest-src 'self'; " +
		"object-src 'none'; " +
		"base-uri 'self'; " +
		"form-action 'self'; " +
		"frame-ancestors 'self'"
)

type EndpointConfig struct {
	API     string `json:"API_END_POINT"`
	CDN     string `json:"CDN_END_POINT"`
	Access  string `json:"ACCESS_END_POINT"`
	Direct  string `json:"DIRECT_SOCKET_END_POINT"`
	Online  string `json:"ONLINE_SOCKET_END_POINT"`
	Onlines string `json:"ONLINES_SOCKET_END_POINT"`
	Upload  string `json:"UPLOAD_END_POINT"`
	Signal  string `json:"SIGNAL_SOCKET_END_POINT"`
	Meet    string `json:"MEET_END_POINT"`
}

func loadEndpointConfig() (EndpointConfig, error) {
	data, err := publicFiles.ReadFile("public/_end-points.json")
	if err != nil {
		return EndpointConfig{}, fmt.Errorf("read embedded public/_end-points.json: %w", err)
	}

	var config EndpointConfig
	if err := json.Unmarshal(data, &config); err != nil {
		return EndpointConfig{}, fmt.Errorf("parse embedded public/_end-points.json: %w", err)
	}

	for _, endpoint := range []struct {
		name  string
		value string
	}{
		{"API_END_POINT", config.API},
		{"CDN_END_POINT", config.CDN},
		{"ACCESS_END_POINT", config.Access},
		{"DIRECT_SOCKET_END_POINT", config.Direct},
		{"ONLINE_SOCKET_END_POINT", config.Online},
		{"ONLINES_SOCKET_END_POINT", config.Onlines},
		{"UPLOAD_END_POINT", config.Upload},
		{"SIGNAL_SOCKET_END_POINT", config.Signal},
		{"MEET_END_POINT", config.Meet},
	} {
		if strings.TrimSpace(endpoint.value) == "" {
			return EndpointConfig{}, fmt.Errorf("endpoint %s is missing from public/_end-points.json", endpoint.name)
		}
	}

	return config, nil
}

// @ main
func main() {

	PORT := argument("port")

	// Onbellek basliklari bu kurulumda etkin degil. (Eski `PORT == "3000"`
	// kontrolu hemen ardindan false atandigi icin olu kodddu; kaldirildi.)
	table("STARTING:" + PORT)
	write("RELASE:", RELASE)
	var err error
	// Veritabani baglantisi ortamdan gelir; kimlik bilgisi koda gomulmez.
	// Ornek: kullanici:parola@tcp(127.0.0.1:3306)/db_crty
	dsn := os.Getenv("MYSQL_DSN")
	if dsn == "" {
		log.Fatal("MYSQL_DSN tanimli degil: veritabani baglantisini ortam degiskeniyle verin (orn. kullanici:parola@tcp(127.0.0.1:3306)/db_crty)")
	}
	db, err = sql.Open("mysql", dsn)
	if err != nil {
		log.Fatal("open mysql: ", err)
	}
	db.SetMaxOpenConns(25)
	db.SetMaxIdleConns(25)
	db.SetConnMaxLifetime(5 * time.Minute)
	db.SetConnMaxIdleTime(2 * time.Minute)

	viewsData, err := publicFiles.ReadFile("public/_views.js")
	if err != nil {
		log.Fatal("read embedded public/_views.js: ", err)
	}
	views = string(viewsData)
	endpoints, err = loadEndpointConfig()
	if err != nil {
		log.Fatal("load endpoint configuration: ", err)
	}
	// Dil dosyalari olmadan Lang() tanimsiz kalir ve tum gorunumler bozulur;
	// bu yuzden hata sessizce yutulmaz.
	files, err := filepath.Glob("../frontend/rendex/!Language/*.js")
	if err != nil {
		log.Fatal("find language files: ", err)
	}
	if len(files) == 0 {
		log.Fatal("language files not found: ../frontend/rendex/!Language/*.js")
	}
	for _, f := range files {
		lang = lang + ReadText(f)
	}

	// Buyuk views kaynagini her istekte yeniden derlemek yerine bir kez derle.
	renderProgram, err = goja.Compile("rendex", serverRuntime+";"+lang+";"+views, false)
	if err != nil {
		log.Fatal("compile render program: ", err)
	}

	VERSION += time.Now().Format("_20060102_150405")

	if err := Cache_Preload(); err != nil {
		log.Fatal("preload embedded public files: ", err)
	}
	versioned := make([]string, 0)
	for key, _ := range Caches {
		if strings.HasPrefix(key, "_") {
			versioned = append(versioned, key)
		}
	}

	for _, key := range versioned {
		val := Caches[key]
		if strings.HasPrefix(key, "_") {
			clone := CacheItem{
				Data:     val.Data,
				GzipData: val.GzipData,
				Mime:     val.Mime,
				Size:     val.Size,
				Hash:     val.Hash,
				LastUsed: val.LastUsed,
				MaxAge:   true,
			}
			if strings.HasSuffix(key, ".js") {
				Caches[strings.TrimSuffix(key, ".js")+"-"+VERSION+".js"] = &clone
			}
			if strings.HasSuffix(key, ".css") {
				Caches[strings.TrimSuffix(key, ".css")+"-"+VERSION+".css"] = &clone
			}
		}
	}

	row("STATIC FILES")
	for file, c := range Caches {
		write(file, c.Mime)
	}

	row("VERSION: " + VERSION)
	row("RUNNING: " + VERSION)
	write("")

	http.HandleFunc("/", MainPage)
	server := &http.Server{
		Addr:              ":" + PORT,
		ReadHeaderTimeout: 10 * time.Second,
		WriteTimeout:      30 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	go func() {
		if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatal("listen: ", err)
		}
	}()

	// D2: SIGINT/SIGTERM'de yeni istek alma, devam edenleri bitir, sonra kapan.
	stop := make(chan os.Signal, 1)
	signal.Notify(stop, os.Interrupt, syscall.SIGTERM)
	<-stop

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := server.Shutdown(ctx); err != nil {
		log.Print("server shutdown: ", err)
	}
	if db != nil {
		db.Close()
	}
	write("STOPPED")
}

type Cache struct {
	mu          sync.Mutex
	CreatedTime time.Time
	HTML        []byte

	// flightMu: bayat onbellek icin ayni anda tek uretim (singleflight).
	flightMu sync.Mutex
}

const pageCacheTTL = 2 * time.Minute

var pageCache = &Cache{}

// Get: gecerli onbellegi dondurur; bayatsa tek bir istek yeniden uretir.
// Uretim (ag cagrisi + render) veri kilidinin altinda yapilmaz; yalnizca
// singleflight kilidi tutulur, diger istekler uretim bitince taze degeri alir.
func (c *Cache) Get(render func() []byte) []byte {
	// Hizli yol: yalnizca kisa veri kilidi altinda oku.
	c.mu.Lock()
	page := c.HTML
	fresh := len(page) > 0 && time.Since(c.CreatedTime) < pageCacheTTL
	c.mu.Unlock()
	if fresh {
		return page
	}

	// Yavas yol: tek ucus.
	c.flightMu.Lock()
	defer c.flightMu.Unlock()

	c.mu.Lock()
	page = c.HTML
	fresh = len(page) > 0 && time.Since(c.CreatedTime) < pageCacheTTL
	c.mu.Unlock()
	if fresh {
		return page
	}

	rendered := render()
	if len(rendered) == 0 {
		// Uretim basarisiz: eski deger varsa onu koru.
		return page
	}
	c.mu.Lock()
	c.HTML = rendered
	c.CreatedTime = time.Now()
	c.mu.Unlock()
	return rendered
}

// var main_template *template.Template
// var basic_template = template.Must(template.ParseFiles("public/index.html"))
// setCSRFCookie: JS'in okuyabildigi, sunucunun da dogruladigi cift gonderim belirteci.
// Deger varsa korunur; sekme basina farkli deger uretmek dogrulamayi bozardi.
// Donus degeri belirteçtir; ayrica X-CSRF-Token yanit basligiyla da verilir.
func setCSRFCookie(w http.ResponseWriter, r *http.Request) string {
	token := ""
	for _, name := range []string{csrfCookieName, legacyCSRFCookieName} {
		if c, err := r.Cookie(name); err == nil && len(c.Value) >= 32 {
			token = c.Value
			break
		}
	}
	if token == "" {
		b := make([]byte, 32)
		if _, err := rand.Read(b); err != nil {
			return ""
		}
		token = hex.EncodeToString(b)
	}

	// __Host- oneki: Secure, Path=/ ve Domain yok.
	if c, err := r.Cookie(csrfCookieName); err != nil || c.Value != token {
		http.SetCookie(w, &http.Cookie{
			Name:     csrfCookieName,
			Value:    token,
			Path:     "/",
			SameSite: http.SameSiteLaxMode,
			MaxAge:   86400 * 365,
			Secure:   true,
		})
	}
	// Gecis donemi uyumlulugu: apis.topluyo.com ve istemci JS'i hala
	// csrf_token adini okuyor; ikisi kaldirilana kadar ayni deger yazilir.
	if c, err := r.Cookie(legacyCSRFCookieName); err != nil || c.Value != token {
		http.SetCookie(w, &http.Cookie{
			Name:     legacyCSRFCookieName,
			Value:    token,
			Path:     "/",
			SameSite: http.SameSiteLaxMode,
			MaxAge:   86400 * 365,
			Secure:   r.TLS != nil || strings.EqualFold(r.Header.Get("X-Forwarded-Proto"), "https"),
		})
	}

	w.Header().Set("X-CSRF-Token", token)
	return token
}

func MainPage(w http.ResponseWriter, r *http.Request) {

	setCSRFCookie(w, r)

	// Tarayicinin MIME koklamasini engelle.
	w.Header().Set("X-Content-Type-Options", "nosniff")

	path := r.URL.Path
	if path == "/" {
		path = ""
	} else {
		path = strings.TrimSuffix(path, "/")
		path = strings.TrimPrefix(path, "/")
	}

	static, ok := Caches[path]
	if ok {

		write(path)
		// Headers
		w.Header().Set("Content-Type", static.Mime)
		// Gzip icerigi Accept-Encoding'e bagli: paylasilan onbellek gzip'i duz istemciye vermesin.
		w.Header().Set("Vary", "Accept-Encoding")
		if static.MaxAge {
			w.Header().Set("Cache-Control", "public, max-age=12000, s-maxage=12000, stale-if-error=86400")
		} else {
			if RELASE {
				w.Header().Set("Cache-Control", "public, max-age=300, s-maxage=300, stale-while-revalidate=120, stale-if-error=86400")
			}
		}
		//w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
		//w.Header().Set("ETag", static.Hash)

		// Gzip
		if strings.Contains(r.Header.Get("Accept-Encoding"), "gzip") && len(static.GzipData) > 0 {
			w.Header().Set("Content-Encoding", "gzip")
			w.Write(static.GzipData)
			return
		}

		w.Write(static.Data)
		return
	}

	write(path)

	data := map[string]string{
		//"AppLanguage": GetPreferredLanguage(r),
		"AppLanguage":     "tr",
		"AppImage":        "/_logo.svg",
		"PageTitle":       "Engelsiz Meydan",
		"PageDescription": "Engelsiz Meydan - herkes için erişilebilir topluluk ve sohbet platformu.",
		"VERSION":         VERSION,
		//"AppVersion": "v2.0.2-Asena",
		"AppVersion":               strconv.FormatInt(time.Now().Unix(), 10), //"v2.0-Asena",
		"AppVersionTime":           strconv.FormatInt(time.Now().Unix(), 10),
		"SW_VERSION":               "1.0.4",
		"API_END_POINT":            endpoints.API,
		"CDN_END_POINT":            endpoints.CDN,
		"ACCESS_END_POINT":         endpoints.Access,
		"DIRECT_SOCKET_END_POINT":  endpoints.Direct,
		"ONLINE_SOCKET_END_POINT":  endpoints.Online,
		"ONLINES_SOCKET_END_POINT": endpoints.Onlines,
		"UPLOAD_END_POINT":         endpoints.Upload,
		"SIGNAL_SOCKET_END_POINT":  endpoints.Signal,
		"MEET_END_POINT":           endpoints.Meet,

		"Content": "",
	}

	parts := strings.Split(path, "/")

	// Dil onegi varsa (-tr, -en ...) kaldir; istemci de ayni sekilde yorumluyor.
	// Tek parcali "/-tr" yolu da dil onekidir ve kok sayfaya dusmelidir.
	if len(parts) > 0 && strings.HasPrefix(parts[0], "-") {
		parts = parts[1:]
		path = strings.Join(parts, "/")
	}

	// O6: guvenlik basliklari (dinamik HTML yanitlari).
	w.Header().Set("Content-Security-Policy", contentSecurityPolicy)
	w.Header().Set("Referrer-Policy", "strict-origin-when-cross-origin")
	w.Header().Set("X-Frame-Options", "SAMEORIGIN")
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	status := http.StatusOK

	if path == "" || path == "~auth" || path == "@~member" || path == "~pass" {

		page := pageCache.Get(func() []byte {
			populars := GetJson("http://localhost:30301/!api/group/popular", "{}")
			if populars == nil {
				populars = map[string]interface{}{}
			}
			data["Content"] = Render("#GoExplore", populars)
			return []byte(rendex.Rendex["index"](data))
		})

		if len(page) == 0 {
			http.Error(w, "render error", http.StatusInternalServerError)
			return
		}
		if RELASE {
			w.Header().Set("Cache-Control", "public, max-age=300, s-maxage=300, stale-while-revalidate=120, stale-if-error=86400")
		}
		w.Write(page)
		return

	} else if len(parts) > 0 && (strings.HasPrefix(parts[0], "~") || strings.HasPrefix(parts[0], "@~")) {
		// Istemci tarafindan cizilen statik sayfalar (market, kutuphane, uye ...)
		data["Content"] = ""
	} else if len(parts) > 0 && strings.HasPrefix(parts[0], "@") {
		nick := strings.TrimPrefix(parts[0], "@")
		user := GetJson("http://localhost:30301/!api/user/info", ToJson(map[string]string{"nick": nick}))
		u, ok := user.(map[string]interface{})
		if ok {
			name, _ := u["name"].(string)
			userNick, _ := u["nick"].(string)
			about, _ := u["about_me"].(string)
			data["PageTitle"] = html.EscapeString(name + " @" + userNick)
			data["PageDescription"] = html.EscapeString(about)
			data["Content"] = Render("#GoUser", user)
		} else {
			NotFoundContent(data)
			status = http.StatusNotFound
		}
	} else if len(parts) == 1 {
		group_nick := parts[0]
		group := GetJson("http://localhost:30301/!api/group/get", ToJson(map[string]string{"nick": group_nick}))

		u, ok := group.(map[string]interface{})
		if ok {
			name, _ := u["name"].(string)
			nick, _ := u["nick"].(string)
			about, _ := u["description"].(string)
			data["PageTitle"] = html.EscapeString(name + " /" + nick)
			data["PageDescription"] = html.EscapeString(about)
			data["Content"] = Render("#GoGroup", group)
		} else {
			w.Header().Set("Asena-Drop", "60")
			NotFoundContent(data)
			status = http.StatusNotFound
		}
	} else if len(parts) == 2 {
		group_nick := parts[0]
		channel_nick := parts[1]

		group := GetJson("http://localhost:30301/!api/group/get", ToJson(map[string]string{"nick": group_nick}))
		//channel :=
		u, ok := group.(map[string]interface{})
		if ok {
			name, _ := u["name"].(string)

			group_id_float, _ := u["id"].(float64)
			group_id := int(group_id_float)

			write(u["id"])
			write(channel_nick, group_id)
			channel := Single("SELECT * FROM `channel` WHERE `nick`=? AND `group_id`=? LIMIT 1", channel_nick, group_id)
			if channel != nil {

				data["PageTitle"] = html.EscapeString(channel["title"] + " | " + name)
				data["PageDescription"] = html.EscapeString(channel["description"])
				data["Content"] = Render("#GoGroup", group)

			} else {
				NotFoundContent(data)
				status = http.StatusNotFound
			}
		} else {
			NotFoundContent(data)
			status = http.StatusNotFound
		}

	} else {
		write("NO ROUTER", path)
		NotFoundContent(data)
		status = http.StatusNotFound
	}

	if RELASE {
		if status == http.StatusOK {
			w.Header().Set("Cache-Control", "public, max-age=300, s-maxage=300, stale-while-revalidate=120, stale-if-error=86400")
		} else {
			// 404 yanitlari paylasilan onbellege yazilmaz.
			w.Header().Set("Cache-Control", "no-store")
		}
	}
	w.WriteHeader(status)
	response := rendex.Rendex["index"](data)
	if status == http.StatusNotFound {
		response = notFoundPage(response)
	}
	w.Write([]byte(response))
}

// notFoundGuard: 404 sayfasinda istemci uygulamasi normal baslasin (tema,
// kabuk, websocket, gezinme) ama ilk yonlendirme bilinmeyen yolu grup sanip
// NotFound gorunumunun uzerine bos topluluk iskeleti cizmesin. Susturma
// yalnizca acilis yoluna ozeldir; kullanici bir baglantiya tiklayinca
// (Route.go) normal davranis geri gelir.
const notFoundGuard = `<script>
(function(){
  if (typeof Route === "undefined") return;
  document.body.setAttribute("data-not-found","");
  var path = location.pathname;
  var halted = function(){ return document.body.hasAttribute("data-not-found") && location.pathname === path };
  var view = Route.view, route = Route.route;
  Route.view = function(){ if(halted()) return; return view.apply(this, arguments) };
  Route.route = function(){ if(halted()) return; return route.apply(this, arguments) };
  var go = Route.go;
  Route.go = function(){ document.body.removeAttribute("data-not-found"); return go.apply(this, arguments) };
})();
</script>`

// notFoundPage: 404 yanitina koruma betigini ve birincil eylem odagini ekler.
func notFoundPage(page string) string {
	focus := `<script>document.querySelector('.em-404 .em-btn--primary')?.focus()</script>`
	return strings.Replace(page, "</body>", notFoundGuard+focus+"</body>", 1)
}

func NotFoundContent(data map[string]string) {
	data["PageTitle"] = "Sayfa bulunamadı | Engelsiz Meydan"
	data["Content"] = Render("#GoNotFound", nil)
}

// serverRuntime: gorunumler tarayici tarafinda tanimli bazi yardimcilari cagirir.
// Sunucuda yalnizca anlamli olan en kucuk alt kume tanimlanir (su an CdnUrl).
const serverRuntime = `var Components = {
  CdnUrl: function (src, options) {
    if (!src) return "";
    src = String(src);
    return /^cdn::\//i.test(src) ? "/!cdn/" + src.replace(/^cdn::\//i, "") : src;
  }
};`

func Render(source string, data interface{}) string {
	if renderProgram == nil {
		write("JS ERROR: render program not compiled")
		return ""
	}
	vm := goja.New()
	// Derlenmis programi calistir: lang + views tanimlari bir kez derlendi.
	if _, err := vm.RunProgram(renderProgram); err != nil {
		row("JS ERROR")
		write(err)
		return ""
	}
	result, err := vm.RunString(
		`_DATA=` + ToJson(data) + ";" + `$Rendex['` + source + `'](_DATA)`)

	if err != nil {
		row("JS ERROR")
		write(err)
		return ""
	}
	return result.String()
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

func ToJson(data interface{}) string {
	bytes, err := json.Marshal(data)
	if err != nil {
		return "{}"
	}
	return string(bytes)
}

func ToString(number int) string {
	return strconv.Itoa(number)
}

func ToInt(number string) int {
	intNumber, err := strconv.Atoi(number)
	if err != nil {
		return 0
	}
	return intNumber
}

func Select(query string, params ...any) []map[string]string {
	rows, err := db.Query(query, params...)
	result := make([]map[string]string, 0)
	if err != nil {
		write("SQL ERROR:", err)
		return result
	}
	defer rows.Close()

	cols, err := rows.Columns()
	if err != nil {
		write("SQL ERROR:", err)
		return result
	}

	for rows.Next() {
		// Her kolon için bir alan
		rawValues := make([]any, len(cols))
		valuePtrs := make([]any, len(cols))

		for i := range rawValues {
			valuePtrs[i] = &rawValues[i]
		}

		if err := rows.Scan(valuePtrs...); err != nil {
			return result
		}

		rowMap := make(map[string]string)
		for i, col := range cols {
			val := rawValues[i]

			if val == nil {
				rowMap[col] = ""
				continue
			}

			switch v := val.(type) {
			case []byte:
				rowMap[col] = string(v)
			default:
				rowMap[col] = fmt.Sprint(v)
			}
		}

		result = append(result, rowMap)
	}

	return result
}

func Single(query string, params ...any) map[string]string {

	// Get column names
	rows, err := db.Query(query, params...)
	if err != nil {
		write("SQL ERROR:", err)
		return nil
	}
	defer rows.Close()

	cols, err := rows.Columns()
	if err != nil {
		write("SQL ERROR:", err)
		return nil
	}

	rowMap := make(map[string]string)

	// Prepare holders for each column
	rawValues := make([]any, len(cols))
	valuePtrs := make([]any, len(cols))
	for i := range rawValues {
		valuePtrs[i] = &rawValues[i]
	}

	// Scan first row only
	if !rows.Next() {
		// Eslesen satir yok: nil doner, boylece cagiran taraf "bulunamadi" ayrimini yapabilir.
		return nil
	}
	if err := rows.Scan(valuePtrs...); err != nil {
		return nil
	}

	for i, col := range cols {
		val := rawValues[i]
		if val == nil {
			rowMap[col] = ""
			continue
		}

		switch v := val.(type) {
		case []byte:
			rowMap[col] = string(v)
		default:
			rowMap[col] = fmt.Sprint(v)
		}
	}

	return rowMap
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

var apiClient = &http.Client{Timeout: 5 * time.Second}

// apiMaxBody: yerel API yanitlari icin ust sinir; bozuk/asiri buyuk govde bellegi sismesin.
const apiMaxBody = 8 << 20

func GetJson(url string, params string) interface{} {
	resp, err := apiClient.Post(
		url,
		"application/json",
		bytes.NewBufferString(params),
	)
	if err != nil {
		write("API ERROR:", url, err)
		return nil
	}
	defer resp.Body.Close()

	if resp.StatusCode < 200 || resp.StatusCode > 299 {
		write("API ERROR:", url, "http", resp.StatusCode)
		return nil
	}

	var result map[string]interface{}
	if err := json.NewDecoder(io.LimitReader(resp.Body, apiMaxBody)).Decode(&result); err != nil {
		write("API ERROR:", url, err)
		return nil
	}

	if status, _ := result["status"].(string); status == "error" {
		write("API ERROR:", url, result["message"])
		return nil
	}

	return result["data"]
}

// ================= STRUCTS =================
type CacheItem struct {
	Data     []byte
	GzipData []byte
	Mime     string
	Size     int64
	Hash     string
	LastUsed time.Time
	MaxAge   bool
}

var (
	Caches = make(map[string]*CacheItem)
)

// ================= PRELOAD =================
func Cache_Preload() error {
	var cacheSize int64
	err := fs.WalkDir(publicFiles, "public", func(file string, entry fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		if entry.IsDir() {
			return nil
		}

		rel := strings.TrimPrefix(file, "public/")
		data, err := publicFiles.ReadFile(file)
		if err != nil {
			return err
		}

		h := sha1.Sum(data)
		hash := hex.EncodeToString(h[:])

		mimeType := mime.TypeByExtension(filepath.Ext(file))
		if mimeType == "" {
			mimeType = "application/octet-stream"
		}

		gz := Cache_GzipData(data)

		Caches[rel] = &CacheItem{
			Data:     data,
			GzipData: gz,
			Mime:     mimeType,
			Size:     int64(len(data)),
			Hash:     hash,
			LastUsed: time.Now(),
			MaxAge:   false,
		}

		write(rel, mimeType)
		cacheSize += int64(len(data))

		return nil
	})
	if err != nil {
		return fmt.Errorf("walk embedded public files: %w", err)
	}

	log.Printf("Preloaded %d files | RAM %.2f MB\n", len(Caches), float64(cacheSize)/1024/1024)
	return nil
}

// ================= HELPERS =================
func Cache_GzipData(b []byte) []byte {
	var buf strings.Builder
	gz := gzip.NewWriter(&buf)
	gz.Write(b)
	gz.Close()
	return []byte(buf.String())
}
