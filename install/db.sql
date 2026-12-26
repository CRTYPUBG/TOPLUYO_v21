CREATE TABLE IF NOT EXISTS `abuse` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `type` varchar(32) NOT NULL,
  `post_id` int(11) NOT NULL,
  `reporter_user_id` int(11) NOT NULL,
  `reporter_user_text` text NOT NULL,
  `status` varchar(16) NOT NULL DEFAULT 'open',
  `resolved_by` int(11) DEFAULT NULL,
  `resolved_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_abuse_status_id` (`status`,`id`),
  KEY `idx_abuse_queue` (`type`,`status`,`id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE IF NOT EXISTS `app` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `nick` varchar(255) NOT NULL DEFAULT '',
  `name` varchar(255) NOT NULL,
  `image` varchar(255) NOT NULL,
  `description` varchar(2048) NOT NULL,
  `link` varchar(255) NOT NULL,
  `webhook` varchar(1024) NOT NULL DEFAULT '',
  `price` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `group_id` int(11) DEFAULT -1,
  `app_type_id` int(11) NOT NULL DEFAULT 10,
  `css` longtext NOT NULL,
  `verify` int(11) NOT NULL DEFAULT 0,
  `icon` varchar(255) NOT NULL DEFAULT '',
  `disabled` int(11) NOT NULL DEFAULT 0,
  `reason` varchar(1024) NOT NULL DEFAULT '',
  `waiting_verify` int(11) NOT NULL DEFAULT 0,
  `hide` int(11) NOT NULL DEFAULT 0,
  `api_token` varchar(32) NOT NULL DEFAULT '',
  `client_key` varchar(64) NOT NULL DEFAULT '',
  `blocked` int(11) NOT NULL DEFAULT 0,
  `blocked_reason` varchar(256) NOT NULL DEFAULT '',
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_app_user_id` (`user_id`),
  KEY `idx_app_verify_hide` (`verify`,`hide`,`id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `app_comment` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `app_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `rate` int(11) NOT NULL,
  `text` varchar(256) NOT NULL DEFAULT '',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `app_id` (`app_id`,`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `app_library` (
  `user_id` int(11) NOT NULL,
  `app_id` int(11) NOT NULL,
  UNIQUE KEY `user_id` (`user_id`,`app_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `app_revision` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `app_id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL DEFAULT '',
  `description` varchar(2048) NOT NULL DEFAULT '',
  `image` varchar(128) NOT NULL DEFAULT '',
  `icon` varchar(128) NOT NULL DEFAULT '',
  `app_type_id` int(11) NOT NULL DEFAULT 0,
  `link` varchar(255) NOT NULL DEFAULT '',
  `webhook` varchar(256) NOT NULL DEFAULT '',
  `css` longtext NOT NULL,
  `reason` varchar(1024) NOT NULL DEFAULT '',
  `request` int(11) NOT NULL DEFAULT 0,
  `request_time` datetime NOT NULL DEFAULT '2024-10-29 19:23:00',
  `verified` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `app_type` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `auth` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `app_id` int(11) NOT NULL,
  `auth_code` varchar(64) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `badge` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `group_id` int(11) NOT NULL DEFAULT 1,
  `nick` varchar(64) NOT NULL DEFAULT '',
  `name` varchar(255) NOT NULL,
  `description` varchar(255) NOT NULL,
  `image` varchar(255) NOT NULL,
  `used` int(11) NOT NULL,
  `total` int(11) NOT NULL,
  `user_ids` text NOT NULL DEFAULT '',
  `block` tinyint(4) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `badge_log` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `group_id` int(11) NOT NULL,
  `badge_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `block` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `target_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`,`target_id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `channel` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `image` varchar(128) NOT NULL DEFAULT '',
  `nick` varchar(255) NOT NULL,
  `title` varchar(255) NOT NULL DEFAULT '',
  `description` varchar(255) NOT NULL DEFAULT '',
  `color` varchar(7) NOT NULL DEFAULT '#000000',
  `type` int(11) NOT NULL,
  `group_id` int(11) NOT NULL,
  `data` text NOT NULL,
  `read_role_ids` varchar(255) NOT NULL,
  `write_role_ids` varchar(255) NOT NULL,
  `control_role_ids` varchar(255) NOT NULL,
  `read_plus_user_ids` text NOT NULL,
  `read_minus_user_ids` text NOT NULL,
  `write_plus_user_ids` text NOT NULL,
  `write_minus_user_ids` text NOT NULL,
  `control_plus_user_ids` text NOT NULL,
  `control_minus_user_ids` text NOT NULL,
  `order` int(11) NOT NULL DEFAULT 99999999,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `group_id_nick_unique` (`nick`,`group_id`),
  KEY `nick` (`nick`),
  KEY `group_id` (`group_id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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

CREATE TABLE IF NOT EXISTS `crew` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `group_id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `color` varchar(255) NOT NULL,
  `order` int(11) NOT NULL DEFAULT 9999999,
  `image` varchar(255) NOT NULL DEFAULT '',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `email_list` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `address` varchar(255) NOT NULL,
  `subject` text NOT NULL,
  `body` text NOT NULL,
  `sender` varchar(255) NOT NULL DEFAULT '',
  `status` tinyint(4) NOT NULL DEFAULT 0,
  `attempts` int(11) NOT NULL DEFAULT 0,
  `error` varchar(512) NOT NULL DEFAULT '',
  `sent_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_email_list_status_id` (`status`,`id`),
  KEY `idx_email_list_created_at` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `favorite` (
  `user_id` int(11) NOT NULL,
  `channel_id` int(11) NOT NULL,
  UNIQUE KEY `user_id` (`user_id`,`channel_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `follow` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `source_id` int(11) NOT NULL,
  `target_id` int(11) NOT NULL,
  `accept` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `accepted_at` datetime DEFAULT NULL ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `source_id` (`source_id`,`target_id`),
  KEY `idx_follow_target_source` (`target_id`,`source_id`),
  KEY `idx_follow_source_accept` (`source_id`,`accept`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `group` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nick` varchar(255) NOT NULL DEFAULT '',
  `name` varchar(255) NOT NULL DEFAULT '',
  `description` varchar(255) NOT NULL DEFAULT '',
  `color` varchar(255) NOT NULL DEFAULT '',
  `image` varchar(255) NOT NULL DEFAULT '',
  `background` varchar(255) NOT NULL DEFAULT '',
  `home` text NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `everyone_member` int(11) NOT NULL DEFAULT 1,
  `owner_id` int(11) NOT NULL,
  `discover_me` int(11) NOT NULL DEFAULT 0,
  `partner_status` int(11) NOT NULL DEFAULT 0,
  `blocked` int(11) NOT NULL DEFAULT 0,
  `show_order` int(11) NOT NULL DEFAULT 0,
  `social_youtube` varchar(255) NOT NULL DEFAULT '',
  `social_instagram` varchar(255) NOT NULL DEFAULT '',
  `social_linkedin` varchar(255) NOT NULL DEFAULT '',
  `social_kick` varchar(255) NOT NULL DEFAULT '',
  `social_steam` varchar(255) NOT NULL DEFAULT '',
  `social_tiktok` varchar(255) NOT NULL DEFAULT '',
  `social_github` varchar(255) NOT NULL DEFAULT '',
  `social_twitch` varchar(255) NOT NULL DEFAULT '',
  `social_x` varchar(255) NOT NULL DEFAULT '',
  `bynogame_link` varchar(255) NOT NULL DEFAULT '',
  `model` int(11) NOT NULL DEFAULT 0,
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `show_kick_chat` int(11) NOT NULL DEFAULT 0,
  `google_meta_code` varchar(255) NOT NULL DEFAULT '',
  `restream_io_chat_link` varchar(255) NOT NULL DEFAULT '',
  `abuse_filter` int(11) NOT NULL DEFAULT 0,
  `level` int(11) NOT NULL DEFAULT 0,
  `turbo` decimal(7,2) NOT NULL DEFAULT 0.00,
  `multiple_team_join` int(11) NOT NULL DEFAULT 0,
  `everyone_create_team` int(11) NOT NULL DEFAULT 0,
  `first_sort_teams` int(11) NOT NULL DEFAULT 0,
  `enable_ads` int(11) NOT NULL DEFAULT 0,
  `readonly_member_count` int(11) NOT NULL DEFAULT 1,
  `readonly_joinlist_count` int(11) NOT NULL DEFAULT 0,
  `readonly_group_level` float NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `nick` (`nick`),
  KEY `idx_group_owner_id` (`owner_id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `group_joinlist` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `group_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`,`group_id`),
  KEY `group_id` (`group_id`),
  KEY `user_id_2` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `library` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `app_id` int(11) NOT NULL,
  `group_id` int(11) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='table:library:Yüklenmiş Uygulamalar';

CREATE TABLE IF NOT EXISTS `limit` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `namespace` varchar(64) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `namespace` (`namespace`),
  KEY `idx_limit_user_ns_created` (`user_id`,`namespace`,`created_at`),
  KEY `idx_limit_created_at` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `login_qr` (
  `user_id` int(11) NOT NULL,
  `public_key` varchar(128) NOT NULL,
  `private_key` varchar(128) NOT NULL,
  `client_id` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  UNIQUE KEY `user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `member` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `group_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `role_ids` varchar(2048) NOT NULL DEFAULT '',
  `crew_ids` varchar(2048) NOT NULL DEFAULT '',
  `block` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `order` int(11) NOT NULL DEFAULT 999999,
  `hide` int(11) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `member_group_user` (`group_id`,`user_id`),
  KEY `group_id` (`group_id`),
  KEY `user_id` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `member_crew` (
  `member_id` int(11) NOT NULL,
  `crew_id` int(11) NOT NULL,
  PRIMARY KEY (`member_id`,`crew_id`),
  KEY `idx_member_crew_crew_id` (`crew_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `member_role` (
  `member_id` int(11) NOT NULL,
  `role_id` int(11) NOT NULL,
  PRIMARY KEY (`member_id`,`role_id`),
  KEY `idx_member_role_role_id` (`role_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `mention` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `from_number` int(11) NOT NULL,
  `to_number` int(11) NOT NULL,
  `channel_id` int(11) NOT NULL,
  `post_id` int(11) NOT NULL DEFAULT -1,
  `is_everyone` int(11) NOT NULL,
  `time` int(11) NOT NULL,
  `email_sended` int(11) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `message` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `code` varchar(22) NOT NULL DEFAULT '',
  `source_user_id` int(11) NOT NULL DEFAULT 0,
  `source_team_id` int(11) NOT NULL DEFAULT 0,
  `source_group_id` int(11) NOT NULL DEFAULT 0,
  `target_user_id` int(11) NOT NULL DEFAULT 0,
  `target_team_id` int(11) NOT NULL DEFAULT 0,
  `target_group_id` int(11) NOT NULL DEFAULT 0,
  `text` varchar(1024) NOT NULL,
  `info` varchar(128) NOT NULL DEFAULT '',
  `seen` int(11) NOT NULL DEFAULT 0,
  `hide` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `source_user_id` (`source_user_id`),
  KEY `source_team_id` (`source_team_id`),
  KEY `source_group_id` (`source_group_id`),
  KEY `target_user_id` (`target_user_id`),
  KEY `target_team_id` (`target_team_id`),
  KEY `target_group_id` (`target_group_id`),
  KEY `idx_message_source_target_id` (`source_user_id`,`target_user_id`,`id`),
  KEY `idx_message_target_source` (`target_user_id`,`source_user_id`,`seen`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `nick_name_log` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `old_nick` varchar(255) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `new_nick` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `notification` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `source` varchar(128) NOT NULL DEFAULT '' COMMENT 'friend_join:[user.id],mention:[user.id]:[channel.id], turbo_transfer:[user.id]',
  `user_id` int(11) NOT NULL,
  `from_id` int(11) NOT NULL DEFAULT 0,
  `title` varchar(255) NOT NULL DEFAULT '',
  `text` varchar(255) NOT NULL,
  `link` varchar(255) NOT NULL DEFAULT '',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `readed` int(11) NOT NULL DEFAULT 0,
  `type` varchar(65) NOT NULL DEFAULT '',
  `source_user_id` int(11) NOT NULL DEFAULT 0,
  `source_group_id` int(11) NOT NULL DEFAULT 0,
  `source_channel_id` int(11) NOT NULL DEFAULT 0,
  `source_post_id` int(11) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_notification_user_id_id` (`user_id`,`id`),
  KEY `idx_notification_source_post_id` (`source_post_id`,`id`),
  KEY `idx_notification_source_group_id` (`source_group_id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `notifications` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `from_id` int(11) NOT NULL DEFAULT 0,
  `title` varchar(255) NOT NULL,
  `text` varchar(255) NOT NULL,
  `link` varchar(255) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `readed` int(11) NOT NULL DEFAULT 0,
  `type` int(11) NOT NULL DEFAULT 0 COMMENT '0-> doğrudan mesaj\r\n1-> arama',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `online` (
  `id` int(11) NOT NULL,
  `ip` varchar(40) NOT NULL,
  `group_id` int(11) NOT NULL DEFAULT 0,
  `channel_id` int(11) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=MEMORY DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `pass` (
  `user_id` int(11) NOT NULL,
  `pass_code` varchar(64) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`pass_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `pass_user` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `code` varchar(64) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `platform_user_roles` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `role` varchar(32) NOT NULL,
  `assigned_by` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_platform_user_role` (`user_id`,`role`),
  KEY `idx_platform_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE IF NOT EXISTS `platform_role_audit` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `actor_user_id` int(11) NOT NULL DEFAULT 0,
  `target_user_id` int(11) NOT NULL,
  `action` varchar(16) NOT NULL,
  `role` varchar(32) NOT NULL,
  `old_role` varchar(32) NOT NULL DEFAULT '',
  `new_role` varchar(32) NOT NULL DEFAULT '',
  `reason` varchar(255) NOT NULL DEFAULT '',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_audit_created` (`created_at`),
  KEY `idx_audit_target` (`target_user_id`),
  KEY `idx_audit_actor` (`actor_user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE IF NOT EXISTS `community_user_roles` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `community_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `role` varchar(16) NOT NULL,
  `assigned_by` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_community_user_role` (`community_id`,`user_id`),
  KEY `idx_community_role` (`community_id`,`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE IF NOT EXISTS `community_role_audit` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `community_id` int(11) NOT NULL,
  `actor_user_id` int(11) NOT NULL DEFAULT 0,
  `target_user_id` int(11) NOT NULL,
  `action` varchar(16) NOT NULL,
  `old_role` varchar(16) NOT NULL DEFAULT '',
  `new_role` varchar(16) NOT NULL DEFAULT '',
  `reason` varchar(255) NOT NULL DEFAULT '',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_community_audit_created` (`created_at`),
  KEY `idx_community_audit_target` (`community_id`,`target_user_id`),
  KEY `idx_community_audit_community` (`community_id`,`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE IF NOT EXISTS `post` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `code` varchar(128) NOT NULL DEFAULT '',
  `text` text NOT NULL,
  `user_id` int(11) NOT NULL,
  `channel_id` int(11) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `hide` int(11) NOT NULL DEFAULT 0,
  `editor_user_id` int(11) NOT NULL DEFAULT 0,
  `reply_to` int(11) NOT NULL DEFAULT 0,
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `channel_id` (`channel_id`),
  KEY `user_id` (`user_id`),
  KEY `idx_post_channel_hide_id` (`channel_id`,`hide`,`id`),
  KEY `idx_post_channel_code` (`channel_id`,`code`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `post_log` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `post_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `editor_user_id` int(11) NOT NULL,
  `text` text NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_post_log_post_id` (`post_id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `post_seen` (
  `user_id` int(11) NOT NULL,
  `channel_id` int(11) NOT NULL,
  `post_id` int(11) NOT NULL DEFAULT 0,
  UNIQUE KEY `user_id` (`user_id`,`channel_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `post_reaction` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `post_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `emoji` varchar(32) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq` (`post_id`,`user_id`,`emoji`),
  KEY `post_id` (`post_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `reset_password` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `role` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `color` varchar(255) NOT NULL,
  `image` varchar(256) NOT NULL DEFAULT '',
  `group_id` int(11) NOT NULL,
  `power_group` int(11) NOT NULL DEFAULT 0,
  `power_role` int(11) NOT NULL DEFAULT 0,
  `power_member` int(11) NOT NULL DEFAULT 0,
  `power_channel` int(11) NOT NULL DEFAULT 0,
  `power_post` int(11) NOT NULL DEFAULT 0,
  `power_room` int(11) NOT NULL DEFAULT 0,
  `power_team` int(11) NOT NULL DEFAULT 0,
  `power_mention` int(11) NOT NULL DEFAULT 0,
  `order` int(11) NOT NULL DEFAULT 9999999,
  PRIMARY KEY (`id`),
  KEY `group_id` (`group_id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- session.token: yeni oturumlar 64 hex (32 bayt); eski 128 hex oturumlar
-- süreleri dolana kadar varchar(128) içinde geçerli. Daraltma ayrı iş.
-- session.ip: bazı kayıtlarda "ip:port" (r.RemoteAddr) tutuluyor; ayırma ayrı iş.
CREATE TABLE IF NOT EXISTS `session` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `token` varchar(128) NOT NULL,
  `ip` varchar(128) NOT NULL,
  `info` varchar(256) NOT NULL,
  `created_at` int(11) NOT NULL,
  `expire` int(11) NOT NULL,
  `name` varchar(32) NOT NULL DEFAULT '',
  `vapid_public_key` varchar(87) NOT NULL DEFAULT '',
  `vapid_private_key` varchar(43) NOT NULL DEFAULT '',
  `push_endpoint` text NOT NULL DEFAULT '',
  PRIMARY KEY (`id`),
  UNIQUE KEY `token_unique` (`token`),
  KEY `user_id_index` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `socket_token` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `team` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `nick` varchar(64) NOT NULL DEFAULT '',
  `image` varchar(255) NOT NULL DEFAULT '',
  `color` varchar(32) NOT NULL DEFAULT '',
  `content` varchar(1024) NOT NULL DEFAULT '',
  `group_id` int(11) NOT NULL,
  `owner_id` int(11) NOT NULL,
  `member_ids` varchar(1024) NOT NULL DEFAULT '',
  `order` int(11) NOT NULL DEFAULT 999999,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `team_member` (
  `team_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  PRIMARY KEY (`team_id`,`user_id`),
  KEY `idx_team_member_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `title` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `group_id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `color` varchar(255) NOT NULL,
  `order` int(11) NOT NULL DEFAULT 9999999,
  `image` varchar(255) NOT NULL DEFAULT '',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `token` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `group_id` int(11) NOT NULL,
  `channel_id` int(11) NOT NULL DEFAULT -1,
  PRIMARY KEY (`id`),
  KEY `user_id_index` (`user_id`),
  KEY `created_at` (`created_at`),
  KEY `token` (`token`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `turbo_transfer_history` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `source_user_id` int(11) NOT NULL DEFAULT 0,
  `target_user_id` int(11) NOT NULL DEFAULT 3,
  `target_group_id` int(11) NOT NULL DEFAULT 0,
  `quantity` decimal(7,2) NOT NULL DEFAULT 9000.00,
  `message` varchar(256) NOT NULL DEFAULT 'TURBO BASIMI',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_tth_source_id` (`source_user_id`,`id`),
  KEY `idx_tth_target_id` (`target_user_id`,`id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `user` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `hash` char(16) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT '',
  `name` varchar(255) NOT NULL,
  `nick` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(255) NOT NULL DEFAULT '',
  `lang` varchar(8) NOT NULL DEFAULT 'tr',
  `image` varchar(2048) NOT NULL DEFAULT '',
  `background` varchar(255) NOT NULL DEFAULT '',
  `about_me` varchar(4096) NOT NULL DEFAULT '',
  `kick_nick` varchar(128) NOT NULL DEFAULT '',
  `ref` int(11) NOT NULL DEFAULT -1,
  `pass` varchar(255) NOT NULL DEFAULT '',
  `2fa` varchar(256) NOT NULL DEFAULT '',
  `2fa_verify` int(11) NOT NULL DEFAULT 0,
  `email_verify` int(11) NOT NULL DEFAULT 0,
  `email_verify_code` varchar(128) NOT NULL DEFAULT '',
  `email_verify_expire` int(11) NOT NULL DEFAULT 0,
  `email_verify_sent_at` int(11) NOT NULL DEFAULT 0,
  `last_seen` int(11) NOT NULL DEFAULT 0,
  `nick_name_change_time` int(11) NOT NULL DEFAULT 0,
  `disable_email_notification` int(11) NOT NULL DEFAULT 1,
  `disable_browser_notification` int(11) NOT NULL DEFAULT 1,
  `enable_notification_mention` int(11) NOT NULL DEFAULT 1,
  `enable_notification_turbo` int(11) NOT NULL DEFAULT 1,
  `enable_notification_message` int(11) NOT NULL DEFAULT 1,
  `enable_notification_friendship` int(11) NOT NULL DEFAULT 1,
  `enable_notification_news` int(11) NOT NULL DEFAULT 1,
  `status` int(11) NOT NULL DEFAULT 0,
  `badges` varchar(255) NOT NULL DEFAULT '',
  `everyone_call` int(11) NOT NULL DEFAULT 0,
  `everyone_message` int(11) NOT NULL DEFAULT 0,
  `social_instagram` varchar(64) NOT NULL DEFAULT '',
  `social_x` varchar(64) NOT NULL DEFAULT '',
  `social_youtube` varchar(64) NOT NULL DEFAULT '',
  `social_tiktok` varchar(64) NOT NULL DEFAULT '',
  `social_kick` varchar(64) NOT NULL DEFAULT '',
  `social_twitch` varchar(64) NOT NULL DEFAULT '',
  `social_steam` varchar(128) NOT NULL DEFAULT '',
  `social_github` varchar(64) NOT NULL DEFAULT '',
  `social_linkedin` varchar(64) NOT NULL DEFAULT '',
  `social_website` varchar(128) NOT NULL DEFAULT '',
  `turbo` decimal(7,3) NOT NULL DEFAULT 0.000,
  `hide` int(11) NOT NULL DEFAULT 0,
  `closed` int(11) NOT NULL DEFAULT 0,
  `blocked` int(11) NOT NULL DEFAULT 0,
  `blocked_reason` varchar(255) NOT NULL DEFAULT '',
  `created_ip` varchar(128) NOT NULL DEFAULT '-', -- Not: bazi kayitlarda "ip:port" tutuluyor; ayirma ayri is.
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `nick` (`nick`),
  UNIQUE KEY `hash` (`hash`),
  KEY `idx_user_email_verify_code` (`email_verify_code`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `user_badge` (
  `user_id` int(11) NOT NULL,
  `badge_id` int(11) NOT NULL,
  PRIMARY KEY (`user_id`,`badge_id`),
  KEY `idx_user_badge_badge_id` (`badge_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
