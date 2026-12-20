//! Engelsiz Meydan — Rust API katmanı (axum).
//! Sözleşme: `GET /servers/search?q=` → 200 liste / 401 yetkisiz / 422 doğrulama.
//! Karar 004: hata → status kodu tek noktada (`AppError → IntoResponse`).
//! Yanıt şablonu Go `apis` ile aynı zarf: {status, data, message, code}.

use axum::{
    extract::{Query, State},
    http::StatusCode,
    response::{IntoResponse, Json},
    routing::get,
    Router,
};
use em_store::DbPool;
use serde::{Deserialize, Serialize};
use thiserror::Error;
use tracing::info;
use validator::Validate;

/// Uygulama genel hata türü. Tüm hata kaynaklarını tek tek buraya eşler.
#[derive(Debug, Error)]
pub enum AppError {
    #[error("yetkisiz erişim")]
    Unauthorized,
    #[error("doğrulama hatası: {0}")]
    Validation(String),
    #[error("veritabanı hatası: {0}")]
    Database(String),
    #[error("iç sunucu hatası: {0}")]
    Internal(String),
    #[error("bulunamadı")]
    NotFound,
}

/// Hata → HTTP status kodu (tek nokta, karar 004).
impl IntoResponse for AppError {
    fn into_response(self) -> axum::response::Response {
        let (status, error_code) = match &self {
            AppError::Unauthorized => (StatusCode::UNAUTHORIZED, "unauthorized"),
            AppError::Validation(_) => (StatusCode::UNPROCESSABLE_ENTITY, "validation_error"),
            AppError::Database(_) => (StatusCode::INTERNAL_SERVER_ERROR, "database_error"),
            AppError::Internal(_) => (StatusCode::INTERNAL_SERVER_ERROR, "internal_error"),
            AppError::NotFound => (StatusCode::NOT_FOUND, "not_found"),
        };
        let body = serde_json::json!({
            "status": "error",
            "data": null,
            "message": self.to_string(),
            "code": error_code,
        });
        (status, Json(body)).into_response()
    }
}

/// Uygulama durumu. `db` `None` ise veritabanı yok / bağlantı kurulamadı.
#[derive(Clone)]
pub struct AppState {
    pub db: Option<DbPool>,
}

/// Genel API yanıt zarfı (Go `Success`/`Error` ile uyumlu).
#[derive(Debug, Serialize)]
pub struct ApiResponse<T> {
    pub status: String,
    pub data: T,
    pub message: String,
    pub code: String,
}

/// Sunucu arama sorgusu.
#[derive(Debug, Deserialize, Validate)]
pub struct SearchQuery {
    #[validate(length(min = 2, message = "en az 2 karakter gerekli"))]
    pub q: String,
}

/// Tek sunucu kaydı (Go `Struct_List_Group_Popular` ile eşleştiriliyor).
#[derive(Debug, Serialize)]
pub struct SearchServer {
    pub id: i64,
    pub name: String,
    pub nick: String,
    pub description: String,
    pub group_id: i64,
}

/// Arama yanıtı.
#[derive(Debug, Serialize)]
pub struct SearchResponse {
    pub servers: Vec<SearchServer>,
}

/// `GET /servers/search?q=` — geçersiz sorgu 422, veritabanı yoksa boş liste,
/// veritabanı varsa `group` tablosundan gerçek kayıtlar döner.
pub async fn search_servers(
    State(state): State<AppState>,
    Query(query): Query<SearchQuery>,
) -> Result<Json<ApiResponse<SearchResponse>>, AppError> {
    info!("sunucu arama: q={}", query.q);
    query
        .validate()
        .map_err(|e| AppError::Validation(e.to_string()))?;

    let mut servers: Vec<SearchServer> = vec![];
    if let Some(pool) = &state.db {
        let rows = em_store::search_groups(pool, 10)
            .await
            .map_err(|e| AppError::Database(e.to_string()))?;
        servers = rows
            .into_iter()
            .map(|r| SearchServer {
                id: r.id,
                name: r.name,
                nick: r.nick,
                description: r.description,
                group_id: r.id,
            })
            .collect();
    }

    Ok(Json(ApiResponse {
        status: "success".to_string(),
        data: SearchResponse { servers },
        message: "servers found".to_string(),
        code: String::new(),
    }))
}

/// Tüm API rotaları. State `with_state` ile en dışta verilir.
pub fn routes() -> Router<AppState> {
    Router::new().route("/servers/search", get(search_servers))
}

#[cfg(test)]
mod tests {
    use super::*;
    use validator::Validate;

    #[test]
    fn query_validation_rejects_short() {
        let q = SearchQuery { q: "a".to_string() };
        assert!(q.validate().is_err());
    }

    #[test]
    fn query_validation_accepts_valid() {
        let q = SearchQuery {
            q: "topluluk".to_string(),
        };
        assert!(q.validate().is_ok());
    }

    #[test]
    fn unauthorized_is_401_not_not_found() {
        let err = AppError::Unauthorized;
        let resp = err.into_response();
        assert_eq!(resp.status(), StatusCode::UNAUTHORIZED);
    }

    #[test]
    fn validation_is_422() {
        let err = AppError::Validation("en az 2 karakter gerekli".to_string());
        let resp = err.into_response();
        assert_eq!(resp.status(), StatusCode::UNPROCESSABLE_ENTITY);
    }

    #[test]
    fn response_shape_matches_go_envelope() {
        let resp = ApiResponse::<Vec<SearchServer>> {
            status: "success".to_string(),
            data: vec![],
            message: "populars".to_string(),
            code: String::new(),
        };
        let json = serde_json::to_string(&resp).unwrap();
        assert!(json.contains("\"status\":\"success\""));
        assert!(json.contains("\"data\":[]"));
        assert!(json.contains("\"message\":\"populars\""));
        assert!(json.contains("\"code\":\"\""));
    }
}
