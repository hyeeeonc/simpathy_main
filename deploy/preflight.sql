-- Read-only checks after applying outstanding migrations, before serving the release.
SELECT DATABASE() AS target_database, @@version AS mysql_version;
SELECT setting_key, value FROM site_setting WHERE setting_key IN ('last-grade-id', 'qna-access');
SELECT MAX(grade_id) AS highest_grade_id FROM grade;
SELECT grade_id, grade_order FROM grade ORDER BY grade_order;
SELECT COUNT(*) AS placeholder_accounts FROM user WHERE user_id = '(알 수 없음)';
SELECT makeup_type, COUNT(*) AS boards FROM board WHERE makeup_type IS NOT NULL GROUP BY makeup_type;
SELECT COUNT(*) AS remaining_consulting_tables FROM information_schema.tables
 WHERE table_schema = DATABASE() AND table_name = 'consulting';
SELECT COUNT(*) AS attachments, SUM(file_addr LIKE 'https://%.amazonaws.com/files/%') AS legacy_s3 FROM file;
SELECT @@event_scheduler AS event_scheduler;
SELECT event_name, status, time_zone FROM information_schema.events WHERE event_schema = DATABASE();
