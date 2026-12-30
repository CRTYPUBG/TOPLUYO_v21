package main

// Bu testler gercek veritabani/API gerektirmeyen saf davranislari hedefler.
// DB'ye ihtiyac duyan testler MYSQL_TEST_DSN tanimli degilse atlanir.

import (
	"bytes"
	"compress/gzip"
	"database/sql"
	"encoding/hex"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"
)

func TestGetPreferredLanguage(t *testing.T) {
	cases := []struct {
		name   string
		header string
		want   string
	}{
		{"bos baslik turkce varsayilan", "", "tr"},
		{"tek dil", "tr", "tr"},
		{"ilk dil q degerlerinden once", "en-US,en;q=0.9", "en-US"},
		{"coklu dil listesi", "de-DE,de;q=0.8,en;q=0.5", "de-DE"},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			r := httptest.NewRequest(http.MethodGet, "/", nil)
			if c.header != "" {
				r.Header.Set("Accept-Language", c.header)
			}
			if got := GetPreferredLanguage(r); got != c.want {
				t.Fatalf("GetPreferredLanguage(%q) = %q, beklenen %q", c.header, got, c.want)
			}
		})
	}
}

func TestLoadEndpointConfig(t *testing.T) {
	config, err := loadEndpointConfig()
	if err != nil {
		t.Fatalf("gomulu _end-points.json okunamadi: %v", err)
	}
	endpoints := map[string]string{
		"API_END_POINT":            config.API,
		"CDN_END_POINT":            config.CDN,
		"ACCESS_END_POINT":         config.Access,
		"DIRECT_SOCKET_END_POINT":  config.Direct,
		"ONLINE_SOCKET_END_POINT":  config.Online,
		"ONLINES_SOCKET_END_POINT": config.Onlines,
		"UPLOAD_END_POINT":         config.Upload,
		"SIGNAL_SOCKET_END_POINT":  config.Signal,
		"MEET_END_POINT":           config.Meet,
	}
	for name, value := range endpoints {
		if strings.TrimSpace(value) == "" {
			t.Errorf("%s bos dondu", name)
		}
	}
}

func TestCacheGetFreshSkipsRender(t *testing.T) {
	c := &Cache{HTML: []byte("taze icerik"), CreatedTime: time.Now()}
	got := c.Get(func() []byte {
		t.Fatal("taze onbellek varken render cagrilmamali")
		return nil
	})
	if string(got) != "taze icerik" {
		t.Fatalf("onbellekteki deger donmedi: %q", got)
	}
}

func TestCacheGetSingleflight(t *testing.T) {
	c := &Cache{}
	var calls int32
	entered := make(chan struct{}, 1)
	release := make(chan struct{})

	render := func() []byte {
		atomic.AddInt32(&calls, 1)
		entered <- struct{}{}
		<-release
		return []byte("uretilen")
	}

	const workers = 8
	results := make([][]byte, workers)
	start := make(chan struct{})
	var wg sync.WaitGroup
	wg.Add(workers)
	for i := 0; i < workers; i++ {
		go func(i int) {
			defer wg.Done()
			<-start
			results[i] = c.Get(render)
		}(i)
	}
	close(start)

	// Ilk uretim baslayana kadar bekle, sonra hepsini serbest birak.
	<-entered
	close(release)
	wg.Wait()

	if got := atomic.LoadInt32(&calls); got != 1 {
		t.Fatalf("eszamanli isteklerde render %d kez cagrildi, 1 beklenirdi", got)
	}
	for i, result := range results {
		if string(result) != "uretilen" {
			t.Fatalf("istek %d uretilen degeri almadi: %q", i, result)
		}
	}
	// Uretimden sonra onbellek taze olmali; yeniden render edilmemeli.
	if got := c.Get(func() []byte {
		t.Fatal("uretimden sonra onbellek taze kabul edilmeli")
		return nil
	}); string(got) != "uretilen" {
		t.Fatalf("onbelleklenen deger donmedi: %q", got)
	}
}

