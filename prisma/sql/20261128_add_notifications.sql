-- Apply to the existing MySQL database before starting this version.
-- Match user.user_id so the recipient foreign key works with existing collations.
SET @recipient_charset = (
  SELECT CONCAT(' CHARACTER SET ', CHARACTER_SET_NAME, ' COLLATE ', COLLATION_NAME)
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'user' AND COLUMN_NAME = 'user_id'
);

SET @notifications_ddl = CONCAT(
  'CREATE TABLE IF NOT EXISTS `notification` (
    `notification_id` INT NOT NULL AUTO_INCREMENT,
    `recipient_id` VARCHAR(50)', @recipient_charset, ' NOT NULL,
    `kind` ENUM(''POST'', ''QNA_REPLY'', ''QNA_ANSWERED'', ''QNA_REOPENED'') NOT NULL,
    `post_id` INT NULL,
    `qna_post_id` INT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `read_at` DATETIME(3) NULL,

    PRIMARY KEY (`notification_id`),
    UNIQUE INDEX `notification_recipient_id_post_id_key` (`recipient_id`, `post_id`),
    INDEX `notification_recipient_id_notification_id_idx` (`recipient_id`, `notification_id`),
    INDEX `notification_recipient_id_read_at_idx` (`recipient_id`, `read_at`),
    INDEX `notification_post_id_idx` (`post_id`),
    INDEX `notification_qna_post_id_idx` (`qna_post_id`),
    CONSTRAINT `notification_recipient_id_fkey` FOREIGN KEY (`recipient_id`) REFERENCES `user`(`user_id`) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `notification_post_id_fkey` FOREIGN KEY (`post_id`) REFERENCES `post`(`post_id`) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `notification_qna_post_id_fkey` FOREIGN KEY (`qna_post_id`) REFERENCES `qnapost`(`post_id`) ON DELETE CASCADE ON UPDATE CASCADE
  ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci ENGINE=InnoDB'
);

PREPARE create_notification FROM @notifications_ddl;
EXECUTE create_notification;
DEALLOCATE PREPARE create_notification;
