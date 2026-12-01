# Cloudflare deployment plan — shared, password-protected board

Goal: Chris and Sandra both open the same board from any device, work it at
the same time without confusion, and nobody else sees it. Agents (Hot Chit,
Neo, Mammoth AI, the home fleet) push attributed updates through the same
backend. The GitHub repo stays public (code + example data only); the live
site is locked.

## Architecture

- **Cloudflare Pages** — serves the board UI at a public address
  (e.g. `hud.<domain>` or a `*.pages.dev` subdomain to start).
- **Cloudflare Access** — sits in front of Pages. Only listed identities get
  in (Chris, Sandra; anyone else added later by policy). Login by email
  one-time code or an identity provider. Everyone else sees a login wall.
- **Cloudflare Worker** — the API. Same actions as `server/src/actions.ts`
  (list/create/status/update/delete leads; agent add/update; fleet rows),
  exposed as JSON endpoints. Two auth paths:
  - Humans: Access JWT from the browser session.
  - Agents: per-agent API keys (one per agent, named, revocable), sent as
    bearer tokens, stored as Worker secrets — never in this repo.
- **Cloudflare D1** — the database. Same schema as `server/src/schema.ts`
  (leads, fleet_entities, fleet_agents, fleet_queue_items), migrations from
  `drizzle/`. One source of truth for both humans and all agents.

## Simultaneous use, no confusion

- Every status tap is stamped with who (Chris/Sandra) and when, server-side.
- Agent updates carry agent name + job and can never overwrite a human tap
  (enforced in the Worker, same rule as the Muse Space actions).
- Concurrent taps on the same lead: last write wins per field, with the
  stamp showing who set it last. The UI polls/refreshes so both phones
  converge within seconds.
- Leads dedupe by source URL at insert, whoever submits them.

## Setup steps (owner does the account steps; agents do the rest)

1. Owner: create the public GitHub repo from this source (code only).
2. Owner: Cloudflare account → Pages project connected to the repo;
   D1 database created; Access application created for the Pages domain
   with Chris + Sandra as allowed identities.
3. Agents: port `server/src/actions.ts` handlers to the Worker, run the
   `drizzle/` migrations against D1, wire the client to the Worker API,
   set per-agent keys as Worker secrets.
4. Owner: first login through Access on both phones; tap-test one lead
   from each phone at the same time.
5. Agents: point lane jobs at the Worker API for attributed lead/fleet
   updates; the Muse Space board becomes a mirror, then retires.

## Cost shape

Pages + Workers + D1 free tiers cover a two-person board with agent traffic
comfortably. Access is free for small teams. No card required to start.

## Security notes

- Real lead data lives only in D1 behind Access + agent keys. Nothing real
  ships in this public repo (see `SECURITY.md`).
- Agent keys are per-agent and revocable; a leaked key exposes writes for
  that one agent identity, which is attributable and can be cut off.
- The public repo documents the system; it never contains the data.
