//! JSON tabanli CLI arayuzu: stdin'den istek, stdout'a yanit.
//!
//! Ornek:
//!   echo '{"version":"1","text":"merhaba"}' | safety-engine
//!
//! Hata durumlarinda bile gecerli JSON yazar ve 0 ile cikar; boylece Go
//! tarafindaki cagiran surec kolayca ayristirebilir.

use std::io::{self, Read, Write};

use safety_engine::{handle_request, AnalysisRequest, AnalysisResponse, PROTOCOL_VERSION};

/// Kabul edilen en buyuk istek boyutu (bayt). Go tarafindaki istemci zaten
/// sinirli metin gonderir; bu tavan bozuk/istismarcı girdiye karsi ikinci savunmadir.
const MAX_INPUT_BYTES: u64 = 1_048_576;

fn error_response(message: String) -> AnalysisResponse {
    AnalysisResponse {
        version: PROTOCOL_VERSION.to_string(),
        ok: false,
        result: None,
        error: Some(message),
    }
}

fn process_input(input: &str) -> String {
    let response = if input.len() as u64 > MAX_INPUT_BYTES {
        error_response("istek cok buyuk".to_string())
    } else {
        match serde_json::from_str::<AnalysisRequest>(input) {
            Ok(request) => handle_request(request),
            Err(error) => error_response(format!("gecersiz istek: {error}")),
        }
    };
    serde_json::to_string(&response)
        .unwrap_or_else(|_| "{\"version\":\"1\",\"ok\":false,\"error\":\"serialize\"}".to_string())
}

fn main() {
    let mut input = String::new();
    let encoded = match io::stdin().take(MAX_INPUT_BYTES + 1).read_to_string(&mut input) {
        Ok(_) => process_input(&input),
        Err(error) => {
            let response = error_response(format!("stdin okunamadi: {error}"));
            serde_json::to_string(&response)
                .unwrap_or_else(|_| "{\"version\":\"1\",\"ok\":false,\"error\":\"serialize\"}".to_string())
        }
    };
    let mut stdout = io::stdout();
    let _ = writeln!(stdout, "{encoded}");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn oversized_input_is_rejected() {
        let big = "x".repeat((MAX_INPUT_BYTES + 1) as usize);
        let out = process_input(&big);
        assert!(out.contains("\"ok\":false"), "oversized input must fail: {out}");
        assert!(out.contains("cok buyuk"), "oversized input must be rejected explicitly: {out}");
    }

    #[test]
    fn normal_input_is_processed() {
        let out = process_input("{\"version\":\"1\",\"text\":\"merhaba\"}");
        assert!(out.contains("\"ok\":true"), "normal input must succeed: {out}");
    }
}
