-- =====================================================================
-- CSV kolonlari -> join tablolari  (Asama 0-2: sema + backfill)
-- Tarih    : 2026-12-23
-- Veritabani: db_crty
-- Idempotent: CREATE TABLE IF NOT EXISTS + ON DUPLICATE KEY UPDATE
-- NOT: Uygulama kodu, dual-write ve CSV kolonlarinin kaldirilmasi bu
--      migration'in kapsami DISINDADIR (Asama 3+).
-- =====================================================================

-- Uzun CSV'ler (member.role_ids 2048 vb.) icin oneri sinirini yukselt.
-- Sadece bu oturumu etkiler; veri/sema degisikligi degildir.
SET SESSION max_recursive_iterations = 1000000;

-- ---------------------------------------------------------------------
-- 1) Sema
-- ---------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `member_role` (
  `member_id` int(11) NOT NULL,
  `role_id` int(11) NOT NULL,
  PRIMARY KEY (`member_id`,`role_id`),
  KEY `idx_member_role_role_id` (`role_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `member_crew` (
  `member_id` int(11) NOT NULL,
  `crew_id` int(11) NOT NULL,
  PRIMARY KEY (`member_id`,`crew_id`),
  KEY `idx_member_crew_crew_id` (`crew_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `channel_role_permission` (
  `channel_id` int(11) NOT NULL,
  `permission` enum('read','write','control') NOT NULL,
  `role_id` int(11) NOT NULL,
  PRIMARY KEY (`channel_id`,`permission`,`role_id`),
  KEY `idx_channel_role_permission_role` (`role_id`,`permission`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `channel_user_permission` (
  `channel_id` int(11) NOT NULL,
  `permission` enum('read','write','control') NOT NULL,
  `user_id` int(11) NOT NULL,
  `is_allow` tinyint(1) NOT NULL COMMENT '1=plus (izin), 0=minus (yasak)',
  PRIMARY KEY (`channel_id`,`permission`,`user_id`,`is_allow`),
  KEY `idx_channel_user_permission_user` (`user_id`,`permission`,`channel_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `user_badge` (
  `user_id` int(11) NOT NULL,
  `badge_id` int(11) NOT NULL,
  PRIMARY KEY (`user_id`,`badge_id`),
  KEY `idx_user_badge_badge_id` (`badge_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `team_member` (
  `team_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  PRIMARY KEY (`team_id`,`user_id`),
  KEY `idx_team_member_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 2) Backfill
--    Ortak desen: recursive CTE ile CSV'yi virgulden parcala,
--    SplitInt ile ayni kurallar (bos parca ve sayisal olmayan atlanir).
--    Ayni id bir kez yazilir: ON DUPLICATE KEY UPDATE.
-- ---------------------------------------------------------------------

-- member.role_ids -> member_role
INSERT INTO `member_role` (`member_id`, `role_id`)
WITH RECURSIVE `split` AS (
  SELECT `id` AS `member_id`,
         TRIM(SUBSTRING_INDEX(`role_ids`, ',', 1)) AS `token`,
         CASE WHEN LOCATE(',', `role_ids`) > 0
              THEN SUBSTRING(`role_ids`, LOCATE(',', `role_ids`) + 1)
              ELSE '' END AS `rest`
  FROM `member`
  WHERE `role_ids` <> ''
  UNION ALL
  SELECT `member_id`,
         TRIM(SUBSTRING_INDEX(`rest`, ',', 1)),
         CASE WHEN LOCATE(',', `rest`) > 0
              THEN SUBSTRING(`rest`, LOCATE(',', `rest`) + 1)
              ELSE '' END
  FROM `split`
  WHERE `rest` <> ''
)
SELECT `member_id`, CAST(`token` AS SIGNED) AS `role_id`
FROM `split`
WHERE `token` REGEXP '^[[:space:]]*-?[0-9]+[[:space:]]*$'
ON DUPLICATE KEY UPDATE `role_id` = VALUES(`role_id`);

-- member.crew_ids -> member_crew
INSERT INTO `member_crew` (`member_id`, `crew_id`)
WITH RECURSIVE `split` AS (
  SELECT `id` AS `member_id`,
         TRIM(SUBSTRING_INDEX(`crew_ids`, ',', 1)) AS `token`,
         CASE WHEN LOCATE(',', `crew_ids`) > 0
              THEN SUBSTRING(`crew_ids`, LOCATE(',', `crew_ids`) + 1)
              ELSE '' END AS `rest`
  FROM `member`
  WHERE `crew_ids` <> ''
  UNION ALL
  SELECT `member_id`,
         TRIM(SUBSTRING_INDEX(`rest`, ',', 1)),
         CASE WHEN LOCATE(',', `rest`) > 0
              THEN SUBSTRING(`rest`, LOCATE(',', `rest`) + 1)
              ELSE '' END
  FROM `split`
  WHERE `rest` <> ''
)
SELECT `member_id`, CAST(`token` AS SIGNED) AS `crew_id`
FROM `split`
WHERE `token` REGEXP '^[[:space:]]*-?[0-9]+[[:space:]]*$'
ON DUPLICATE KEY UPDATE `crew_id` = VALUES(`crew_id`);

-- channel.read/write/control_role_ids -> channel_role_permission
INSERT INTO `channel_role_permission` (`channel_id`, `permission`, `role_id`)
WITH RECURSIVE `split` AS (
  SELECT `id` AS `channel_id`, CAST('read' AS CHAR(7)) AS `permission`,
         TRIM(SUBSTRING_INDEX(`read_role_ids`, ',', 1)) AS `token`,
         CASE WHEN LOCATE(',', `read_role_ids`) > 0
              THEN SUBSTRING(`read_role_ids`, LOCATE(',', `read_role_ids`) + 1)
              ELSE '' END AS `rest`
  FROM `channel` WHERE `read_role_ids` <> ''
  UNION ALL
  SELECT `id`, 'write',
         TRIM(SUBSTRING_INDEX(`write_role_ids`, ',', 1)),
         CASE WHEN LOCATE(',', `write_role_ids`) > 0
              THEN SUBSTRING(`write_role_ids`, LOCATE(',', `write_role_ids`) + 1)
              ELSE '' END
  FROM `channel` WHERE `write_role_ids` <> ''
  UNION ALL
  SELECT `id`, 'control',
         TRIM(SUBSTRING_INDEX(`control_role_ids`, ',', 1)),
         CASE WHEN LOCATE(',', `control_role_ids`) > 0
              THEN SUBSTRING(`control_role_ids`, LOCATE(',', `control_role_ids`) + 1)
              ELSE '' END
  FROM `channel` WHERE `control_role_ids` <> ''
  UNION ALL
  SELECT `channel_id`, `permission`,
         TRIM(SUBSTRING_INDEX(`rest`, ',', 1)),
         CASE WHEN LOCATE(',', `rest`) > 0
              THEN SUBSTRING(`rest`, LOCATE(',', `rest`) + 1)
              ELSE '' END
  FROM `split`
  WHERE `rest` <> ''
)
SELECT `channel_id`, `permission`, CAST(`token` AS SIGNED) AS `role_id`
FROM `split`
WHERE `token` REGEXP '^[[:space:]]*-?[0-9]+[[:space:]]*$'
ON DUPLICATE KEY UPDATE `role_id` = VALUES(`role_id`);

-- channel.*_plus/minus_user_ids -> channel_user_permission
INSERT INTO `channel_user_permission` (`channel_id`, `permission`, `user_id`, `is_allow`)
WITH RECURSIVE `split` AS (
  SELECT `id` AS `channel_id`, CAST('read' AS CHAR(7)) AS `permission`, 1 AS `is_allow`,
         TRIM(SUBSTRING_INDEX(`read_plus_user_ids`, ',', 1)) AS `token`,
         CASE WHEN LOCATE(',', `read_plus_user_ids`) > 0
              THEN SUBSTRING(`read_plus_user_ids`, LOCATE(',', `read_plus_user_ids`) + 1)
              ELSE '' END AS `rest`
  FROM `channel` WHERE `read_plus_user_ids` <> ''
  UNION ALL
  SELECT `id`, 'read', 0,
         TRIM(SUBSTRING_INDEX(`read_minus_user_ids`, ',', 1)),
         CASE WHEN LOCATE(',', `read_minus_user_ids`) > 0
              THEN SUBSTRING(`read_minus_user_ids`, LOCATE(',', `read_minus_user_ids`) + 1)
              ELSE '' END
  FROM `channel` WHERE `read_minus_user_ids` <> ''
  UNION ALL
  SELECT `id`, 'write', 1,
         TRIM(SUBSTRING_INDEX(`write_plus_user_ids`, ',', 1)),
         CASE WHEN LOCATE(',', `write_plus_user_ids`) > 0
              THEN SUBSTRING(`write_plus_user_ids`, LOCATE(',', `write_plus_user_ids`) + 1)
              ELSE '' END
  FROM `channel` WHERE `write_plus_user_ids` <> ''
  UNION ALL
  SELECT `id`, 'write', 0,
         TRIM(SUBSTRING_INDEX(`write_minus_user_ids`, ',', 1)),
         CASE WHEN LOCATE(',', `write_minus_user_ids`) > 0
              THEN SUBSTRING(`write_minus_user_ids`, LOCATE(',', `write_minus_user_ids`) + 1)
              ELSE '' END
  FROM `channel` WHERE `write_minus_user_ids` <> ''
  UNION ALL
  SELECT `id`, 'control', 1,
         TRIM(SUBSTRING_INDEX(`control_plus_user_ids`, ',', 1)),
         CASE WHEN LOCATE(',', `control_plus_user_ids`) > 0
              THEN SUBSTRING(`control_plus_user_ids`, LOCATE(',', `control_plus_user_ids`) + 1)
              ELSE '' END
  FROM `channel` WHERE `control_plus_user_ids` <> ''
  UNION ALL
  SELECT `id`, 'control', 0,
         TRIM(SUBSTRING_INDEX(`control_minus_user_ids`, ',', 1)),
         CASE WHEN LOCATE(',', `control_minus_user_ids`) > 0
              THEN SUBSTRING(`control_minus_user_ids`, LOCATE(',', `control_minus_user_ids`) + 1)
              ELSE '' END
  FROM `channel` WHERE `control_minus_user_ids` <> ''
  UNION ALL
  SELECT `channel_id`, `permission`, `is_allow`,
         TRIM(SUBSTRING_INDEX(`rest`, ',', 1)),
         CASE WHEN LOCATE(',', `rest`) > 0
              THEN SUBSTRING(`rest`, LOCATE(',', `rest`) + 1)
              ELSE '' END
  FROM `split`
  WHERE `rest` <> ''
)
SELECT `channel_id`, `permission`, CAST(`token` AS SIGNED) AS `user_id`, `is_allow`
FROM `split`
WHERE `token` REGEXP '^[[:space:]]*-?[0-9]+[[:space:]]*$'
ON DUPLICATE KEY UPDATE `is_allow` = VALUES(`is_allow`);

-- user.badges -> user_badge
INSERT INTO `user_badge` (`user_id`, `badge_id`)
WITH RECURSIVE `split` AS (
  SELECT `id` AS `user_id`,
         TRIM(SUBSTRING_INDEX(`badges`, ',', 1)) AS `token`,
         CASE WHEN LOCATE(',', `badges`) > 0
              THEN SUBSTRING(`badges`, LOCATE(',', `badges`) + 1)
              ELSE '' END AS `rest`
  FROM `user`
  WHERE `badges` <> ''
  UNION ALL
  SELECT `user_id`,
         TRIM(SUBSTRING_INDEX(`rest`, ',', 1)),
         CASE WHEN LOCATE(',', `rest`) > 0
              THEN SUBSTRING(`rest`, LOCATE(',', `rest`) + 1)
              ELSE '' END
  FROM `split`
  WHERE `rest` <> ''
)
SELECT `user_id`, CAST(`token` AS SIGNED) AS `badge_id`
FROM `split`
WHERE `token` REGEXP '^[[:space:]]*-?[0-9]+[[:space:]]*$'
ON DUPLICATE KEY UPDATE `badge_id` = VALUES(`badge_id`);

-- team.member_ids -> team_member
INSERT INTO `team_member` (`team_id`, `user_id`)
WITH RECURSIVE `split` AS (
  SELECT `id` AS `team_id`,
         TRIM(SUBSTRING_INDEX(`member_ids`, ',', 1)) AS `token`,
         CASE WHEN LOCATE(',', `member_ids`) > 0
              THEN SUBSTRING(`member_ids`, LOCATE(',', `member_ids`) + 1)
              ELSE '' END AS `rest`
  FROM `team`
  WHERE `member_ids` <> ''
  UNION ALL
  SELECT `team_id`,
         TRIM(SUBSTRING_INDEX(`rest`, ',', 1)),
         CASE WHEN LOCATE(',', `rest`) > 0
              THEN SUBSTRING(`rest`, LOCATE(',', `rest`) + 1)
              ELSE '' END
  FROM `split`
  WHERE `rest` <> ''
)
SELECT `team_id`, CAST(`token` AS SIGNED) AS `user_id`
FROM `split`
WHERE `token` REGEXP '^[[:space:]]*-?[0-9]+[[:space:]]*$'
ON DUPLICATE KEY UPDATE `user_id` = VALUES(`user_id`);
