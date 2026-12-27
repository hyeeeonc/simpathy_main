-- Apply after 20261225_board_comments.sql. The existing application uses
-- board 14 for review videos and board 19 for make-up classes at another branch.
ALTER TABLE `board`
  ADD COLUMN `makeup_type` VARCHAR(12) NULL,
  ADD UNIQUE INDEX `board_makeup_type_key` (`makeup_type`);
ALTER TABLE `post` ADD COLUMN `makeup_confirmed` BOOLEAN NOT NULL DEFAULT FALSE;

START TRANSACTION;
UPDATE `board`
SET `makeup_type` = CASE `board_id` WHEN 14 THEN 'video' WHEN 19 THEN 'branch' END,
    `comments_enabled` = FALSE
WHERE `board_id` IN (14, 19);

-- Do not rewrite existing posts, attachments, dates or replies.
UPDATE `post` p
JOIN `board` b ON b.board_id = p.board_id
SET p.makeup_confirmed = TRUE
WHERE b.makeup_type IS NOT NULL AND EXISTS (
  SELECT 1 FROM `reply` r JOIN `user` u ON u.user_id = r.user_id
  WHERE r.post_id = p.post_id AND u.grade_id IN (1, 2)
);
COMMIT;
