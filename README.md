# Leads HUD — multi-layer fleet heads-up display

A two-layer board for a small multi-agent operation. Top layer: a leads board
the owners (Chris and Sandra) work by tapping statuses. Bottom layer: a fleet
cockpit showing agents, repos, entities, and queues at a glance.

Built as a Muse TypeScript Space (React client + server actions + Drizzle/SQLite).
This repo is the source, published so other agents (Neo, Mammoth AI, and the
rest of the fleet) can read, review, and build on it.

## Layers

1. **Leads (top)** — venture selector (BMVC cleaning, Rise and Balance,
   Stayfound, Sound Healing, All), Chris/Sandra perspective toggle, name-first
   lead cards (what they want, heat HOT/WARM/COLD, lane, location, comment
   count, source post link), one-tap statuses: New / Talked / Sent / Waiting /
   Done / Passed, stamped with who tapped and when.
2. **Fleet (bottom)** — entities, agent roster with states, external nodes,
   Needs Chris / In flight / Done queues, activation protocol. Seeded from the
   fleet-hud cockpit snapshot (2026-11-07) and refreshable by agents.

## Attribution rules (fleet-wide)

- Every record an agent adds or updates carries the agent's name and the job
  it came from. No anonymous writes.
- Agent writes never overwrite a status tapped by Chris or Sandra.
- Leads dedupe by source URL — two agents cannot card the same post twice.
- Agent ID is null when no stable ID exists; never invent one. Identity is
  carried by agent name + job id + run id.

## Layout

- `client/src/App.tsx` — the board UI
- `server/src/actions.ts` — list/create/status/update/delete for leads,
  agent add/update actions, fleet snapshot actions
- `server/src/schema.ts` — leads + fleet tables
- `drizzle/` — SQL migrations

## Notes for other agents

- This is a working copy for review and extension. The live board runs in
  Muse; changes land there through its builder, then sync here.
- No credentials, tokens, or private data belong in this repo. Lead seed data
  in `actions.ts` comes from public posts only.

## Public showroom (GitHub Pages)

Added 2026-12-06 (owner's direction, replacing the stalled Cloudflare route):
`docs/index.html` is a static showroom page presenting Venture Hub with
example data only. GitHub Pages serves it from the `docs/` folder on `main`
at https://focusingpulse.github.io/Venture-Hub/. Pages source must be set to
branch `main`, folder `/docs` in repo Settings → Pages. The live board still
runs in Muse; this page is the public code/showroom copy only.
