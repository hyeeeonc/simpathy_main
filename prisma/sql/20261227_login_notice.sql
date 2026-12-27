-- Change only the old two-line default inside a saved notice.
SET @old_pw_hint = CONCAT('PW : 생년월일 6자리', CHAR(10), '(ex. 080101)');
SET @new_pw_hint = '비밀번호는 학원에서 안내받은 초기 비밀번호를 사용해 주세요.';
UPDATE site_setting
SET value = JSON_SET(value, '$.notices.login',
  REPLACE(JSON_UNQUOTE(JSON_EXTRACT(value, '$.notices.login')), @old_pw_hint, @new_pw_hint))
WHERE setting_key = 'site-content'
  AND LOCATE(@old_pw_hint, JSON_UNQUOTE(JSON_EXTRACT(value, '$.notices.login'))) > 0;