func TestCacheGetKeepsOldValueOnEmptyRender(t *testing.T) {
	c := &Cache{HTML: []byte("eski"), CreatedTime: time.Now().Add(-time.Hour)}
	got := c.Get(func() []byte { return nil })
	if string(got) != "eski" {
		t.Fatalf("basarisiz uretim eski degeri korumaliydi, gelen %q", got)
	}
	if string(c.HTML) != "eski" {
		t.Fatalf("basarisiz uretim onbellegi ezdi: %q", c.HTML)
	}

	// Bos onbellekte basarisiz uretim nil dondurur.
	empty := &Cache{}
	if got := empty.Get(func() []byte { return nil }); got != nil {
		t.Fatalf("bos onbellekte nil beklenirdi, gelen %q", got)
	}
}

func TestCacheGzipRoundTrip(t *testing.T) {
	original := bytes.Repeat([]byte("merhaba dünya "), 100)
	compressed := Cache_GzipData(original)
	if len(compressed) == 0 {
		t.Fatal("gzip ciktisi bos")
	}
	reader, err := gzip.NewReader(bytes.NewReader(compressed))
	if err != nil {
		t.Fatalf("gzip okunamadi: %v", err)
	}
	defer reader.Close()
	got, err := io.ReadAll(reader)
	if err != nil {
		t.Fatalf("gzip acilamadi: %v", err)
	}
	if !bytes.Equal(got, original) {
		t.Fatalf("gzip tur dönüsü icerigi bozdu: %d bayt, beklenen %d", len(got), len(original))
	}
}

func TestGetJsonSuccess(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			t.Errorf("GetJson POST beklerdi, gelen %s", r.Method)
		}
		w.Header().Set("Content-Type", "application/json")
		io.WriteString(w, `{"status":"success","data":{"id":7,"nick":"ada"}}`)
	}))
	defer server.Close()

	got := GetJson(server.URL, `{}`)
	data, ok := got.(map[string]interface{})
	if !ok {
		t.Fatalf("data alani map olarak donmedi: %#v", got)
	}
	if data["nick"] != "ada" {
		t.Fatalf("nick = %v, beklenen ada", data["nick"])
	}
	if id, _ := data["id"].(float64); id != 7 {
		t.Fatalf("id = %v, beklenen 7", data["id"])
	}
}

func TestGetJsonWithoutStatusReturnsData(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		io.WriteString(w, `{"data":"duz deger"}`)
	}))
	defer server.Close()

	if got := GetJson(server.URL, `{}`); got != "duz deger" {
		t.Fatalf("data = %#v, beklenen \"duz deger\"", got)
	}
}

func TestGetJsonFailures(t *testing.T) {
	cases := []struct {
		name   string
		status int
		body   string
	}{
		{"http hatasi", http.StatusInternalServerError, `{"status":"success","data":1}`},
		{"api error durumu", http.StatusOK, `{"status":"error","message":"bir sey ters gitti"}`},
		{"bozuk json", http.StatusOK, `{bozuk`},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				w.WriteHeader(c.status)
				io.WriteString(w, c.body)
			}))
			defer server.Close()

			if got := GetJson(server.URL, `{}`); got != nil {
				t.Fatalf("hata durumunda nil beklenirdi, gelen %#v", got)
			}
		})
	}

	t.Run("erisilemeyen sunucu", func(t *testing.T) {
		if got := GetJson("http://127.0.0.1:1/erisilemez", `{}`); got != nil {
			t.Fatalf("baglanti hatasinda nil beklenirdi, gelen %#v", got)
		}
	})
}

func TestSetCSRFCookieGeneratesToken(t *testing.T) {
	w := httptest.NewRecorder()
	r := httptest.NewRequest(http.MethodGet, "/", nil)

	token := setCSRFCookie(w, r)
	if len(token) != 64 {
		t.Fatalf("token uzunlugu %d, beklenen 64", len(token))
	}
	if _, err := hex.DecodeString(token); err != nil {
		t.Fatalf("token hex degil: %v", err)
	}
	if got := w.Header().Get("X-CSRF-Token"); got != token {
		t.Fatalf("X-CSRF-Token = %q, beklenen %q", got, token)
	}

	cookies := map[string]*http.Cookie{}
	for _, cookie := range w.Result().Cookies() {
		cookies[cookie.Name] = cookie
	}
	for _, name := range []string{csrfCookieName, legacyCSRFCookieName} {
		cookie, ok := cookies[name]
		if !ok {
			t.Fatalf("%s cerezi yazilmadi", name)
		}
		if cookie.Value != token {
			t.Fatalf("%s degeri %q, beklenen %q", name, cookie.Value, token)
		}
	}
	if !cookies[csrfCookieName].Secure {
		t.Fatal("__Host- cerezi Secure olmali")
	}
}

