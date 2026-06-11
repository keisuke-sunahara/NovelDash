-- NovelDash schema (docs/data-model.md 準拠)

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS works (
  id SERIAL PRIMARY KEY,
  ncode TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  genre INT,
  general_all_no INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS users_works (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  work_id INT NOT NULL REFERENCES works(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, work_id)
);

-- 1作品1日1行（JST基準）
CREATE TABLE IF NOT EXISTS snapshots (
  id BIGSERIAL PRIMARY KEY,
  work_id INT NOT NULL REFERENCES works(id) ON DELETE CASCADE,
  snapshot_date DATE NOT NULL,
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  fav_novel_cnt INT NOT NULL,
  global_point INT NOT NULL,
  impression_cnt INT NOT NULL,
  all_hyoka_cnt INT NOT NULL,
  weekly_unique INT,
  general_all_no INT,
  general_lastup TIMESTAMPTZ,
  UNIQUE (work_id, snapshot_date)
);

CREATE INDEX IF NOT EXISTS idx_snapshots_work_date ON snapshots (work_id, snapshot_date DESC);
