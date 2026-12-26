package main

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"os"
	"os/exec"
	"strings"
	"time"
	"unicode/utf8"
)

// Rust safety-engine ile JSON tabanli iletisim.
// Protokol: docs/SAFETY-ENGINE.md (surum 1).
// Motor yoksa veya cokerse ana uygulama calismaya devam eder; cagiran taraf
// sadece hata alir.

type SafetyEngineRequest struct {
	Version string                 `json:"version"`
	Text    string                 `json:"text"`
	Config  map[string]interface{} `json:"config,omitempty"`
}

type SafetyEngineResponse struct {
	Version string                 `json:"version"`
	Ok      bool                   `json:"ok"`
	Result  map[string]interface{} `json:"result,omitempty"`
	Error   string                 `json:"error,omitempty"`
}

// SafetyAnalyze, metni Rust motoruna gonderip sinyal sonucunu dondurur.
// Zaman asimi 400 ms'dir; motor yoksa hata dondurur.
func SafetyAnalyze(text string) (map[string]interface{}, error) {
	bin := os.Getenv("SAFETY_ENGINE_BIN")
	if bin == "" {
		return nil, fmt.Errorf("safety engine yapilandirilmamis")
	}

	payload, err := json.Marshal(SafetyEngineRequest{Version: "1", Text: text})
	if err != nil {
		return nil, err
	}

	ctx, cancel := context.WithTimeout(context.Background(), 400*time.Millisecond)
	defer cancel()

	cmd := exec.CommandContext(ctx, bin)
	cmd.Stdin = bytes.NewReader(payload)
	var out bytes.Buffer
	var stderr bytes.Buffer
	cmd.Stdout = &out
	cmd.Stderr = &stderr

	if err := cmd.Run(); err != nil {
		return nil, fmt.Errorf("safety engine calistirilamadi: %w", err)
	}

	var response SafetyEngineResponse
	if err := json.Unmarshal(out.Bytes(), &response); err != nil {
		return nil, fmt.Errorf("safety engine yaniti cozulemedi: %w", err)
	}
	if !response.Ok {
		return nil, fmt.Errorf("safety engine: %s", response.Error)
	}
	return response.Result, nil
}

// FormatSafetyInfo, motor sonucunu mesaj.info alanina sigacak kisa bir
// moderasyon etiketine cevirir. Ham mesaj icerigi saklanmaz.
func FormatSafetyInfo(result map[string]interface{}) string {
	if result == nil {
		return ""
	}
	score, _ := result["score"].(float64)
	var flags []string
	if list, ok := result["flags"].([]interface{}); ok {
		for _, item := range list {
			if text, ok := item.(string); ok {
				flags = append(flags, text)
			}
		}
	}
	info := fmt.Sprintf("sf1:%d", int(score))
	if len(flags) > 0 {
		info += ":" + strings.Join(flags, ",")
	}
	if len(info) > 128 {
		info = info[:128]
	}
	return info
}

// # Safety/Route_Safety_Analyze
// Moderatore yardimci sinyaller; otomatik yaptirim uretmez.
func Route_Safety_Analyze(r *http.Request, param map[string]interface{}) Response {
	user_id := Func_User_ID(r)
	if user_id < 1 {
		return Error(nil, "user not logined")
	}

	if !Limiter("safety/analyze", user_id, 10, 10) {
		return Error(nil, "rate limit error")
	}

	text, _ := param["text"].(string)
	if len(text) == 0 {
		return Error(nil, "text is empty")
	}
	if utf8.RuneCountInString(text) > 4000 {
		return Error(nil, "text too long")
	}

	result, err := SafetyAnalyze(text)
	if err != nil {
		return Error(nil, "safety engine unavailable")
	}

	// Ayrintili sinyaller yalnizca moderasyona aciktir (@mod = 11).
	if user_id != 11 {
		return Success(map[string]interface{}{
			"score": result["score"],
			"flags": result["flags"],
		})
	}
	return Success(result)
}
