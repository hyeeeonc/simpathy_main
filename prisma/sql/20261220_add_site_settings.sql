CREATE TABLE IF NOT EXISTS `site_setting` (
  `setting_key` VARCHAR(32) NOT NULL,
  `value` JSON NOT NULL,
  PRIMARY KEY (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `landing_image` (
  `slot` VARCHAR(16) NOT NULL,
  `device` VARCHAR(8) NOT NULL,
  `content_type` VARCHAR(16) NOT NULL,
  `content` LONGBLOB NOT NULL,
  `updated_at` DATETIME(3) NOT NULL,
  PRIMARY KEY (`slot`, `device`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
