# TagBack build and release plan

[Live TagBack demo](https://tagback-rehan474.vercel.app/#demo) · [Privacy](https://tagback-rehan474.vercel.app/privacy)

The public demo uses sample messages in your browser. Use the local release for real SQLite writes and printable tags.

## Scope and success

TagBack gives owners a printable QR label for lost belongings. A finder scans it on any phone and sends a message. The owner reads it privately. Target under one minute to create a tag, and under 30 seconds to submit the finder message. Validate on a real phone and record measured times.

MVP includes sign-in, private item nickname and public category, QR creation and reprinting, anonymous finder message, owner inbox, tag disabling and rotation, and a safe sample demo. Defer replies, rewards, photos, location collection and scan analytics. The owner receives the message in the MVP. For an actual handoff, a finder can optionally leave a contact method with an explicit notice that it is shared with the owner. The default demo uses only synthetic data.

## Architecture

- Next.js App Router, TypeScript, Tailwind and React on Vercel. Use server-rendered pages and small client components for forms and demo state. Choose a supported Node LTS on scaffold day and lock it across CI and hosting.
- Supabase Auth and Postgres, with managed sign-in and server-verified sessions. Start with email sign-in using a verified delivery path and exact callback allowlist. Confirm production SMTP and sign-in flow before committing to email links as the only option.
- Use SQL migrations with row-level security and a server-only data access layer. Keep preview and production data and credentials separate. Use Zod validation, a maintained QR library, Vitest, Playwright and GitHub Actions.
- Owner queries use the logged-in identity and database ownership policies. Anonymous finder routes use a dedicated least-privilege server database role or narrow functions callable only by the server role. Revoke default function execution grants and validate roles in integration tests. No broad anonymous table access or application-wide admin credential.

## Pages and server operations

| Route | Audience | Responsibility |
|---|---|---|
| / and /demo | Public | Homepage and isolated sample scan-to-inbox experience |
| /sign-in and /auth/callback | Public | Managed sign-in, safe callback and session establishment |
| /dashboard and /inbox | Owner | Paginated item and message lists scoped to current account |
| /items/new and /items/[id] | Owner | Create, rename, reprint, disable and rotate; QR accessible only to owner on these routes |
| /t/[token] | Finder | Return only allowed category and form for active tag; uniform unavailable state otherwise |
| /api/t/[token]/messages | Finder | Bounded submission, abuse checks and idempotent write |
| /privacy | Public | State what is stored, who can read it and when it expires |

Use authenticated server actions for owner mutations with origin checks. Return structured field errors and generic server failures. Finder write returns confirmation on success, 400 for invalid input, 404 for unavailable tag and 429 with Retry-After for abuse. Fail safely with a retry message when the shared abuse-control store is unavailable. Keep scan and reprint responses uncached.

## Data and consistency

- Items hold an internal UUID, owner ID, private nickname, category and timestamps. Tag records hold an item ID, unique lookup digest, encrypted token and key version, status and revocation timestamps. Enforce a single active tag per item.
- Generate at least 128 bits of randomness using the platform CSPRNG. Store a digest for indexed lookup and an authenticated encrypted copy for owner-only reprint, through a maintained library or managed key service. Keep keys in server secret storage. Use versioned keys and verify an explicit rotation and recovery procedure before launch. Reprinting uses the same token. Product-level tag rotation revokes the old label.
- Messages hold a tag ID, plain-text body, optional finder contact, created time and owner read time. Index inbox ordering and retain a per-tag unique submission nonce. Retrying the same request must yield one message.
- Submit, disable and rotate coordinate on the tag row so a revoked tag cannot accept messages after revocation commits. Use transactions for rotation and deletion. Default message retention is 90 days, with early deletion by the owner and cleanup documented for backups.
- Build migrations and synthetic seed fixtures for local and CI use. Account A, account B, anonymous finder and disabled-tag fixtures are required.

## Security and privacy review

| Risk | Control and acceptance check |
|---|---|
| Cross-account data access | Enforce ownership on every read and write, including print and mark-read. Verify independently at application and database boundaries with two controlled accounts. |
| Public data disclosure | Use explicit response fields. Exclude names, emails, nicknames, account IDs and full records from page HTML, RSC payloads and error responses. No browser storage of sensitive records. |
| QR token leakage | Treat links as shareable finder capabilities. Keep tokens out of event logs and error reports, configure platform log redaction or limited access and retention, set no-referrer and noindex on tag pages, and omit third-party resources there. Revocation provides recovery when a label is copied. |
| CSRF, injection and unsafe rendering | Verify same-origin state changes and trusted callback destinations. Render messages as plain text, use parameterized SQL, limit request size and field lengths, reject unexpected fields, and test browser headers including CSP and frame restrictions. Use managed session settings suited for HTTPS and avoid shared caches. |
| Spam and resource abuse | Use shared atomic per-tag and short-lived keyed network limits, a honeypot, a message size cap and an upper bound on accepted writes. Verify proxy IP handling with hosting docs before reliance. Avoid permanent source IP logs. |
| Secret and dependency exposure | Separate environments, keep server-only credentials out of frontend bundles, use secret scanning and dependency checks, pin dependencies and CI actions, and give CI minimal permissions. |
| Public demo abuse | Use synthetic data and isolated demo state. Avoid global inbox writes, use bounded lifetime state and state clearly that the demo is simulated. |

Before launch, review the full source as a separate Codex session, record findings with severity and file references, verify fixes with regression tests, and rerun review after changes. Inspect app routes, auth redirects, frontend bundles, database grants, caching and production logs. Block release for unresolved critical or high findings involving authentication, cross-account access, token exposure or public mutation abuse.

## Testing and quality gates

| Level | Required checks |
|---|---|
| Unit | Validation, QR URL construction, token round-trip and reprint, status rules, idempotency semantics and UI state helpers. |
| Database and integration | Policy checks for two owners and anon, public field allowlist, cross-account action denial, concurrent rotation and submission, duplicate retry, shared rate limits, safe failure and retention. |
| Playwright | Owner sign-in with test fixture, create tag, open finder flow in a separate browser context, submit, see inbox receipt, reprint, verify the same link and disable. Repeat mobile layouts and test the sample demo without credentials. |
| Manual | Scan a physical black-and-white print on iOS and Android, test slow connections, keyboard focus, screen reader, reduced motion and browser print. Verify both camera QR scan and direct demo link. |
| CI | Clean install from lockfile, lint, typecheck, unit tests, database integration and production build on each PR. Add browser smoke checks with isolated test state. Store sanitized test output. |

## Lifecycle and milestones

| Stage | Output |
|---|---|
| Understand | Real lost-item scenario supplied by the owner, audience, alternatives and measurable success criteria. Mark assumptions until validated. |
| Plan | Approved design, route map, database model, privacy threat model and release checklist. |
| Build | First owner-to-finder vertical slice, then print, inbox, disable and public demo. |
| Test | CI suite, two-device scan results and privacy regression checks. |
| Review | Findings, fixes, links to commits and a final release decision. |
| Document | README, clean setup steps, env variable names without values, architecture, privacy page and known limitations. |
| Ship | Production deployment, public demo QR and link, smoke-test evidence, rollback steps and monitoring for errors and rate-limit events without sensitive payloads. |
| Automate | PR CI gates and message/counter retention job with a visible run result and a reproducible check. |

Aim for the vertical slice in week 1, print and privacy in week 2, test and preview in week 3, and production verification and submission in week 4. Internal targets are January 25, 2027 for shipping and January 28 for submission. The organizer specifies one month from the December 30 workshop, which points to January 30 without a published cutoff time.

Start CI early. Before public release, confirm stable HTTPS origin and callback URLs, apply migrations, review environment separation, seed only the demo fixture, scan in production and verify no secret or token content appears in logs. Keep rollback notes for the previous deploy and forward fixes for migrations. Final submission includes the public GitHub repo with history, tests and AGENTS.md, the evidence pack, and a live URL or runnable release.

## References

- [GeeksforGeeks contest page](https://www.geeksforgeeks.org/build-with-codex-access-code)
- [Official submission form](https://docs.google.com/forms/d/e/1FAIpQLScmhNGybHj5MBDIqfYy_u_bZWBR7xec9_VbiInaSVbRYESVjg/viewform)
- [Next.js data security](https://nextjs.org/docs/app/guides/data-security)
- [OWASP Next.js security checklist](https://cheatsheetseries.owasp.org/cheatsheets/Nextjs_Security_Cheat_Sheet.html)
- [Supabase and Next.js setup](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs)
