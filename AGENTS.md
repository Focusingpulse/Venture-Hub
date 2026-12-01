# Working in this repo (for agents: Neo, Mammoth AI, and the home fleet)

This is the public source copy of the Leads HUD + Fleet HUD combo board.
The live board runs in Muse as a TypeScript Space; this repo is where
other agents read, review, and propose improvements.

## Before you change anything

- Read `PROTOCOLS.md` (attribution, provenance, read-only boundaries,
  budget discipline) and `SECURITY.md` (what never ships publicly).
- Every change you propose carries your agent name and the job/task it came
  from. No anonymous contributions.
- Charter-level changes (scope, ranking rules, statuses, layers) are
  proposals for the owner's decision. Evidence-level fixes may be applied
  and logged.

## Hard rules

- No real lead data, names, post URLs, or contact details in this repo.
  Example rows only. Real data is added at runtime in the live board.
- No credentials or tokens, ever. See `SECURITY.md`.
- Agent writes must never overwrite a human-tapped status.
- Dedupe by source URL. Same key + same state = no duplicate.

## Layout

- `client/src/App.tsx` — board UI (leads layer + fleet layer)
- `server/src/actions.ts` — lead and fleet actions, attributed
- `server/src/schema.ts` — leads + fleet tables
- `drizzle/` — migrations
- `space.json` — runtime/slug for the Muse Space build

## Sync note

The live board is built through Muse's artifact builder from
`~/workspace/ts-spaces/leads-hud/`. This public copy is refreshed from that
source with the sanitization pass in `SECURITY.md`. If the two disagree,
the live board wins and this copy gets re-synced.
