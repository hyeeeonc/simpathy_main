-- Run once before deploying explicit Q&A permissions. Preserve any selected grades.
-- Check the cutoff in board management if the former 종합 수강생 grade no longer exists.
START TRANSACTION;
SET @qna_cutoff = (SELECT grade_id FROM grade WHERE grade_id = 5 AND grade_name = '종합 수강생');

INSERT INTO site_setting (setting_key, value)
SELECT 'qna-access', JSON_OBJECT('read', @qna_cutoff, 'write', @qna_cutoff)
WHERE @qna_cutoff IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM site_setting WHERE setting_key = 'qna-access');

UPDATE site_setting SET value = JSON_SET(value, '$.read', @qna_cutoff)
WHERE setting_key = 'qna-access' AND @qna_cutoff IS NOT NULL
  AND JSON_TYPE(JSON_EXTRACT(value, '$.read')) = 'NULL';

UPDATE site_setting SET value = JSON_SET(value, '$.write', @qna_cutoff)
WHERE setting_key = 'qna-access' AND @qna_cutoff IS NOT NULL
  AND JSON_TYPE(JSON_EXTRACT(value, '$.write')) = 'NULL';
COMMIT;
