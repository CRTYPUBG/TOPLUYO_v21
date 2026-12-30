-- 20261223_user_email_verify.sql
-- E-posta dogrulama kodunu guvenli hale getirir:
--   email_verify_expire  : kodun son gecerlilik zamani (unix; 0 = eski/suresiz)
--   email_verify_sent_at : son gonderim zamani (yeniden gonderme icin)
--   idx_user_email_verify_code : kod/hash aramasi
--
-- Mevcut duz metin kodlar sha256 ozetine cevrilir; e-postadaki ham kod
-- hash'lenerek eslesmeye devam eder. Donusum yalnizca 64 karakter olmayan
-- degerlere uygulanir, boylece migration tekrar calistirilabilir.
--
-- Idempotent: her oge information_schema uzerinden kontrol edilir; var olan atlanir.
-- Once ALGORITHM=INPLACE, LOCK=NONE denenir; desteklenmiyorsa guvenli varsayilan
-- ALTER TABLE algoritmasina dusulur ve sonuc raporlanir.
--
-- Kullanim:
--   D:\programs\mariadb\bin\mysql.exe --database=db_crty < install/migrations/20261223_user_email_verify.sql

DELIMITER $$

DROP PROCEDURE IF EXISTS p_user_email_verify_migrate$$
CREATE PROCEDURE p_user_email_verify_migrate()
BEGIN
  DECLARE v_clauses VARCHAR(1024) DEFAULT '';
  DECLARE v_online_ok INT DEFAULT 0;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'user' AND COLUMN_NAME = 'email_verify_expire'
  ) THEN
    SET v_clauses = CONCAT(v_clauses, 'ADD COLUMN `email_verify_expire` int(11) NOT NULL DEFAULT 0, ');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'user' AND COLUMN_NAME = 'email_verify_sent_at'
  ) THEN
    SET v_clauses = CONCAT(v_clauses, 'ADD COLUMN `email_verify_sent_at` int(11) NOT NULL DEFAULT 0, ');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'user' AND INDEX_NAME = 'idx_user_email_verify_code'
  ) THEN
    SET v_clauses = CONCAT(v_clauses, 'ADD INDEX `idx_user_email_verify_code` (`email_verify_code`), ');
  END IF;

  IF CHAR_LENGTH(v_clauses) > 0 THEN
    SET v_clauses = LEFT(v_clauses, CHAR_LENGTH(v_clauses) - 2);

    -- 1) ONLINE dene: ALGORITHM=INPLACE, LOCK=NONE
    BEGIN
      DECLARE v_failed INT DEFAULT 0;
      DECLARE CONTINUE HANDLER FOR SQLEXCEPTION SET v_failed = 1;
      SET @p_ddl = CONCAT('ALTER TABLE `user` ', v_clauses, ', ALGORITHM=INPLACE, LOCK=NONE');
      PREPARE p_stmt FROM @p_ddl;
      EXECUTE p_stmt;
      DEALLOCATE PREPARE p_stmt;
      IF v_failed = 0 THEN
        SET v_online_ok = 1;
      END IF;
    END;

    -- 2) ONLINE desteklenmiyorsa guvenli varsayilan
    IF v_online_ok = 0 THEN
      SET @p_ddl = CONCAT('ALTER TABLE `user` ', v_clauses);
      PREPARE p_stmt FROM @p_ddl;
      EXECUTE p_stmt;
      DEALLOCATE PREPARE p_stmt;
      SELECT 'FALLBACK: ALGORITHM=INPLACE, LOCK=NONE desteklenmedi; varsayilan ALTER TABLE algoritmasi kullanildi' AS user_email_verify_migration;
    ELSE
      SELECT 'ONLINE: ALGORITHM=INPLACE, LOCK=NONE ile uygulandi' AS user_email_verify_migration;
    END IF;
  ELSE
    SELECT 'ZATEN VARDI: degisiklik yok (DDL atlandi)' AS user_email_verify_migration;
  END IF;

  -- Duz metin kodlari sha256 ozetine cevir (64 karakter olanlar zaten hash).
  UPDATE `user`
  SET `email_verify_code` = SHA2(`email_verify_code`, 256)
  WHERE `email_verify_code` <> '' AND CHAR_LENGTH(`email_verify_code`) <> 64;
END$$

DELIMITER ;

CALL p_user_email_verify_migrate();

DROP PROCEDURE p_user_email_verify_migrate;
