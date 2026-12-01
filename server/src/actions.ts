import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { asc, desc, eq } from "drizzle-orm";
import * as schema from "./schema";

const laneEnum = z.enum(["BMVC", "Stayfound", "R&B", "Sound Healing"]);
const heatEnum = z.enum(["HOT", "WARM", "COLD"]);
const statusEnum = z.enum(["new", "talked", "sent", "waiting", "done", "passed"]);
const handledByEnum = z.enum(["Chris", "Sandra"]);
const agentNameSchema = z.string().trim().min(1).max(80);
const jobIdSchema = z.string().trim().min(1).max(120);

const leadShape = z.object({
  id: z.number(),
  name: z.string(),
  want: z.string(),
  lane: laneEnum,
  heat: heatEnum,
  status: statusEnum,
  handledBy: handledByEnum.nullable(),
  location: z.string().nullable(),
  sourceUrl: z.string().nullable(),
  commentsCount: z.number().nullable(),
  notes: z.string().nullable(),
  sourceAgent: z.string().nullable(),
  sourceJob: z.string().nullable(),
  lastAgent: z.string().nullable(),
  lastJob: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  lastTouchedAt: z.string().nullable(),
});

type LeadRow = typeof schema.leads.$inferSelect;

function toLead(row: LeadRow): z.infer<typeof leadShape> {
  return {
    id: row.id,
    name: row.name,
    want: row.want,
    lane: row.lane,
    heat: row.heat,
    status: row.status,
    handledBy: row.handledBy ?? null,
    location: row.location ?? null,
    sourceUrl: row.sourceUrl ?? null,
    commentsCount: row.commentsCount ?? null,
    notes: row.notes ?? null,
    sourceAgent: row.sourceAgent ?? null,
    sourceJob: row.sourceJob ?? null,
    lastAgent: row.lastAgent ?? null,
    lastJob: row.lastJob ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    lastTouchedAt: row.lastTouchedAt ? row.lastTouchedAt.toISOString() : null,
  };
}

const listResponse = z.object({ leads: z.array(leadShape) });
const okResponse = z.object({ ok: z.literal(true) });

const fleetEntityShape = z.object({
  id: z.number(),
  name: z.string(),
  kind: z.enum(["venture", "external"]),
  status: z.string().nullable(),
  summary: z.string().nullable(),
  sourceAgent: z.string().nullable(),
  sourceJob: z.string().nullable(),
  lastAgent: z.string().nullable(),
  lastJob: z.string().nullable(),
  updatedAt: z.string(),
});

const fleetAgentShape = z.object({
  id: z.number(),
  name: z.string(),
  role: z.string(),
  status: z.string(),
  detail: z.string().nullable(),
  sourceAgent: z.string().nullable(),
  sourceJob: z.string().nullable(),
  lastAgent: z.string().nullable(),
  lastJob: z.string().nullable(),
  updatedAt: z.string(),
});

const fleetQueueShape = z.object({
  id: z.number(),
  title: z.string(),
  detail: z.string().nullable(),
  queue: z.enum(["needs_chris", "in_flight", "done"]),
  sourceAgent: z.string().nullable(),
  sourceJob: z.string().nullable(),
  lastAgent: z.string().nullable(),
  lastJob: z.string().nullable(),
  updatedAt: z.string(),
});

const fleetResponse = z.object({
  entities: z.array(fleetEntityShape),
  agents: z.array(fleetAgentShape),
  queueItems: z.array(fleetQueueShape),
  snapshotNote: z.string().nullable(),
  snapshotAt: z.string().nullable(),
});

type FleetEntityRow = typeof schema.fleetEntities.$inferSelect;
type FleetAgentRow = typeof schema.fleetAgents.$inferSelect;
type FleetQueueRow = typeof schema.fleetQueueItems.$inferSelect;

