//! Engelsiz Meydan — Rust sunucu giriş noktası.
//! `crates/api` rotalarını axum ile sunar.

use em_api::{routes, AppState};
use em_store::connect;
use std::net::SocketAddr;
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

#[tokio::main]
async fn main() {
    tracing_subscriber::registry()
        .with(tracing_subscriber::EnvFilter::new(
            std::env::var("RUST_LOG").unwrap_or_else(|_| "info".into()),
        ))
        .with(tracing_subscriber::fmt::layer())
        .init();

    let db = if let Ok(dsn) = std::env::var("MYSQL_DSN") {
        match connect(&dsn).await {
            Ok(pool) => {
                tracing::info!("veritabanına bağlandı");
                Some(pool)
            }
            Err(e) => {
                tracing::warn!("veritabanına bağlanılamadı: {e}");
                None
            }
        }
    } else {
        tracing::warn!("MYSQL_DSN tanımlanmamış, veritabanı olmadan çalışıyor");
        None
    };

    let app = routes().with_state(AppState { db });

    let addr = SocketAddr::from(([127, 0, 0, 1], 3070));
    tracing::info!(
        "rust api dinleniyor http://{} (apis 30301'de çalışmaya devam eder)",
        addr
    );

    let listener = tokio::net::TcpListener::bind(addr).await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
