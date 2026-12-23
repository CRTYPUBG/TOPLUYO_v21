//! JSON tabanli CLI arayuzu: stdin'den istek, stdout'a yanit.
//!
//! Ornek:
//!   echo '{"version":"1","text":"merhaba"}' | safety-engine
//!
//! Hata durumlarinda bile gecerli JSON yazar ve 0 ile cikar; boylece Go
//! tarafindaki cagiran surec kolayca ayristirebilir.

use std::io::{self, Read, Write};

use safety_engine::{handle_request, AnalysisRequest, AnalysisResponse, PROTOCOL_VERSION};

fn error_response(message: String) -> AnalysisResponse {
    AnalysisResponse {
        version: PROTOCOL_VERSION.to_string(),
        ok: false,
        result: None,
        error: Some(message),
    }
}

fn main() {
    let mut input = String::new();
    let response = match io::stdin().read_to_string(&mut input) {
        Ok(_) => match serde_json::from_str::<AnalysisRequest>(&input) {
            Ok(request) => handle_request(request),
            Err(error) => error_response(format!("gecersiz istek: {error}")),
        },
        Err(error) => error_response(format!("stdin okunamadi: {error}")),
    };

    let encoded = serde_json::to_string(&response)
        .unwrap_or_else(|_| "{\"version\":\"1\",\"ok\":false,\"error\":\"serialize\"}".to_string());
    let mut stdout = io::stdout();
    let _ = writeln!(stdout, "{encoded}");
}