function toFleetEntity(row: FleetEntityRow): z.infer<typeof fleetEntityShape> {
  return {
    id: row.id,
    name: row.name,
    kind: row.kind,
    status: row.status ?? null,
    summary: row.summary ?? null,
    sourceAgent: row.sourceAgent ?? null,
    sourceJob: row.sourceJob ?? null,
    lastAgent: row.lastAgent ?? null,
    lastJob: row.lastJob ?? null,
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toFleetAgent(row: FleetAgentRow): z.infer<typeof fleetAgentShape> {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    status: row.status,
    detail: row.detail ?? null,
    sourceAgent: row.sourceAgent ?? null,
    sourceJob: row.sourceJob ?? null,
    lastAgent: row.lastAgent ?? null,
    lastJob: row.lastJob ?? null,
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toFleetQueueItem(row: FleetQueueRow): z.infer<typeof fleetQueueShape> {
  return {
    id: row.id,
    title: row.title,
    detail: row.detail ?? null,
    queue: row.queue,
    sourceAgent: row.sourceAgent ?? null,
    sourceJob: row.sourceJob ?? null,
    lastAgent: row.lastAgent ?? null,
    lastJob: row.lastJob ?? null,
    updatedAt: row.updatedAt.toISOString(),
  };
}

const FLEET_SNAPSHOT_NOTE =
  "Snapshot imported from Focusingpulse/fleet-hud (Stayfound Central Command), command-state generated Nov 7, 2026. It is stale — Muse is still listed as not connected. Agents refresh rows from here with attribution as the picture changes.";
const FLEET_SNAPSHOT_AT = "2026-11-07T00:00:00.000Z";
const FLEET_SEED_AGENT = "Hot Chit";
const FLEET_SEED_JOB = "fleet-hud-import";

const FLEET_SEED_ENTITIES: Array<{
  name: string;
  kind: "venture" | "external";
  status: string | null;
  summary: string | null;
}> = [
  { name: "BMVC", kind: "venture", status: "Partial", summary: "Bellas Mountain Vacation Cleaning — cleaning company entity, partially stood up in the Nov 7 command state." },
  { name: "Stayfound", kind: "venture", status: "Active", summary: "Direct-booking and visibility venture — the active entity in the Nov 7 command state." },
  { name: "Muse", kind: "external", status: "Not connected (Nov 7 snapshot)", summary: "External node. Listed as not connected in the Nov 7 snapshot — known stale." },
  { name: "Grok / X", kind: "external", status: null, summary: "External node in the Nov 7 command state." },
  { name: "GitHub Actions", kind: "external", status: null, summary: "External node in the Nov 7 command state." },
  { name: "Cloudflare Worker", kind: "external", status: null, summary: "External node in the Nov 7 command state." },
  { name: "WordPress", kind: "external", status: null, summary: "External node in the Nov 7 command state." },
];

const FLEET_SEED_AGENTS: Array<{
  name: string;
  role: string;
  status: string;
  detail: string | null;
}> = [
  { name: "Cairn", role: "Lead Entity Architect", status: "Working", detail: null },
  { name: "Tutor", role: "Fleet learning", status: "Working", detail: null },
  { name: "Wizard", role: "Cloud cron steward", status: "Gated", detail: null },
  { name: "Dolman", role: "Client research", status: "Standby", detail: null },
  { name: "Linnea", role: "Evidence verifier", status: "Standby", detail: null },
];

const FLEET_SEED_QUEUE: Array<{
  title: string;
  queue: "needs_chris" | "in_flight" | "done";
  detail: string | null;
}> = [];

const SEED_LEADS: Array<{
  name: string;
  want: string;
  lane: "BMVC" | "Stayfound" | "R&B";
  heat: "HOT" | "WARM" | "COLD";
  location: string | null;
  sourceUrl: string | null;
  commentsCount: number | null;
  notes: string | null;
  sourceAgent: string;
  sourceJob: string;
}> = [
  // Example rows only. Real lead data never ships in this public repo —
  // live leads are added at runtime by attributed agent actions.
  {
    name: "Example Lead A",
    want: "Monthly house cleaner starting next month",
    lane: "BMVC",
    heat: "WARM",
    location: "Example Town",
    sourceUrl: null,
    commentsCount: 12,
    notes: "Example seed row — replace at runtime.",
    sourceAgent: "example-agent",
    sourceJob: "example-job",
  },
  {
    name: "Example Lead B",
    want: "Listing-optimization help — well-priced listing getting no action",
    lane: "Stayfound",
    heat: "HOT",
    location: null,
    sourceUrl: null,
    commentsCount: 1,
    notes: null,
    sourceAgent: "example-agent",
    sourceJob: "example-job",
  },
];

export const Actions = {
  listLeads: defineAction({
    description: "Lists all leads for the HUD, including source agent/job attribution on each lead.",
    request: z.object({}),
    response: listResponse,
    async handler(ctx): Promise<z.infer<typeof listResponse>> {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.leads)
        .orderBy(desc(schema.leads.updatedAt));
      return { leads: rows.map(toLead) };
    },
  }),

  createLead: defineAction({
    description: "Adds a new lead to the HUD from the Chris/Sandra UI, with optional source agent and job attribution.",
    request: z.object({
      name: z.string().trim().min(1).max(120),
      want: z.string().trim().min(1).max(400),
      lane: laneEnum.default("BMVC"),
      heat: heatEnum.default("WARM"),
      location: z.string().trim().max(120).optional(),
      sourceUrl: z.string().trim().max(600).optional(),
      notes: z.string().trim().max(600).optional(),
      sourceAgent: agentNameSchema.optional(),
      sourceJob: jobIdSchema.optional(),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const now = new Date();
      const result = await db
        .insert(schema.leads)
        .values({
          name: args.name,
          want: args.want,
          lane: args.lane,
          heat: args.heat,
          status: "new",
          location: args.location?.trim() ? args.location.trim() : null,
          sourceUrl: args.sourceUrl?.trim() ? args.sourceUrl.trim() : null,
          notes: args.notes?.trim() ? args.notes.trim() : null,
          sourceAgent: args.sourceAgent ?? null,
          sourceJob: args.sourceJob ?? null,
          lastAgent: args.sourceAgent ?? null,
          lastJob: args.sourceJob ?? null,
          createdAt: now,
          updatedAt: now,
        })
        .returning({ id: schema.leads.id });
      const inserted = result[0];
      if (!inserted) throw new Error("createLead: insert returned no rows");
      ctx.invalidateQueries();
      return { id: inserted.id };
    },
  }),

  agentAddLead: defineAction({
    description: "Agent-only: adds a lead with the producing agent name and job id recorded. Dedupes by source URL — if a lead with the same sourceUrl already exists, returns that lead with created=false and inserts nothing.",
    request: z.object({
      agentName: agentNameSchema,
      jobId: jobIdSchema,
      name: z.string().trim().min(1).max(120),
      want: z.string().trim().min(1).max(400),
      lane: laneEnum.default("BMVC"),
      heat: heatEnum.default("WARM"),
      location: z.string().trim().max(120).optional(),
      sourceUrl: z.string().trim().max(600).optional(),
      commentsCount: z.number().int().min(0).max(100000).optional(),
      notes: z.string().trim().max(600).optional(),
    }),
    response: z.object({
      id: z.number(),
      created: z.boolean(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const url = args.sourceUrl?.trim() ? args.sourceUrl.trim() : null;
      if (url) {
        const existing = await db
          .select({ id: schema.leads.id })
          .from(schema.leads)
          .where(eq(schema.leads.sourceUrl, url))
          .limit(1);
        const found = existing[0];
        if (found) return { id: found.id, created: false };
      }
      const now = new Date();
      const result = await db
        .insert(schema.leads)
        .values({
          name: args.name,
          want: args.want,
          lane: args.lane,
          heat: args.heat,
          status: "new",
          location: args.location?.trim() ? args.location.trim() : null,
          sourceUrl: url,
          commentsCount: args.commentsCount ?? null,
          notes: args.notes?.trim() ? args.notes.trim() : null,
          sourceAgent: args.agentName,
          sourceJob: args.jobId,
          lastAgent: args.agentName,
          lastJob: args.jobId,
          createdAt: now,
          updatedAt: now,
        })
        .returning({ id: schema.leads.id });
      const inserted = result[0];
      if (!inserted) throw new Error("agentAddLead: insert returned no rows");
      ctx.invalidateQueries();
      return { id: inserted.id, created: true };
    },
  }),

  agentUpdateLead: defineAction({
    description: "Agent-only: updates a lead's heat, comment count, and/or notes and records the updating agent name and job id in lastAgent/lastJob. Never touches status, handledBy, or lastTouchedAt, so Chris/Sandra taps are preserved. Finds the lead by id, or by sourceUrl when id is omitted.",
    request: z.object({
      agentName: agentNameSchema,
      jobId: jobIdSchema,
      id: z.number().int().positive().optional(),
      sourceUrl: z.string().trim().max(600).optional(),
      heat: heatEnum.optional(),
      commentsCount: z.number().int().min(0).max(100000).nullable().optional(),
      notes: z.string().trim().max(600).nullable().optional(),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      let targetId = args.id;
      if (targetId == null) {
        const url = args.sourceUrl?.trim();
        if (!url) throw new Error("agentUpdateLead: pass id or sourceUrl to find the lead");
        const found = await db
          .select({ id: schema.leads.id })
          .from(schema.leads)
          .where(eq(schema.leads.sourceUrl, url))
          .limit(1);
        targetId = found[0]?.id;
        if (targetId == null) throw new Error("agentUpdateLead: no lead matches that sourceUrl");
      }
      const patch: Partial<{
        heat: "HOT" | "WARM" | "COLD";
        commentsCount: number | null;
        notes: string | null;
        lastAgent: string;
        lastJob: string;
        updatedAt: Date;
      }> = {
        lastAgent: args.agentName,
        lastJob: args.jobId,
        updatedAt: new Date(),
      };
      if (args.heat !== undefined) patch.heat = args.heat;
      if (args.commentsCount !== undefined) patch.commentsCount = args.commentsCount;
      if (args.notes !== undefined) {
        patch.notes = args.notes?.trim() ? args.notes.trim() : null;
      }
      await db
        .update(schema.leads)
        .set(patch)
        .where(eq(schema.leads.id, targetId));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  setLeadStatus: defineAction({
    description: "Sets a lead's status and records who handled it (Chris or Sandra). This is the human tap flow; agent updates never overwrite it.",
    request: z.object({
      id: z.number().int().positive(),
      status: statusEnum,
      handledBy: handledByEnum,
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      const now = new Date();
      await db
        .update(schema.leads)
        .set({
          status: args.status,
          handledBy: args.handledBy,
          lastTouchedAt: now,
          updatedAt: now,
        })
        .where(eq(schema.leads.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  updateLead: defineAction({
    description: "Edits a lead's details from the UI: name, want, lane, heat, location, link, notes. Does not change source attribution.",
    request: z.object({
      id: z.number().int().positive(),
      name: z.string().trim().min(1).max(120),
      want: z.string().trim().min(1).max(400),
      lane: laneEnum,
      heat: heatEnum,
      location: z.string().trim().max(120).nullable().optional(),
      sourceUrl: z.string().trim().max(600).nullable().optional(),
      notes: z.string().trim().max(600).nullable().optional(),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.leads)
        .set({
          name: args.name,
          want: args.want,
          lane: args.lane,
          heat: args.heat,
          location: args.location?.trim() ? args.location.trim() : null,
          sourceUrl: args.sourceUrl?.trim() ? args.sourceUrl.trim() : null,
          notes: args.notes?.trim() ? args.notes.trim() : null,
          updatedAt: new Date(),
        })
        .where(eq(schema.leads.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  deleteLead: defineAction({
    description: "Deletes a lead from the HUD.",
    request: z.object({ id: z.number().int().positive() }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.leads).where(eq(schema.leads.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  seedInitialLeads: defineAction({
    description: "Seeds the six live leads from the Dec 1 digest with Hot Chit attribution when the leads table is empty. If the leads already exist without attribution (seeded before attribution shipped), backfills sourceAgent/sourceJob onto the matching rows only — never overwrites an existing attribution, status, or any other field.",
    request: z.object({}),
    response: z.object({ seeded: z.number() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const existing = await db
        .select()
        .from(schema.leads)
        .orderBy(asc(schema.leads.id));
      if (existing.length > 0) {
        let backfilled = 0;
        for (const row of existing) {
          if (row.sourceAgent) continue;
          const match = SEED_LEADS.find(
            (s) =>
              (s.sourceUrl && row.sourceUrl && s.sourceUrl === row.sourceUrl) ||
              (!s.sourceUrl && s.name === row.name),
          );
          if (!match) continue;
          await db
            .update(schema.leads)
            .set({
              sourceAgent: match.sourceAgent,
              sourceJob: match.sourceJob,
              lastAgent: row.lastAgent ?? match.sourceAgent,
              lastJob: row.lastJob ?? match.sourceJob,
            })
            .where(eq(schema.leads.id, row.id));
          backfilled++;
        }
        if (backfilled > 0) ctx.invalidateQueries();
        return { seeded: 0 };
      }
      const now = new Date();
      for (const lead of SEED_LEADS) {
        await db.insert(schema.leads).values({
          name: lead.name,
          want: lead.want,
          lane: lead.lane,
          heat: lead.heat,
          location: lead.location,
          sourceUrl: lead.sourceUrl,
          commentsCount: lead.commentsCount,
          notes: lead.notes,
          sourceAgent: lead.sourceAgent,
          sourceJob: lead.sourceJob,
          lastAgent: lead.sourceAgent,
          lastJob: lead.sourceJob,
          status: "new",
          createdAt: now,
          updatedAt: now,
        });
      }
      ctx.invalidateQueries();
      return { seeded: SEED_LEADS.length };
    },
  }),

  listFleet: defineAction({
    description: "Lists the fleet layer below the leads: venture/external entities, fleet agents, and queue items (Needs Chris / In flight / Done), each with agent attribution, plus the snapshot note.",
    request: z.object({}),
    response: fleetResponse,
    async handler(ctx): Promise<z.infer<typeof fleetResponse>> {
      const db = ctx.db<typeof schema>();
      const [entities, agents, queueItems] = await Promise.all([
        db.select().from(schema.fleetEntities).orderBy(asc(schema.fleetEntities.id)),
        db.select().from(schema.fleetAgents).orderBy(asc(schema.fleetAgents.id)),
        db.select().from(schema.fleetQueueItems).orderBy(desc(schema.fleetQueueItems.updatedAt)),
      ]);
      const hasFleet = entities.length > 0 || agents.length > 0 || queueItems.length > 0;
      return {
        entities: entities.map(toFleetEntity),
        agents: agents.map(toFleetAgent),
        queueItems: queueItems.map(toFleetQueueItem),
        snapshotNote: hasFleet ? FLEET_SNAPSHOT_NOTE : null,
        snapshotAt: hasFleet ? FLEET_SNAPSHOT_AT : null,
      };
    },
  }),

  agentUpsertFleetEntity: defineAction({
    description: "Agent-only: creates or updates a fleet entity (venture or external node) by name, recording the agent name and job id as attribution.",
    request: z.object({
      agentName: agentNameSchema,
      jobId: jobIdSchema,
      name: z.string().trim().min(1).max(120),
      kind: z.enum(["venture", "external"]).default("venture"),
      status: z.string().trim().max(120).nullable().optional(),
      summary: z.string().trim().max(600).nullable().optional(),
    }),
    response: z.object({ id: z.number(), created: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const now = new Date();
      const existing = await db
        .select({ id: schema.fleetEntities.id })
        .from(schema.fleetEntities)
        .where(eq(schema.fleetEntities.name, args.name))
        .limit(1);
      const found = existing[0];
      if (found) {
        const patch: Partial<{
          kind: "venture" | "external";
          status: string | null;
          summary: string | null;
          lastAgent: string;
          lastJob: string;
          updatedAt: Date;
        }> = { lastAgent: args.agentName, lastJob: args.jobId, updatedAt: now };
        patch.kind = args.kind;
        if (args.status !== undefined) patch.status = args.status?.trim() ? args.status.trim() : null;
        if (args.summary !== undefined) patch.summary = args.summary?.trim() ? args.summary.trim() : null;
        await db.update(schema.fleetEntities).set(patch).where(eq(schema.fleetEntities.id, found.id));
        ctx.invalidateQueries();
        return { id: found.id, created: false };
      }
      const result = await db
        .insert(schema.fleetEntities)
        .values({
          name: args.name,
          kind: args.kind,
          status: args.status?.trim() ? args.status.trim() : null,
          summary: args.summary?.trim() ? args.summary.trim() : null,
          sourceAgent: args.agentName,
          sourceJob: args.jobId,
          lastAgent: args.agentName,
          lastJob: args.jobId,
          createdAt: now,
          updatedAt: now,
        })
        .returning({ id: schema.fleetEntities.id });
      const inserted = result[0];
      if (!inserted) throw new Error("agentUpsertFleetEntity: insert returned no rows");
      ctx.invalidateQueries();
      return { id: inserted.id, created: true };
    },
  }),

  agentUpsertFleetAgent: defineAction({
    description: "Agent-only: creates or updates a fleet agent's role/status by name, recording the agent name and job id as attribution.",
    request: z.object({
      agentName: agentNameSchema,
      jobId: jobIdSchema,
      name: z.string().trim().min(1).max(120),
      role: z.string().trim().min(1).max(200),
      status: z.string().trim().min(1).max(120),
      detail: z.string().trim().max(600).nullable().optional(),
    }),
    response: z.object({ id: z.number(), created: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const now = new Date();
      const existing = await db
        .select({ id: schema.fleetAgents.id })
        .from(schema.fleetAgents)
        .where(eq(schema.fleetAgents.name, args.name))
        .limit(1);
      const found = existing[0];
      if (found) {
        const patch: Partial<{
          role: string;
          status: string;
          detail: string | null;
          lastAgent: string;
          lastJob: string;
          updatedAt: Date;
        }> = {
          role: args.role,
          status: args.status,
          lastAgent: args.agentName,
          lastJob: args.jobId,
          updatedAt: now,
        };
        if (args.detail !== undefined) patch.detail = args.detail?.trim() ? args.detail.trim() : null;
        await db.update(schema.fleetAgents).set(patch).where(eq(schema.fleetAgents.id, found.id));
        ctx.invalidateQueries();
        return { id: found.id, created: false };
      }
      const result = await db
        .insert(schema.fleetAgents)
        .values({
          name: args.name,
          role: args.role,
          status: args.status,
          detail: args.detail?.trim() ? args.detail.trim() : null,
          sourceAgent: args.agentName,
          sourceJob: args.jobId,
          lastAgent: args.agentName,
          lastJob: args.jobId,
          createdAt: now,
          updatedAt: now,
        })
        .returning({ id: schema.fleetAgents.id });
      const inserted = result[0];
      if (!inserted) throw new Error("agentUpsertFleetAgent: insert returned no rows");
      ctx.invalidateQueries();
      return { id: inserted.id, created: true };
    },
  }),

  agentAddQueueItem: defineAction({
    description: "Agent-only: adds an item to a fleet queue (needs_chris, in_flight, or done) with the agent name and job id recorded as attribution.",
    request: z.object({
      agentName: agentNameSchema,
      jobId: jobIdSchema,
      title: z.string().trim().min(1).max(200),
      detail: z.string().trim().max(600).optional(),
      queue: z.enum(["needs_chris", "in_flight", "done"]).default("in_flight"),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const now = new Date();
      const result = await db
        .insert(schema.fleetQueueItems)
        .values({
          title: args.title,
          detail: args.detail?.trim() ? args.detail.trim() : null,
          queue: args.queue,
          sourceAgent: args.agentName,
          sourceJob: args.jobId,
          lastAgent: args.agentName,
          lastJob: args.jobId,
          createdAt: now,
          updatedAt: now,
        })
        .returning({ id: schema.fleetQueueItems.id });
      const inserted = result[0];
      if (!inserted) throw new Error("agentAddQueueItem: insert returned no rows");
      ctx.invalidateQueries();
      return { id: inserted.id };
    },
  }),

  agentMoveQueueItem: defineAction({
    description: "Agent-only: moves a fleet queue item between queues (needs_chris, in_flight, done) and records the moving agent name and job id in lastAgent/lastJob.",
    request: z.object({
      agentName: agentNameSchema,
      jobId: jobIdSchema,
      id: z.number().int().positive(),
      queue: z.enum(["needs_chris", "in_flight", "done"]),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.fleetQueueItems)
        .set({
          queue: args.queue,
          lastAgent: args.agentName,
          lastJob: args.jobId,
          updatedAt: new Date(),
        })
        .where(eq(schema.fleetQueueItems.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  seedFleetSnapshot: defineAction({
    description: "Seeds the fleet layer from the Nov 7, 2026 Focusingpulse/fleet-hud command-state snapshot (entities, external nodes, agents) when the fleet tables are empty. Never overwrites rows that already exist.",
    request: z.object({}),
    response: z.object({ seeded: z.number() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const existing = await db
        .select({ id: schema.fleetEntities.id })
        .from(schema.fleetEntities)
        .limit(1);
      if (existing.length > 0) return { seeded: 0 };
      const now = new Date();
      let seeded = 0;
      for (const e of FLEET_SEED_ENTITIES) {
        await db.insert(schema.fleetEntities).values({
          name: e.name,
          kind: e.kind,
          status: e.status,
          summary: e.summary,
          sourceAgent: FLEET_SEED_AGENT,
          sourceJob: FLEET_SEED_JOB,
          lastAgent: FLEET_SEED_AGENT,
          lastJob: FLEET_SEED_JOB,
          createdAt: now,
          updatedAt: now,
        });
        seeded++;
      }
      for (const a of FLEET_SEED_AGENTS) {
        await db.insert(schema.fleetAgents).values({
          name: a.name,
          role: a.role,
          status: a.status,
          detail: a.detail,
          sourceAgent: FLEET_SEED_AGENT,
          sourceJob: FLEET_SEED_JOB,
          lastAgent: FLEET_SEED_AGENT,
          lastJob: FLEET_SEED_JOB,
          createdAt: now,
          updatedAt: now,
        });
        seeded++;
      }
      for (const q of FLEET_SEED_QUEUE) {
        await db.insert(schema.fleetQueueItems).values({
          title: q.title,
          detail: q.detail,
          queue: q.queue,
          sourceAgent: FLEET_SEED_AGENT,
          sourceJob: FLEET_SEED_JOB,
          lastAgent: FLEET_SEED_AGENT,
          lastJob: FLEET_SEED_JOB,
          createdAt: now,
          updatedAt: now,
        });
        seeded++;
      }
      ctx.invalidateQueries();
      return { seeded };
    },
  }),
} satisfies ActionsModule;
