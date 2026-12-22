CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY NOT NULL,
  owner_id TEXT NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  color TEXT NOT NULL,
  location TEXT NOT NULL,
  date_found TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL,
  ownership_check TEXT NOT NULL DEFAULT '',
  image_key TEXT,
  created_at INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'active'
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS reports_status_created ON reports(status, created_at);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS reports_owner_created ON reports(owner_id, created_at);

CREATE TABLE IF NOT EXISTS photos (id TEXT PRIMARY KEY NOT NULL, data BLOB NOT NULL);
