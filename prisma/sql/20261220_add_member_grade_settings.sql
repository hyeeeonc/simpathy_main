-- Apply after 20261220_add_site_settings.sql.
ALTER TABLE `grade`
  ADD COLUMN `grade_order` INT NOT NULL DEFAULT 0,
  ADD COLUMN `grade_level` INT NOT NULL DEFAULT 6;

UPDATE `grade` SET `grade_order` = `grade_id`, `grade_level` = LEAST(`grade_id`, 6);

INSERT INTO `site_setting` (`setting_key`, `value`)
SELECT 'last-grade-id', CAST(GREATEST(COALESCE(MAX(`grade_id`), 0), 6) AS JSON)
FROM `grade`;

ALTER TABLE `attend_snapshot` ADD INDEX `attend_snapshot_grade_id_idx` (`grade_id`);