func TestSetCSRFCookieReusesExistingToken(t *testing.T) {
	existing := strings.Repeat("ab", 16) // 32 karakter: kabul siniri
	r := httptest.NewRequest(http.MethodGet, "/", nil)
	r.AddCookie(&http.Cookie{Name: legacyCSRFCookieName, Value: existing})
	w := httptest.NewRecorder()

	if token := setCSRFCookie(w, r); token != existing {
		t.Fatalf("mevcut token korunmadi: %q, beklenen %q", token, existing)
	}

	legacyWritten := false
	for _, cookie := range w.Result().Cookies() {
		if cookie.Name == legacyCSRFCookieName {
			legacyWritten = true
		}
	}
	if legacyWritten {
		t.Fatal("ayni degerdeki eski cerez yeniden yazilmamali")
	}
}

func TestNotFoundPageInjectsGuard(t *testing.T) {
	page := "<html><body>404</body></html>"
	got := notFoundPage(page)
	if !strings.Contains(got, "data-not-found") {
		t.Fatal("404 koruma betigi eklenmedi")
	}
	if !strings.Contains(got, "em-404") {
		t.Fatal("404 odak betigi eklenmedi")
	}
	if strings.Count(got, "</body>") != 1 {
		t.Fatalf("</body> bir kez beklenirdi: %q", got)
	}
	if got := notFoundPage("kapanis etiketi yok"); got != "kapanis etiketi yok" {
		t.Fatalf("</body> yoksa sayfa degismemeliydi: %q", got)
	}
}

func TestArgument(t *testing.T) {
	old := os.Args
	defer func() { os.Args = old }()
	os.Args = []string{"app", "port=3000", `name="test"`}

	if got := argument("port"); got != "3000" {
		t.Fatalf("port = %q, beklenen 3000", got)
	}
	if got := argument("name"); got != "test" {
		t.Fatalf("name = %q, beklenen test (tirnaklar kirpilmali)", got)
	}
	if got := argument("eksik", "8080"); got != "8080" {
		t.Fatalf("varsayilan = %q, beklenen 8080", got)
	}
	if got := argument("eksik"); got != "" {
		t.Fatalf("varsayilan yokken bos beklenirdi: %q", got)
	}
}

func TestSmallHelpers(t *testing.T) {
	if got := ToJson(map[string]int{"a": 1}); got != `{"a":1}` {
		t.Fatalf("ToJson = %q", got)
	}
	if got := ToString(7); got != "7" {
		t.Fatalf("ToString = %q", got)
	}
	if got := ToInt("42"); got != 42 {
		t.Fatalf("ToInt(42) = %d", got)
	}
	if got := ToInt("sayi degil"); got != 0 {
		t.Fatalf("gecersiz ToInt = %d, beklenen 0", got)
	}

	list := []string{"ilk", "son"}
	if first := First(list); first == nil || *first != "ilk" {
		t.Fatalf("First = %v", first)
	}
	if last := Last(list); last == nil || *last != "son" {
		t.Fatalf("Last = %v", last)
	}
	if First([]string{}) != nil || Last([]string{}) != nil {
		t.Fatal("bos liste icin nil beklenirdi")
	}

	if got := center("kisa"); len(got) != 48 {
		t.Fatalf("center kisa metni 48'e tamamlamali, uzunluk %d", len(got))
	}
	long := strings.Repeat("x", 60)
	if got := center(long); got != long {
		t.Fatalf("center uzun metni degistirmemeli: %q", got)
	}
}

func TestCachePreloadLoadsEmbeddedFiles(t *testing.T) {
	old := Caches
	Caches = make(map[string]*CacheItem)
	defer func() { Caches = old }()

	if err := Cache_Preload(); err != nil {
		t.Fatalf("gomulu dosyalar onbellege alinamadi: %v", err)
	}
	if len(Caches) == 0 {
		t.Fatal("onbellek bos")
	}
	item, ok := Caches["_views.js"]
	if !ok {
		t.Fatal("_views.js onbellege alinmadi")
	}
	if item.Size == 0 || len(item.Data) != int(item.Size) {
		t.Fatalf("_views.js boyutu tutarsiz: Size=%d, len(Data)=%d", item.Size, len(item.Data))
	}
	if len(item.Hash) != 40 {
		t.Fatalf("sha1 hash uzunlugu %d, beklenen 40", len(item.Hash))
	}
	if len(item.GzipData) == 0 {
		t.Fatal("gzip kopyasi uretilmedi")
	}
}

