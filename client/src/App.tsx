import { useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import { api, type ApiResponse } from "./api";
import type { Actions } from "../../server/src/actions";

const FIELDS = actionFields<typeof Actions>();

type Lead = ApiResponse<typeof api, "listLeads">["leads"][number];
type Status = Lead["status"];
type Lane = Lead["lane"];
type Heat = Lead["heat"];
type Person = "Chris" | "Sandra";

const STATUSES: Array<{ key: Status; label: string }> = [
  { key: "new", label: "New" },
  { key: "talked", label: "Talked" },
  { key: "sent", label: "Sent" },
  { key: "waiting", label: "Waiting" },
  { key: "done", label: "Done" },
  { key: "passed", label: "Passed" },
];

const STATUS_LABEL: Record<Status, string> = {
  new: "Needs action",
  talked: "Talked",
  sent: "Sent",
  waiting: "Waiting on them",
  done: "Done",
  passed: "Passed",
};

const HEAT_ORDER: Record<Heat, number> = { HOT: 0, WARM: 1, COLD: 2 };
const STATUS_ORDER: Record<Status, number> = {
  new: 0,
  talked: 1,
  sent: 2,
  waiting: 3,
  done: 4,
  passed: 5,
};

type Venture = "all" | Lane;

const VENTURES: Array<{ key: Venture; label: string; sub: string }> = [
  { key: "all", label: "All ventures", sub: "Everything on the board" },
  { key: "BMVC", label: "BMVC", sub: "Cleaning company" },
  { key: "R&B", label: "Rise and Balance", sub: "R&B" },
  { key: "Stayfound", label: "Stayfound", sub: "Direct booking" },
  { key: "Sound Healing", label: "Sound Healing", sub: "Sessions & events" },
];

const LANE_LABEL: Record<Lane, string> = {
  BMVC: "BMVC",
  Stayfound: "Stayfound",
  "R&B": "Rise and Balance",
  "Sound Healing": "Sound Healing",
};

type Filter = "all" | "needs" | "hot" | "waiting" | "closed";

const FILTERS: Array<{ key: Filter; label: string }> = [
  { key: "all", label: "All" },
  { key: "needs", label: "Needs action" },
  { key: "hot", label: "HOT" },
  { key: "waiting", label: "Waiting" },
  { key: "closed", label: "Done / Passed" },
];

function timeAgo(iso: string | null): string {
  if (!iso) return "";
  const then = new Date(iso).getTime();
  const mins = Math.max(0, Math.round((Date.now() - then) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  return `${days}d ago`;
}

function heatClasses(heat: Heat): string {
  if (heat === "HOT") return "bg-[var(--hot-bg)] text-[var(--hot)]";
  if (heat === "WARM") return "bg-[var(--warm-bg)] text-[var(--warm)]";
  return "bg-[var(--cold-bg)] text-[var(--cold)]";
}

function LeadCard({
  lead,
  person,
  onStatus,
  onEdit,
  onDelete,
}: {
  lead: Lead;
  person: Person;
  onStatus: (lead: Lead, status: Status) => void;
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
}) {
  const closed = lead.status === "done" || lead.status === "passed";
  return (
    <article
      className={`border-b border-[var(--border)] py-4 ${closed ? "opacity-60" : ""}`}
      aria-label={`Lead ${lead.name}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-lg font-bold leading-snug text-[var(--text)]">
            {lead.name}
          </h3>
          <p className="mt-0.5 text-sm leading-snug text-[var(--text)]">
            {lead.want}
          </p>
        </div>
        <span
          className={`shrink-0 rounded px-2 py-1 text-xs font-extrabold tracking-wide ${heatClasses(lead.heat)}`}
        >
          {lead.heat}
        </span>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--dim)]">
        <span className="font-semibold uppercase tracking-wide">{LANE_LABEL[lead.lane]}</span>
        {lead.location ? <span>{lead.location}</span> : null}
        {lead.commentsCount != null ? (
          <span className="tabular-nums">{lead.commentsCount} comments</span>
        ) : null}
        {lead.sourceUrl ? (
          <a
            href={lead.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-[var(--accent)] underline underline-offset-2"
            aria-label={`Open Facebook post for ${lead.name}`}
          >
            Post ↗
          </a>
        ) : null}
      </div>

      {lead.notes ? (
        <p className="mt-2 text-sm italic leading-snug text-[var(--dim)]">
          {lead.notes}
        </p>
      ) : null}

      <p className="mt-2 text-xs text-[var(--dim)]" aria-live="polite">
        {lead.status === "new"
          ? "Nobody's touched this one yet."
          : `${STATUS_LABEL[lead.status]}${lead.handledBy ? ` — by ${lead.handledBy}` : ""}${lead.lastTouchedAt ? ` · ${timeAgo(lead.lastTouchedAt)}` : ""}`}
      </p>

      {lead.sourceAgent || lead.lastAgent ? (
        <p className="mt-1 text-[11px] leading-snug text-[var(--dim)]">
          {lead.sourceAgent
            ? `Carded by ${lead.sourceAgent}${lead.sourceJob ? ` · ${lead.sourceJob}` : ""}`
            : null}
          {lead.lastAgent &&
          (lead.lastAgent !== lead.sourceAgent || lead.lastJob !== lead.sourceJob)
            ? `${lead.sourceAgent ? " · " : ""}Updated by ${lead.lastAgent}${lead.lastJob ? ` · ${lead.lastJob}` : ""}`
            : null}
        </p>
      ) : null}

      <div
        className="mt-3 flex flex-wrap gap-1.5"
        role="group"
        aria-label={`Set status for ${lead.name}`}
      >
        {STATUSES.map((s) => {
          const active = lead.status === s.key;
          return (
            <button
              key={s.key}
              type="button"
              aria-pressed={active}
              aria-label={`Mark ${lead.name} as ${s.label}`}
              onClick={() => onStatus(lead, s.key)}
              className={`min-h-9 rounded-full px-3.5 text-sm font-semibold ${
                active
                  ? s.key === "passed"
                    ? "bg-[var(--dead)] text-white"
                    : "bg-[var(--accent)] text-[var(--accent-ink)]"
                  : "bg-[var(--surface-alt)] text-[var(--text)]"
              }`}
            >
              {s.label}
            </button>
          );
        })}
      </div>

      <div className="mt-2 flex gap-4">
        <button
          type="button"
          onClick={() => onEdit(lead)}
          aria-label={`Edit ${lead.name}`}
          className="min-h-9 text-sm font-semibold text-[var(--accent)]"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={() => onDelete(lead)}
          aria-label={`Delete ${lead.name}`}
          className="min-h-9 text-sm font-semibold text-[var(--dead)]"
        >
          Delete
        </button>
      </div>
    </article>
  );
}

function LeadForm({
  initial,
  onSubmit,
  onCancel,
  pending,
  error,
}: {
  initial: Lead | null;
  onSubmit: (values: {
    name: string;
    want: string;
    lane: Lane;
    heat: Heat;
    location: string;
    sourceUrl: string;
    notes: string;
  }) => void;
  onCancel: () => void;
  pending: boolean;
  error: string | null;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [want, setWant] = useState(initial?.want ?? "");
  const [lane, setLane] = useState<Lane>(initial?.lane ?? "BMVC");
  const [heat, setHeat] = useState<Heat>(initial?.heat ?? "WARM");
  const [location, setLocation] = useState(initial?.location ?? "");
  const [sourceUrl, setSourceUrl] = useState(initial?.sourceUrl ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [formError, setFormError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setFormError("Give the lead a name first.");
      return;
    }
    if (!want.trim()) {
      setFormError("Say what they want — that's the whole point of the board.");
      return;
    }
    setFormError(null);
    onSubmit({ name, want, lane, heat, location, sourceUrl, notes });
  }

  const inputCls =
    "w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-base text-[var(--text)]";
  const labelCls = "block text-sm font-semibold text-[var(--text)]";

  return (
    <form onSubmit={handleSubmit} className="space-y-3" aria-label={initial ? `Edit ${initial.name}` : "Add a lead"}>
      <div>
        <label htmlFor="lead-name" className={labelCls}>Name</label>
        <input
          id="lead-name"
          {...FIELDS.createLead.name}
          className={inputCls}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Who is it?"
        />
      </div>
      <div>
        <label htmlFor="lead-want" className={labelCls}>What they want</label>
        <textarea
          id="lead-want"
          {...FIELDS.createLead.want}
          className={inputCls}
          rows={2}
          value={want}
          onChange={(e) => setWant(e.target.value)}
          placeholder="Monthly cleaner, direct-booking site, turnover help…"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="lead-lane" className={labelCls}>Venture</label>
          <select
            id="lead-lane"
            className={inputCls}
            value={lane}
            onChange={(e) => setLane(e.target.value as Lane)}
          >
            <option value="BMVC">BMVC (cleaning)</option>
            <option value="Stayfound">Stayfound</option>
            <option value="R&B">Rise and Balance</option>
            <option value="Sound Healing">Sound Healing</option>
          </select>
        </div>
        <div>
          <label htmlFor="lead-heat" className={labelCls}>Heat</label>
          <select
            id="lead-heat"
            className={inputCls}
            value={heat}
            onChange={(e) => setHeat(e.target.value as Heat)}
          >
            <option value="HOT">HOT</option>
            <option value="WARM">WARM</option>
            <option value="COLD">COLD</option>
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="lead-location" className={labelCls}>Location (optional)</label>
        <input
          id="lead-location"
          {...FIELDS.createLead.location}
          className={inputCls}
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Evergreen, Golden…"
        />
      </div>
      <div>
        <label htmlFor="lead-url" className={labelCls}>Post link (optional)</label>
        <input
          id="lead-url"
          {...FIELDS.createLead.sourceUrl}
          className={inputCls}
          value={sourceUrl}
          onChange={(e) => setSourceUrl(e.target.value)}
          placeholder="https://facebook.com/…"
          inputMode="url"
        />
      </div>
      <div>
        <label htmlFor="lead-notes" className={labelCls}>Notes (optional)</label>
        <textarea
          id="lead-notes"
          {...FIELDS.createLead.notes}
          className={inputCls}
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Anything the other one of you should know"
        />
      </div>
      {formError ? (
        <p className="text-sm font-semibold text-[var(--dead)]" role="alert">{formError}</p>
      ) : null}
      {error ? (
        <p className="text-sm font-semibold text-[var(--dead)]" role="alert">{error}</p>
      ) : null}
      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          disabled={pending}
          className="min-h-11 flex-1 rounded-[var(--radius)] bg-[var(--accent)] px-4 text-base font-bold text-[var(--accent-ink)] disabled:opacity-50"
        >
          {pending ? "Saving…" : initial ? "Save changes" : "Add lead"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="min-h-11 rounded-[var(--radius)] bg-[var(--surface-alt)] px-4 text-base font-semibold text-[var(--text)]"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

type FleetData = ApiResponse<typeof api, "listFleet">;
type FleetEntity = FleetData["entities"][number];
type FleetAgent = FleetData["agents"][number];
type FleetQueueItem = FleetData["queueItems"][number];
type FleetQueue = FleetQueueItem["queue"];

const QUEUES: Array<{ key: FleetQueue; label: string }> = [
  { key: "needs_chris", label: "Needs Chris" },
  { key: "in_flight", label: "In flight" },
  { key: "done", label: "Done this pass" },
];

const PROTOCOL_STEPS = ["Inventory", "Validate", "Canary", "Verify", "Activate"];

function attributionLine(
  sourceAgent: string | null,
  sourceJob: string | null,
  lastAgent: string | null,
  lastJob: string | null,
): string | null {
  const parts: string[] = [];
  if (sourceAgent) parts.push(`Filed by ${sourceAgent}${sourceJob ? ` · ${sourceJob}` : ""}`);
  if (lastAgent && (lastAgent !== sourceAgent || lastJob !== sourceJob)) {
    parts.push(`Updated by ${lastAgent}${lastJob ? ` · ${lastJob}` : ""}`);
  }
  return parts.length > 0 ? parts.join(" · ") : null;
}

function agentStatusClasses(status: string): string {
  const s = status.toLowerCase();
  if (s.includes("work")) return "bg-[var(--hot-bg)] text-[var(--hot)]";
  if (s.includes("gat")) return "bg-[var(--warm-bg)] text-[var(--warm)]";
  return "bg-[var(--cold-bg)] text-[var(--cold)]";
}

function FleetEntityRow({ entity }: { entity: FleetEntity }) {
  const attr = attributionLine(entity.sourceAgent, entity.sourceJob, entity.lastAgent, entity.lastJob);
  return (
    <div className="flex items-start justify-between gap-3 py-3">
      <div className="min-w-0">
        <p className="text-base font-bold leading-snug text-[var(--text)]">{entity.name}</p>
        {entity.summary ? (
          <p className="mt-0.5 text-sm leading-snug text-[var(--dim)]">{entity.summary}</p>
        ) : null}
        {attr ? <p className="mt-1 text-[11px] leading-snug text-[var(--dim)]">{attr}</p> : null}
      </div>
      {entity.status ? (
        <span className="shrink-0 rounded bg-[var(--surface-alt)] px-2 py-1 text-xs font-bold text-[var(--text)]">
          {entity.status}
        </span>
      ) : null}
    </div>
  );
}

function FleetAgentRow({ agent }: { agent: FleetAgent }) {
  const attr = attributionLine(agent.sourceAgent, agent.sourceJob, agent.lastAgent, agent.lastJob);
  return (
    <div className="flex items-start justify-between gap-3 py-3">
      <div className="min-w-0">
        <p className="text-base font-bold leading-snug text-[var(--text)]">
          {agent.name}
          <span className="ml-2 text-sm font-semibold text-[var(--dim)]">{agent.role}</span>
        </p>
        {agent.detail ? (
          <p className="mt-0.5 text-sm leading-snug text-[var(--dim)]">{agent.detail}</p>
        ) : null}
        {attr ? <p className="mt-1 text-[11px] leading-snug text-[var(--dim)]">{attr}</p> : null}
      </div>
      <span
        className={`shrink-0 rounded px-2 py-1 text-xs font-extrabold tracking-wide ${agentStatusClasses(agent.status)}`}
      >
        {agent.status}
      </span>
    </div>
  );
}

function FleetSection() {
  const fleetQuery = useQuery({
    queryKey: ["fleet"],
    queryFn: () => api.listFleet({}),
  });

  const data = fleetQuery.data;
  const ventures = data?.entities.filter((e) => e.kind === "venture") ?? [];
  const externals = data?.entities.filter((e) => e.kind === "external") ?? [];

  return (
    <section aria-label="Fleet overview" className="mt-12 border-t-2 border-[var(--border)] pt-6">
      <p className="text-sm font-semibold uppercase tracking-widest text-[var(--dim)]">
        Fleet — the whole system
      </p>
      <h2 className="mt-1 text-2xl font-black leading-tight text-[var(--text)]">
        Agents, repos &amp; movement
      </h2>

      {fleetQuery.isPending ? (
        <p className="py-8 text-center text-[var(--dim)]">Loading the fleet picture…</p>
      ) : fleetQuery.error ? (
        <div className="py-8 text-center">
          <p className="text-[var(--dead)]">The fleet picture didn't load.</p>
          <button
            type="button"
            onClick={() => fleetQuery.refetch()}
            className="mt-3 min-h-11 rounded-[var(--radius)] bg-[var(--surface-alt)] px-4 font-semibold text-[var(--text)]"
          >
            Try again
          </button>
        </div>
      ) : !data || (data.entities.length === 0 && data.agents.length === 0 && data.queueItems.length === 0) ? (
        <p className="py-8 text-center text-[var(--dim)]">
          No fleet picture filed yet. When an agent files the first snapshot, the whole system shows up here.
        </p>
      ) : (
        <>
          {data.snapshotNote ? (
            <div className="mt-3 rounded-[var(--radius)] bg-[var(--warm-bg)] px-3 py-2">
              <p className="text-sm leading-snug text-[var(--text)]">
                <span className="font-bold">Stale snapshot — Nov 7, 2026.</span> {data.snapshotNote}
              </p>
            </div>
          ) : null}

          {ventures.length > 0 ? (
            <div className="mt-5">
              <h3 className="text-base font-bold text-[var(--text)]">Entities</h3>
              <div className="divide-y divide-[var(--border)]">
                {ventures.map((e) => (
                  <FleetEntityRow key={e.id} entity={e} />
                ))}
              </div>
            </div>
          ) : null}

          {data.agents.length > 0 ? (
            <div className="mt-5">
              <h3 className="text-base font-bold text-[var(--text)]">Agents</h3>
              <div className="divide-y divide-[var(--border)]">
                {data.agents.map((a) => (
                  <FleetAgentRow key={a.id} agent={a} />
                ))}
              </div>
            </div>
          ) : null}

          {externals.length > 0 ? (
            <div className="mt-5">
              <h3 className="text-base font-bold text-[var(--text)]">External nodes</h3>
              <div className="divide-y divide-[var(--border)]">
                {externals.map((e) => (
                  <FleetEntityRow key={e.id} entity={e} />
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-5">
            <h3 className="text-base font-bold text-[var(--text)]">Queues</h3>
            <div className="mt-2 space-y-4">
              {QUEUES.map((q) => {
                const items = data.queueItems.filter((i) => i.queue === q.key);
                return (
                  <div key={q.key}>
                    <p className="text-sm font-semibold uppercase tracking-wide text-[var(--dim)]">
                      {q.label}
                      <span className="ml-2 tabular-nums">({items.length})</span>
                    </p>
                    {items.length === 0 ? (
                      <p className="mt-1 text-sm text-[var(--dim)]">Nothing in this queue in the snapshot.</p>
                    ) : (
                      <ul className="mt-1 space-y-2">
                        {items.map((item) => {
                          const attr = attributionLine(item.sourceAgent, item.sourceJob, item.lastAgent, item.lastJob);
                          return (
                            <li key={item.id} className="rounded-[var(--radius)] bg-[var(--surface)] px-3 py-2">
                              <p className="text-sm font-semibold leading-snug text-[var(--text)]">{item.title}</p>
                              {item.detail ? (
                                <p className="mt-0.5 text-sm leading-snug text-[var(--dim)]">{item.detail}</p>
                              ) : null}
                              {attr ? (
                                <p className="mt-1 text-[11px] leading-snug text-[var(--dim)]">{attr}</p>
                              ) : null}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6">
            <h3 className="text-base font-bold text-[var(--text)]">Activation protocol</h3>
            <ol className="mt-2 flex flex-wrap items-center gap-1.5" aria-label="Activation protocol steps">
              {PROTOCOL_STEPS.map((step, i) => (
                <li key={step} className="flex items-center gap-1.5">
                  <span className="rounded-full bg-[var(--surface-alt)] px-3 py-1.5 text-sm font-semibold text-[var(--text)]">
                    {i + 1}. {step}
                  </span>
                  {i < PROTOCOL_STEPS.length - 1 ? (
                    <span aria-hidden="true" className="text-[var(--dim)]">→</span>
                  ) : null}
                </li>
              ))}
            </ol>
          </div>
        </>
      )}
    </section>
  );
}

export function App() {
  const queryClient = useQueryClient();
  const [person, setPerson] = useState<Person>(() => {
    try {
      const saved = window.localStorage.getItem("leads-hud-person");
      return saved === "Sandra" ? "Sandra" : "Chris";
    } catch {
      return "Chris";
    }
  });
  const [venture, setVenture] = useState<Venture>("all");
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Lead | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Lead | null>(null);

  const leadsQuery = useQuery({
    queryKey: ["leads"],
    queryFn: () => api.listLeads({}),
  });

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["leads"] });

  const statusMutation = useMutation({
    mutationFn: async (args: { id: number; status: Status; handledBy: Person }) =>
      await api.setLeadStatus(args),
    onSuccess: invalidate,
    onError: (err) => setFormError(err instanceof Error ? err.message : String(err)),
  });

  const createMutation = useMutation({
    mutationFn: async (values: {
      name: string;
      want: string;
      lane: Lane;
      heat: Heat;
      location: string;
      sourceUrl: string;
      notes: string;
    }) =>
      await api.createLead({
        name: values.name,
        want: values.want,
        lane: values.lane,
        heat: values.heat,
        location: values.location || undefined,
        sourceUrl: values.sourceUrl || undefined,
        notes: values.notes || undefined,
      }),
    onSuccess: () => {
      setShowForm(false);
      setFormError(null);
      invalidate();
    },
    onError: (err) => setFormError(err instanceof Error ? err.message : String(err)),
  });

  const updateMutation = useMutation({
    mutationFn: async (args: {
      id: number;
      name: string;
      want: string;
      lane: Lane;
      heat: Heat;
      location: string;
      sourceUrl: string;
      notes: string;
    }) =>
      await api.updateLead({
        id: args.id,
        name: args.name,
        want: args.want,
        lane: args.lane,
        heat: args.heat,
        location: args.location || null,
        sourceUrl: args.sourceUrl || null,
        notes: args.notes || null,
      }),
    onSuccess: () => {
      setEditing(null);
      setFormError(null);
      invalidate();
    },
    onError: (err) => setFormError(err instanceof Error ? err.message : String(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => await api.deleteLead({ id }),
    onSuccess: () => {
      setConfirmDelete(null);
      invalidate();
    },
    onError: (err) => setFormError(err instanceof Error ? err.message : String(err)),
  });

  function pickPerson(p: Person) {
    setPerson(p);
    try {
      window.localStorage.setItem("leads-hud-person", p);
    } catch {
      /* private mode — fine, just won't persist */
    }
  }

  const leads = useMemo(() => leadsQuery.data?.leads ?? [], [leadsQuery.data]);

  const ventureLeads = useMemo(
    () => (venture === "all" ? leads : leads.filter((l) => l.lane === venture)),
    [leads, venture],
  );
  const needs = useMemo(() => ventureLeads.filter((l) => l.status === "new"), [ventureLeads]);
  const hotNeeds = useMemo(() => needs.filter((l) => l.heat === "HOT"), [needs]);
  const waitingCount = useMemo(
    () => ventureLeads.filter((l) => l.status === "waiting").length,
    [ventureLeads],
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    let rows = ventureLeads.filter((l) => {
      if (filter === "needs" && l.status !== "new") return false;
      if (filter === "hot" && l.heat !== "HOT") return false;
      if (filter === "waiting" && l.status !== "waiting") return false;
      if (filter === "closed" && l.status !== "done" && l.status !== "passed") return false;
      if (filter === "all" && (l.status === "done" || l.status === "passed")) return false;
      if (q && !`${l.name} ${l.want} ${l.location ?? ""} ${l.lane}`.toLowerCase().includes(q)) return false;
      return true;
    });
    rows = [...rows].sort((a, b) => {
      const s = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
      if (s !== 0) return s;
      const h = HEAT_ORDER[a.heat] - HEAT_ORDER[b.heat];
      if (h !== 0) return h;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
    return rows;
  }, [ventureLeads, filter, search]);

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      <main className="mx-auto w-full max-w-2xl px-4 pb-24">
        {/* Who's tapping — perspective */}
        <section aria-label="Who is tapping" className="pt-5">
          <p className="text-sm text-[var(--dim)]">
            Working as — every status you set gets stamped with this name.
          </p>
          <div className="mt-2 flex gap-2" role="group" aria-label="Choose perspective: Chris or Sandra">
            {(["Chris", "Sandra"] as Person[]).map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={person === p}
                aria-label={`Work as ${p}`}
                onClick={() => pickPerson(p)}
                className={`min-h-11 flex-1 rounded-[var(--radius)] text-base font-bold ${
                  person === p
                    ? "bg-[var(--text)] text-[var(--bg)]"
                    : "bg-[var(--surface-alt)] text-[var(--text)]"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </section>

        {/* Venture selector */}
        <section aria-label="Choose a venture" className="mt-5">
          <p className="text-sm text-[var(--dim)]">Venture — pick one, or run everything at once.</p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label="Venture selector">
            {VENTURES.map((v) => (
              <button
                key={v.key}
                type="button"
                aria-pressed={venture === v.key}
                aria-label={`Show ${v.label} leads`}
                onClick={() => setVenture(v.key)}
                className={`min-h-12 rounded-[var(--radius)] px-3 py-2 text-left ${
                  venture === v.key
                    ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                    : "bg-[var(--surface-alt)] text-[var(--text)]"
                }`}
              >
                <span className="block text-base font-bold leading-tight">{v.label}</span>
                <span
                  className={`block text-xs leading-tight ${
                    venture === v.key ? "text-[var(--accent-ink)] opacity-80" : "text-[var(--dim)]"
                  }`}
                >
                  {v.sub}
                  {v.key !== "all"
                    ? ` · ${leads.filter((l) => l.lane === v.key && l.status === "new").length} new`
                    : ""}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Needs You Now strip */}
        <section aria-label="What needs you now" className="mt-6">
          <p className="text-sm font-semibold uppercase tracking-widest text-[var(--dim)]">
            Needs you now{venture !== "all" ? ` — ${LANE_LABEL[venture as Lane]}` : ""}
          </p>
          <div className="mt-1 flex items-end gap-4">
            <span className="text-5xl font-black tabular-nums leading-none text-[var(--text)]">
              {leadsQuery.isPending ? "—" : needs.length}
            </span>
            <div className="pb-1 text-sm leading-snug text-[var(--dim)]">
              <p>
                {hotNeeds.length > 0
                  ? `${hotNeeds.length} HOT: ${hotNeeds.map((l) => l.name).join(", ")}`
                  : "Nothing HOT sitting untouched."}
              </p>
              <p>{waitingCount} waiting on a reply.</p>
            </div>
          </div>
        </section>

        {/* Search + filters */}
        <div className="mt-5">
          <label htmlFor="lead-search" className="sr-only">Search leads</label>
          <input
            id="lead-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search a name or what they want…"
            className="w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-base text-[var(--text)]"
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Filter leads">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              aria-pressed={filter === f.key}
              aria-label={`Filter: ${f.label}`}
              onClick={() => setFilter(f.key)}
              className={`min-h-9 rounded-full px-3.5 text-sm font-semibold ${
                filter === f.key
                  ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                  : "bg-[var(--surface-alt)] text-[var(--text)]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {formError ? (
          <p className="mt-3 text-sm font-semibold text-[var(--dead)]" role="alert">
            {formError}
          </p>
        ) : null}

        {/* List */}
        <section aria-label="Leads" className="mt-2">
          {leadsQuery.isPending ? (
            <p className="py-10 text-center text-[var(--dim)]">Loading the board…</p>
          ) : leadsQuery.error ? (
            <div className="py-10 text-center">
              <p className="text-[var(--dead)]">The board didn't load.</p>
              <button
                type="button"
                onClick={() => leadsQuery.refetch()}
                className="mt-3 min-h-11 rounded-[var(--radius)] bg-[var(--surface-alt)] px-4 font-semibold text-[var(--text)]"
              >
                Try again
              </button>
            </div>
          ) : leads.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-lg font-bold text-[var(--text)]">No leads on the board yet.</p>
              <p className="mt-1 text-sm text-[var(--dim)]">
                Add the first one below and it shows up here for both of you.
              </p>
            </div>
          ) : visible.length === 0 ? (
            <p className="py-10 text-center text-[var(--dim)]">
              Nothing matches that filter. Good problem to have.
            </p>
          ) : (
            visible.map((lead) => (
              <LeadCard
                key={lead.id}
                lead={lead}
                person={person}
                onStatus={(l, status) =>
                  statusMutation.mutate({ id: l.id, status, handledBy: person })
                }
                onEdit={(l) => {
                  setEditing(l);
                  setShowForm(false);
                }}
                onDelete={(l) => setConfirmDelete(l)}
              />
            ))
          )}
        </section>

        {/* Fleet layer */}
        <FleetSection />

        {/* Add / edit panels */}
        {editing ? (
          <section aria-label="Edit lead" className="mt-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
            <h2 className="mb-3 text-lg font-bold text-[var(--text)]">Edit lead</h2>
            <LeadForm
              key={editing.id}
              initial={editing}
              pending={updateMutation.isPending}
              error={null}
              onCancel={() => setEditing(null)}
              onSubmit={(values) =>
                updateMutation.mutate({ id: editing.id, ...values })
              }
            />
          </section>
        ) : null}

        {showForm && !editing ? (
          <section aria-label="Add a lead" className="mt-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
            <h2 className="mb-3 text-lg font-bold text-[var(--text)]">Add a lead</h2>
            <LeadForm
              initial={null}
              pending={createMutation.isPending}
              error={null}
              onCancel={() => setShowForm(false)}
              onSubmit={(values) => createMutation.mutate(values)}
            />
          </section>
        ) : null}

        {confirmDelete ? (
          <div
            className="fixed inset-0 z-20 flex items-end justify-center bg-black/50 p-4 sm:items-center"
            role="dialog"
            aria-modal="true"
            aria-label={`Delete ${confirmDelete.name}`}
          >
            <div className="w-full max-w-sm rounded-[var(--radius)] bg-[var(--surface)] p-5">
              <p className="text-base font-bold text-[var(--text)]">
                Delete {confirmDelete.name}?
              </p>
              <p className="mt-1 text-sm text-[var(--dim)]">
                Gone from the board for both of you. No undo.
              </p>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => deleteMutation.mutate(confirmDelete.id)}
                  disabled={deleteMutation.isPending}
                  aria-label={`Confirm delete ${confirmDelete.name}`}
                  className="min-h-11 flex-1 rounded-[var(--radius)] bg-[var(--dead)] px-4 font-bold text-white disabled:opacity-50"
                >
                  Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(null)}
                  className="min-h-11 flex-1 rounded-[var(--radius)] bg-[var(--surface-alt)] px-4 font-semibold text-[var(--text)]"
                >
                  Keep it
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </main>

      {/* Add button */}
      {!showForm && !editing ? (
        <button
          type="button"
          onClick={() => setShowForm(true)}
          aria-label="Add a lead"
          className="fixed bottom-5 right-5 z-10 min-h-12 rounded-full bg-[var(--accent)] px-6 text-base font-bold text-[var(--accent-ink)] shadow-lg"
        >
          + Add lead
        </button>
      ) : null}
    </div>
  );
}
