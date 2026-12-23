-- 20261223_abuse_status.sql
-- abuse tablosuna moderasyon durum kolonlari + indeks ekler.
--   status      : sikayet durumu (open/reviewed/actioned/rejected)
--   resolved_by : durumu degistiren kullanici
--   resolved_at : durum degisiklik zamani
--   idx_abuse_status_id (status, id) : duruma gore kuyruk listesi
-- created_at EKLENMEZ: gecmis kayitlar icin yaniltici olur.
--
-- Idempotent: her oge information_schema uzerinden kontrol edilir; var olan atlanir.
-- Once ALGORITHM=INPLACE, LOCK=NONE denenir; desteklenmiyorsa guvenli varsayilan
-- ALTER TABLE algoritmasina dusulur ve sonuc raporlanir.
--
-- Kullanim:
--   D:\programs\mariadb\bin\mysql.exe --database=db_crty < install/migrations/20261223_abuse_status.sql
--
-- Not: DELIMITER yalnizca mysql/mariadb komut satiri istemcisinin destekledigi
-- bir yonergedir (sunucu tarafinda SQL degildir).

DELIMITER $$

DROP PROCEDURE IF EXISTS p_abuse_status_migrate$$
CREATE PROCEDURE p_abuse_status_migrate()
BEGIN
  DECLARE v_clauses VARCHAR(1024) DEFAULT '';
  DECLARE v_online_ok INT DEFAULT 0;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'abuse' AND COLUMN_NAME = 'status'
  ) THEN
    SET v_clauses = CONCAT(v_clauses, 'ADD COLUMN `status` varchar(16) NOT NULL DEFAULT ''open'', ');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'abuse' AND COLUMN_NAME = 'resolved_by'
  ) THEN
    SET v_clauses = CONCAT(v_clauses, 'ADD COLUMN `resolved_by` int(11) DEFAULT NULL, ');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'abuse' AND COLUMN_NAME = 'resolved_at'
  ) THEN
    SET v_clauses = CONCAT(v_clauses, 'ADD COLUMN `resolved_at` datetime DEFAULT NULL, ');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'abuse' AND INDEX_NAME = 'idx_abuse_status_id'
  ) THEN
    SET v_clauses = CONCAT(v_clauses, 'ADD INDEX `idx_abuse_status_id` (`status`, `id`), ');
  END IF;

  IF CHAR_LENGTH(v_clauses) > 0 THEN
    SET v_clauses = LEFT(v_clauses, CHAR_LENGTH(v_clauses) - 2);

    -- 1) ONLINE dene: ALGORITHM=INPLACE, LOCK=NONE
    BEGIN
      DECLARE v_failed INT DEFAULT 0;
      DECLARE CONTINUE HANDLER FOR SQLEXCEPTION SET v_failed = 1;
      SET @p_ddl = CONCAT('ALTER TABLE `abuse` ', v_clauses, ', ALGORITHM=INPLACE, LOCK=NONE');
      PREPARE p_stmt FROM @p_ddl;
      EXECUTE p_stmt;
      DEALLOCATE PREPARE p_stmt;
      IF v_failed = 0 THEN
        SET v_online_ok = 1;
      END IF;
    END;

    -- 2) ONLINE desteklenmiyorsa guvenli varsayilan
    IF v_online_ok = 0 THEN
      SET @p_ddl = CONCAT('ALTER TABLE `abuse` ', v_clauses);
      PREPARE p_stmt FROM @p_ddl;
      EXECUTE p_stmt;
      DEALLOCATE PREPARE p_stmt;
      SELECT 'FALLBACK: ALGORITHM=INPLACE, LOCK=NONE desteklenmedi; varsayilan ALTER TABLE algoritmasi kullanildi' AS abuse_migration;
    ELSE
      SELECT 'ONLINE: ALGORITHM=INPLACE, LOCK=NONE ile uygulandi' AS abuse_migration;
    END IF;
  ELSE
    SELECT 'ZATEN VARDI: degisiklik yok (DDL atlandi)' AS abuse_migration;
  END IF;
END$$

DELIMITER ;

CALL p_abuse_status_migrate();

DROP PROCEDURE IF EXISTS p_abuse_status_migrate;
