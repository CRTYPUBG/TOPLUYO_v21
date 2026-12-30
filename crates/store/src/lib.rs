//! Engelsiz Meydan — sqlx + redis storage layer.

use sqlx::mysql::{MySqlConnectOptions, MySqlPool, MySqlPoolOptions};
use sqlx::Row;
use std::str::FromStr;
use std::time::Duration;

pub type DbPool = MySqlPool;

/// `MYSQL_DSN` ortam değişkeninden havuz oluşturur.
/// Örn: `kullanici:parola@tcp(127.0.0.1:3306)/db?charset=utf8mb4`
pub async fn connect(dsn: &str) -> Result<DbPool, sqlx::Error> {
    let opts = MySqlConnectOptions::from_str(dsn)?;
    MySqlPoolOptions::new()
        .max_connections(10)
        .min_connections(1)
        .acquire_timeout(Duration::from_secs(10))
        .idle_timeout(Duration::from_secs(600))
        .connect_with(opts)
        .await
}

/// `group` tablosundan kısa sunucu listesi (Go `List_Group_Popular` alanlarının alt kümesi).
#[derive(Debug, Clone)]
pub struct GroupRow {
    pub id: i64,
    pub name: String,
    pub nick: String,
    pub description: String,
}

/// Sunucuları getirir. Parametreli sorgu, `limit` bağlanır.
pub async fn search_groups(pool: &DbPool, limit: i64) -> Result<Vec<GroupRow>, sqlx::Error> {
    let rows = sqlx::query(
        "SELECT `id`, `name`, `nick`, `description` FROM `group` ORDER BY `id` LIMIT ?",
    )
    .bind(limit)
    .fetch_all(pool)
    .await?;

    Ok(rows
        .into_iter()
        .map(|row| GroupRow {
            id: row.try_get("id").unwrap_or(0),
            name: row.try_get("name").unwrap_or_default(),
            nick: row.try_get("nick").unwrap_or_default(),
            description: row.try_get("description").unwrap_or_default(),
        })
        .collect())
}
