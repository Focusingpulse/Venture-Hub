DROP TABLE IF EXISTS entries;
--> statement-breakpoint
CREATE TABLE leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  want TEXT NOT NULL,
  lane TEXT NOT NULL DEFAULT 'BMVC',
  heat TEXT NOT NULL DEFAULT 'WARM',
  status TEXT NOT NULL DEFAULT 'new',
  handled_by TEXT,
  location TEXT,
  source_url TEXT,
  comments_count INTEGER,
  notes TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  last_touched_at INTEGER
);
