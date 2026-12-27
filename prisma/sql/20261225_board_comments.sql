ALTER TABLE `board` ADD COLUMN `comments_enabled` BOOLEAN NOT NULL DEFAULT TRUE;
-- The old detail page disabled comments for board 11.
UPDATE `board` SET `comments_enabled` = FALSE WHERE `board_id` = 11;
