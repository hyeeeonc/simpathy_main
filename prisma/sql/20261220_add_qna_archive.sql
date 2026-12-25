ALTER TABLE `qnapost`
  ADD COLUMN `is_archived` BOOLEAN NOT NULL DEFAULT FALSE,
  ADD INDEX `qnapost_is_archived_post_upload_time_post_id_idx` (`is_archived`, `post_upload_time`, `post_id`);

UPDATE `qnapost` SET `is_archived` = TRUE WHERE `user_id` = '(알 수 없음)';
