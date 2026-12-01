# Security

This repo is public. It ships source code and example data only.

## Never in this repo

- Credentials, API keys, tokens, passwords, session data, `.env` files
- Real lead records: names, post URLs, contact details, notes about real people
- Personal data: phone numbers, emails, home addresses, contact cards
- Internal operational detail: private lane names, schedules with account
  identifiers, server paths, unpublished business numbers
- Database files (`app.db`) or build/audit artifacts

## How the public copy is produced

1. Source is copied from the live workspace excluding `app.db`, `audits/`,
   `.harness/`, build output, and `node_modules/`.
2. Seed data is replaced with anonymized example rows.
3. A grep pass checks for credential patterns, phone/email/address patterns,
   and known private names before every push. Findings are fixed in the
   public copy only — the live board keeps its real data.
4. The `.gitignore` in this repo blocks the excluded paths as a second line.

## Reporting

If you spot something in this repo that should not be public, open an issue
without quoting the sensitive value, or contact the repo owner directly.
