-- MySQL 8. Run after 20261225_makeup_requests.sql. Safe to re-run.
-- Keep the displayed order, breaking ties by board ID. Exclude both makeup types.
UPDATE board AS b
JOIN (
  SELECT board_id,
         ROW_NUMBER() OVER (PARTITION BY category_id ORDER BY board_order, board_id) - 1 AS position_index
  FROM board
  WHERE makeup_type IS NULL
) AS ranked ON ranked.board_id = b.board_id
SET b.board_order = ranked.position_index
WHERE b.board_order <> ranked.position_index;
