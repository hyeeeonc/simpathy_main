-- MySQL event_scheduler must be ON. Run once after creating notification.
-- Prisma stores DATETIME values in UTC. Schedule the job at 04:00 Korea time.
SET @previous_tz = @@session.time_zone;
SET SESSION time_zone = '+09:00';

CREATE EVENT IF NOT EXISTS cleanup_expired_notifications
  ON SCHEDULE EVERY 1 DAY
  STARTS TIMESTAMP(CURRENT_DATE, '04:00:00') + INTERVAL IF(CURRENT_TIME >= '04:00:00', 1, 0) DAY
  DO DELETE FROM notification
     WHERE read_at <= UTC_TIMESTAMP(3) - INTERVAL 1 DAY
        OR (read_at IS NULL AND created_at <= UTC_TIMESTAMP(3) - INTERVAL 30 DAY);

SET SESSION time_zone = @previous_tz;
