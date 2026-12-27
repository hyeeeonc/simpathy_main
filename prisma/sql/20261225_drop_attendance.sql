-- Permanently remove attendance details, daily snapshots and summaries.
-- Run after retiring all versions of the app that reference these tables.
DROP TABLE IF EXISTS `attend_snapshot`, `attend_summary`, `attend`;
