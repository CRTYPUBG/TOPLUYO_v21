-- 20261223_p0_indexes.sql
-- P0 performans indeksleri (yalnizca EKLEME; indeks silme/degistirme yok).
--
-- Neden idempotent prosedur: MariaDB 11.4 "CREATE INDEX IF NOT EXISTS" desteklemez.
-- Bu yuzden information_schema.STATISTICS uzerinden indeks adi kontrol edilir;
-- yoksa ALTER TABLE ... ADD INDEX ..., ALGORITHM=INPLACE, LOCK=NONE calistirilir.
-- ALGORITHM=INPLACE, LOCK=NONE basarisiz olursa migration HATA verir ve durur;
-- otomatik olarak daha kilitli bir alternatife DUSMEZ.
--
-- Kullanim:
--   D:\programs\mariadb\bin\mysql.exe --database=db_crty < install/migrations/20261223_p0_indexes.sql
--
-- Not: DELIMITER yalnizca mysql/mariadb komut satiri istemcisinin destekledigi
-- bir yonergedir (sunucu tarafinda SQL degildir).

DELIMITER $$

DROP PROCEDURE IF EXISTS p0_add_index_if_missing$$
CREATE PROCEDURE p0_add_index_if_missing(
  IN p_table VARCHAR(64),
  IN p_index VARCHAR(64),
  IN p_columns VARCHAR(255)
)
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = p_table
      AND INDEX_NAME = p_index
  ) THEN
    SELECT CONCAT(p_table, '.', p_index, ': ZATEN VARDI (DDL atlandi)') AS p0_index_status;
  ELSE
    SET @p0_ddl = CONCAT(
      'ALTER TABLE `', p_table, '` ADD INDEX `', p_index, '` (', p_columns, ')',
      ', ALGORITHM=INPLACE, LOCK=NONE'
    );
    PREPARE p0_stmt FROM @p0_ddl;
    EXECUTE p0_stmt;
    DEALLOCATE PREPARE p0_stmt;
    SELECT CONCAT(p_table, '.', p_index, ': EKLENDI') AS p0_index_status;
  END IF;
END$$

DELIMITER ;

-- limit: limiter sayimi + eski kayit temizligi
CALL p0_add_index_if_missing('limit', 'idx_limit_user_ns_created', '`user_id`, `namespace`, `created_at`');
CALL p0_add_index_if_missing('limit', 'idx_limit_created_at', '`created_at`');

-- notification: kullanici bildirim listesi + kaynak post/grup filtreleri
CALL p0_add_index_if_missing('notification', 'idx_notification_user_id_id', '`user_id`, `id`');
CALL p0_add_index_if_missing('notification', 'idx_notification_source_post_id', '`source_post_id`, `id`');
CALL p0_add_index_if_missing('notification', 'idx_notification_source_group_id', '`source_group_id`');

-- message: sohbet listesi, okunmamis sayaci, okundu isaretleme
CALL p0_add_index_if_missing('message', 'idx_message_source_target_id', '`source_user_id`, `target_user_id`, `id`');
CALL p0_add_index_if_missing('message', 'idx_message_target_source', '`target_user_id`, `source_user_id`, `seen`');

-- post: kanal akisi + code ile arama
CALL p0_add_index_if_missing('post', 'idx_post_channel_hide_id', '`channel_id`, `hide`, `id`');
CALL p0_add_index_if_missing('post', 'idx_post_channel_code', '`channel_id`, `code`');

-- post_log: post duzenleme gecmisi
CALL p0_add_index_if_missing('post_log', 'idx_post_log_post_id', '`post_id`');

-- follow: arkadas listesi / bekleyen istekler (OR sorgulari)
CALL p0_add_index_if_missing('follow', 'idx_follow_target_source', '`target_id`, `source_id`');
CALL p0_add_index_if_missing('follow', 'idx_follow_source_accept', '`source_id`, `accept`');

-- group: sahibine gore grup listesi
CALL p0_add_index_if_missing('group', 'idx_group_owner_id', '`owner_id`');

-- app: kullanici uygulamalari + market listesi
CALL p0_add_index_if_missing('app', 'idx_app_user_id', '`user_id`');
CALL p0_add_index_if_missing('app', 'idx_app_verify_hide', '`verify`, `hide`, `id`');

-- turbo_transfer_history: gonderim/alis gecmisi
CALL p0_add_index_if_missing('turbo_transfer_history', 'idx_tth_source_id', '`source_user_id`, `id`');
CALL p0_add_index_if_missing('turbo_transfer_history', 'idx_tth_target_id', '`target_user_id`, `id`');

DROP PROCEDURE IF EXISTS p0_add_index_if_missing;
