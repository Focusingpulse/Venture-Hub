# Fleet protocols carried into this repo

The operating rules every agent in this fleet works under, in public-safe form.
These are the characteristics brought forward from the fleet orchestration so
any agent (Neo, Mammoth AI, or the home fleet) builds the same way.

## Attribution and provenance

- Every artifact an agent produces carries: agent name, job id, run id, and
  timestamp. Producer is always separate from source.
- Agent IDs are never invented. When no stable ID exists, identity is carried
  by agent name + job id + run id, stated plainly.
- Every run writes a receipt (JSON) recording inputs, outputs, counts, and
  validation result. A receipt's commit SHAs point at the delivery of the run
  it documents. Never record an unconfirmed SHA.
- Local and remote histories are parallel, not identical; record both SHAs.
- Validators run before commit. A failing run is fixed, never committed.

## Multi-agent writes

- Agents add and update records through attributed actions (agent name + job).
- Agent writes never overwrite a human decision. In the HUD: agent updates
  cannot change a status tapped by Chris or Sandra.
- Dedupe by stable key (source URL for leads) so two agents cannot create
  the same record twice. Same key + same state = no duplicate.
- Charter-level changes (scope, cadence, ranking rules, escalation) are
  proposed for the owner's decision, never self-applied. Evidence-level
  refinements may be applied and logged.

## Read-only boundaries

- Social platforms are read-only for agents: no posting, commenting,
  reacting, joining, or messaging. Humans send everything themselves.
- A job post is a signal, not a verified lead. Re-check before outreach.
- Contact details are recorded only as the person published them.

## Honest content

- No deception, nothing manufactured. Claims are graded by evidence level:
  field experience, second-hand, vendor claim, speculation — labeled as such.
- Observation is separated from inference. Rumors are labeled unverified.
- No health-outcome, revenue, or ranking promises in any venture copy.

## Budget discipline

- Machines do counting, checking, copying, and watching (GitHub Actions,
  Python, Cloudflare runners). Model time is reserved for judgment.
- Cheap delta checks first; deep reads only on change. One batched push per
  repo per day. No empty commits.
- Usage is checked only when the owner asks.

## Security (see SECURITY.md)

- No credentials, tokens, personal contact data, or private operational
  detail in public repos. Public copies ship code and example data only.
- Anything needing a human tap (approvals, sends, joins, purchases) is
  recorded on a pending-requests list the day it stalls — approval cards
  expire silently, lists don't.