func TestMainPageServesCachedStaticFile(t *testing.T) {
	content := []byte("statik icerik")
	old := Caches
	Caches = map[string]*CacheItem{
		"_test.txt": {
			Data:     content,
			GzipData: Cache_GzipData(content),
			Mime:     "text/plain; charset=utf-8",
			Size:     int64(len(content)),
		},
	}
	defer func() { Caches = old }()

	t.Run("duz yanit", func(t *testing.T) {
		w := httptest.NewRecorder()
		MainPage(w, httptest.NewRequest(http.MethodGet, "/_test.txt", nil))
		res := w.Result()
		if res.StatusCode != http.StatusOK {
			t.Fatalf("durum %d, beklenen 200", res.StatusCode)
		}
		if got := res.Header.Get("Content-Type"); !strings.HasPrefix(got, "text/plain") {
			t.Fatalf("Content-Type = %q", got)
		}
		body, _ := io.ReadAll(res.Body)
		if !bytes.Equal(body, content) {
			t.Fatalf("govde = %q", body)
		}
	})

	t.Run("gzip yanit", func(t *testing.T) {
		r := httptest.NewRequest(http.MethodGet, "/_test.txt", nil)
		r.Header.Set("Accept-Encoding", "gzip")
		w := httptest.NewRecorder()
		MainPage(w, r)
		res := w.Result()
		if res.StatusCode != http.StatusOK {
			t.Fatalf("durum %d, beklenen 200", res.StatusCode)
		}
		if got := res.Header.Get("Content-Encoding"); got != "gzip" {
			t.Fatalf("Content-Encoding = %q, beklenen gzip", got)
		}
		reader, err := gzip.NewReader(res.Body)
		if err != nil {
			t.Fatalf("gzip govde okunamadi: %v", err)
		}
		defer reader.Close()
		body, err := io.ReadAll(reader)
		if err != nil {
			t.Fatalf("gzip govde acilamadi: %v", err)
		}
		if !bytes.Equal(body, content) {
			t.Fatalf("acilan govde = %q", body)
		}
	})
}

func TestMainPageNotFoundRoute(t *testing.T) {
	old := Caches
	Caches = make(map[string]*CacheItem)
	defer func() { Caches = old }()

	w := httptest.NewRecorder()
	MainPage(w, httptest.NewRequest(http.MethodGet, "/a/b/c", nil))

	if w.Code != http.StatusNotFound {
		t.Fatalf("durum %d, beklenen 404", w.Code)
	}
	body := w.Body.String()
	if !strings.Contains(body, "Sayfa bulunamadı") {
		t.Fatalf("404 basligi yok: %q", body[:min(len(body), 200)])
	}
	if !strings.Contains(body, "data-not-found") {
		t.Fatal("404 koruma betigi yanita eklenmedi")
	}
}

// TestSingleEmptyResult: gercek veritabani gerektirir. MYSQL_TEST_DSN
// tanimli degilse atlanir; eslesen satir yokken Single nil donmelidir.
func TestSingleEmptyResult(t *testing.T) {
	dsn := os.Getenv("MYSQL_TEST_DSN")
	if dsn == "" {
		t.Skip("MYSQL_TEST_DSN tanimli degil: veritabani gerektiren test atlandi")
	}
	conn, err := sql.Open("mysql", dsn)
	if err != nil {
		t.Fatalf("veritabani acilamadi: %v", err)
	}
	defer conn.Close()

	old := db
	db = conn
	defer func() { db = old }()

	if got := Single("SELECT 1 AS one WHERE 1=0"); got != nil {
		t.Fatalf("eslesen satir yokken nil beklenirdi, gelen %v", got)
	}
	if got := Single("SELECT 1 AS one"); got == nil || got["one"] != "1" {
		t.Fatalf("tek satir okunamadi: %v", got)
	}
}
