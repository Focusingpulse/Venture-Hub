CREATE TABLE fleet_entities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'venture',
  status TEXT,
  summary TEXT,
  source_agent TEXT,
  source_job TEXT,
  last_agent TEXT,
  last_job TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE fleet_agents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Standby',
  detail TEXT,
  source_agent TEXT,
  source_job TEXT,
  last_agent TEXT,
  last_job TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE fleet_queue_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  detail TEXT,
  queue TEXT NOT NULL DEFAULT 'in_flight',
  source_agent TEXT,
  source_job TEXT,
  last_agent TEXT,
  last_job TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
