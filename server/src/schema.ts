import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const leads = sqliteTable("leads", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  want: text("want").notNull(),
  lane: text("lane", { enum: ["BMVC", "Stayfound", "R&B", "Sound Healing"] }).notNull().default("BMVC"),
  heat: text("heat", { enum: ["HOT", "WARM", "COLD"] }).notNull().default("WARM"),
  status: text("status", { enum: ["new", "talked", "sent", "waiting", "done", "passed"] })
    .notNull()
    .default("new"),
  handledBy: text("handled_by", { enum: ["Chris", "Sandra"] }),
  location: text("location"),
  sourceUrl: text("source_url"),
  commentsCount: integer("comments_count"),
  notes: text("notes"),
  sourceAgent: text("source_agent"),
  sourceJob: text("source_job"),
  lastAgent: text("last_agent"),
  lastJob: text("last_job"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  lastTouchedAt: integer("last_touched_at", { mode: "timestamp_ms" }),
});

export const fleetEntities = sqliteTable("fleet_entities", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  kind: text("kind", { enum: ["venture", "external"] }).notNull().default("venture"),
  status: text("status"),
  summary: text("summary"),
  sourceAgent: text("source_agent"),
  sourceJob: text("source_job"),
  lastAgent: text("last_agent"),
  lastJob: text("last_job"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const fleetAgents = sqliteTable("fleet_agents", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  role: text("role").notNull(),
  status: text("status").notNull().default("Standby"),
  detail: text("detail"),
  sourceAgent: text("source_agent"),
  sourceJob: text("source_job"),
  lastAgent: text("last_agent"),
  lastJob: text("last_job"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const fleetQueueItems = sqliteTable("fleet_queue_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  detail: text("detail"),
  queue: text("queue", { enum: ["needs_chris", "in_flight", "done"] })
    .notNull()
    .default("in_flight"),
  sourceAgent: text("source_agent"),
  sourceJob: text("source_job"),
  lastAgent: text("last_agent"),
  lastJob: text("last_job"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
