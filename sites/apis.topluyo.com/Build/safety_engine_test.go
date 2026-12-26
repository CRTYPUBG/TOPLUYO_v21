package main

import (
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
	"time"
)

func TestFormatSafetyInfo(t *testing.T) {
	if got := FormatSafetyInfo(nil); got != "" {
		t.Fatalf("nil icin bos beklenirdi: %q", got)
	}

	result := map[string]interface{}{
		"score": float64(23),
		"flags": []interface{}{"link_spam", "repeated_text"},
	}
	if got := FormatSafetyInfo(result); got != "sf1:23:link_spam,repeated_text" {
		t.Fatalf("beklenmeyen etiket: %q", got)
	}

	long := map[string]interface{}{
		"score": float64(100),
		"flags": []interface{}{strings.Repeat("a", 200)},
	}
	if got := FormatSafetyInfo(long); len(got) > 128 {
		t.Fatalf("etiket 128 karakteri asmamali: %d", len(got))
	}
}

func TestSafetyAnalyzeMissingBinary(t *testing.T) {
	t.Setenv("SAFETY_ENGINE_BIN", filepath.Join(t.TempDir(), "yok.exe"))
	if _, err := SafetyAnalyze("merhaba"); err == nil {
		t.Fatal("binary yokken hata beklenirdi")
	}
}

func TestSafetyAnalyzeNotConfigured(t *testing.T) {
	t.Setenv("SAFETY_ENGINE_BIN", "")
	if _, err := SafetyAnalyze("merhaba"); err == nil {
		t.Fatal("yapilandirma yokken hata beklenirdi")
	}
}

func TestSafetyAnalyzeInvalidJSONOutput(t *testing.T) {
	if runtime.GOOS != "windows" {
		t.Skip("cmd.exe testi yalnizca Windows'ta")
	}
	comspec := os.Getenv("COMSPEC")
	if comspec == "" {
		t.Skip("COMSPEC tanimli degil")
	}
	t.Setenv("SAFETY_ENGINE_BIN", comspec)
	if _, err := SafetyAnalyze("bu bir json degil"); err == nil {
		t.Fatal("gecersiz cikti icin hata beklenirdi")
	}
}

func TestSafetyAnalyzeRealBinary(t *testing.T) {
	bin := filepath.Join("..", "..", "..", "crates", "target", "debug", "safety-engine.exe")
	if _, err := os.Stat(bin); err != nil {
		t.Skip("safety-engine binary derlenmemis")
	}
	abs, _ := filepath.Abs(bin)
	t.Setenv("SAFETY_ENGINE_BIN", abs)
	result, err := SafetyAnalyze("Merhaba, bugun nasilsin?")
	if err != nil {
		t.Fatalf("analiz hatasi: %v", err)
	}
	if result["score"] == nil {
		t.Fatalf("score alani yok: %v", result)
	}
}

func TestSafetyAnalyzeTimeout(t *testing.T) {
	goBin, err := exec.LookPath("go")
	if err != nil {
		candidate := `C:\Program Files\Go\bin\go.exe`
		if _, statErr := os.Stat(candidate); statErr == nil {
			goBin = candidate
		} else {
			t.Skip("go derleyicisi bulunamadi")
		}
	}
	dir := t.TempDir()
	source := filepath.Join(dir, "slow.go")
	code := "package main\n\nimport (\n\t\"fmt\"\n\t\"time\"\n)\n\nfunc main() {\n\ttime.Sleep(2 * time.Second)\n\tfmt.Println(\"{}\")\n}\n"
	if err := os.WriteFile(source, []byte(code), 0644); err != nil {
		t.Fatal(err)
	}
	exe := filepath.Join(dir, "slow.exe")
	if runtime.GOOS != "windows" {
		exe = filepath.Join(dir, "slow")
	}
	build := exec.Command(goBin, "build", "-o", exe, source)
	if out, err := build.CombinedOutput(); err != nil {
		t.Skipf("yardimci binary derlenemedi: %v %s", err, out)
	}

	t.Setenv("SAFETY_ENGINE_BIN", exe)
	start := time.Now()
	if _, err := SafetyAnalyze("merhaba"); err == nil {
		t.Fatal("zaman asiminda hata beklenirdi")
	}
	elapsed := time.Since(start)
	if elapsed > 1500*time.Millisecond {
		t.Fatalf("zaman asimi cok uzun surdu: %v", elapsed)
	}
}
