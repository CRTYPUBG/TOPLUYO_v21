-- 20261223_email_list_queue.sql
-- email_list'yi islenebilir bir e-posta kuyruguna cevirir:
--   sender   : `from` ayrilmis sozcugunun yeni adi (eski veri korunur)
--   status   : 0=kuyruk, 1=gonderildi, 2=hata
--   attempts : gonderim denemesi sayisi
--   error    : son hata metni (en fazla 512)
--   sent_at  : basarili gonderim zamani
--   idx_email_list_status_id (status, id) : kuyruk tuketimi
--   idx_email_list_created_at (created_at): temizlik
--
-- Idempotent: her oge information_schema uzerinden kontrol edilir; var olan atlanir.
-- Once ALGORITHM=INPLACE, LOCK=NONE denenir; desteklenmiyorsa guvenli varsayilan
-- ALTER TABLE algoritmasina dusulur ve sonuc raporlanir.
--
-- Var olan satirlar, status kolonu bu calistirmada eklendiyse "gonderildi"
-- sayilir (status=1): eski gonderici onlari zaten islemis olabilecegi icin
-- mukerrer e-posta atilmaz.
--
-- Gonderici servis sozlesmesi (kuyrugu tuketen taraf):
--   basarili : UPDATE email_list SET status=1, sent_at=NOW(), attempts=attempts+1, error='' WHERE id=?
--   hatali   : UPDATE email_list SET status=2, attempts=attempts+1, error=? WHERE id=?
--   `from` kolonu artik `sender`; eski sorgular guncellenmeli.
--
-- Kullanim:
--   D:\programs\mariadb\bin\mysql.exe --database=db_crty < install/migrations/20261223_email_list_queue.sql

DELIMITER $$

DROP PROCEDURE IF EXISTS p_email_list_queue_migrate$$
CREATE PROCEDURE p_email_list_queue_migrate()
BEGIN
  DECLARE v_clauses VARCHAR(2048) DEFAULT '';
  DECLARE v_online_ok INT DEFAULT 0;
  DECLARE v_added_status INT DEFAULT 0;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'email_list' AND COLUMN_NAME = 'status'
  ) THEN
    SET v_clauses = CONCAT(v_clauses, 'ADD COLUMN `status` tinyint(4) NOT NULL DEFAULT 0, ');
    SET v_added_status = 1;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'email_list' AND COLUMN_NAME = 'sent_at'
  ) THEN
    SET v_clauses = CONCAT(v_clauses, 'ADD COLUMN `sent_at` datetime DEFAULT NULL, ');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'email_list' AND COLUMN_NAME = 'error'
  ) THEN
    SET v_clauses = CONCAT(v_clauses, 'ADD COLUMN `error` varchar(512) NOT NULL DEFAULT '''', ');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'email_list' AND COLUMN_NAME = 'attempts'
  ) THEN
    SET v_clauses = CONCAT(v_clauses, 'ADD COLUMN `attempts` int(11) NOT NULL DEFAULT 0, ');
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'email_list' AND COLUMN_NAME = 'from'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'email_list' AND COLUMN_NAME = 'sender'
  ) THEN
    SET v_clauses = CONCAT(v_clauses, 'CHANGE COLUMN `from` `sender` varchar(255) NOT NULL DEFAULT '''', ');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'email_list' AND INDEX_NAME = 'idx_email_list_status_id'
  ) THEN
    SET v_clauses = CONCAT(v_clauses, 'ADD INDEX `idx_email_list_status_id` (`status`, `id`), ');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'email_list' AND INDEX_NAME = 'idx_email_list_created_at'
  ) THEN
    SET v_clauses = CONCAT(v_clauses, 'ADD INDEX `idx_email_list_created_at` (`created_at`), ');
  END IF;

  IF CHAR_LENGTH(v_clauses) > 0 THEN
    SET v_clauses = LEFT(v_clauses, CHAR_LENGTH(v_clauses) - 2);

    -- 1) ONLINE dene: ALGORITHM=INPLACE, LOCK=NONE
    BEGIN
      DECLARE v_failed INT DEFAULT 0;
      DECLARE CONTINUE HANDLER FOR SQLEXCEPTION SET v_failed = 1;
      SET @p_ddl = CONCAT('ALTER TABLE `email_list` ', v_clauses, ', ALGORITHM=INPLACE, LOCK=NONE');
      PREPARE p_stmt FROM @p_ddl;
      EXECUTE p_stmt;
      DEALLOCATE PREPARE p_stmt;
      IF v_failed = 0 THEN
        SET v_online_ok = 1;
      END IF;
    END;

    -- 2) ONLINE desteklenmiyorsa guvenli varsayilan
    IF v_online_ok = 0 THEN
      SET @p_ddl = CONCAT('ALTER TABLE `email_list` ', v_clauses);
      PREPARE p_stmt FROM @p_ddl;
      EXECUTE p_stmt;
      DEALLOCATE PREPARE p_stmt;
      SELECT 'FALLBACK: ALGORITHM=INPLACE, LOCK=NONE desteklenmedi; varsayilan ALTER TABLE algoritmasi kullanildi' AS email_list_migration;
    ELSE
      SELECT 'ONLINE: ALGORITHM=INPLACE, LOCK=NONE ile uygulandi' AS email_list_migration;
    END IF;

    IF v_added_status = 1 THEN
      UPDATE `email_list` SET `status` = 1, `attempts` = 1, `sent_at` = `created_at` WHERE `status` = 0;
    END IF;
  ELSE
    SELECT 'ZATEN VARDI: degisiklik yok (DDL atlandi)' AS email_list_migration;
  END IF;
END$$

DELIMITER ;

CALL p_email_list_queue_migrate();

DROP PROCEDURE p_email_list_queue_migrate;
