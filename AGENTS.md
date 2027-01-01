# TagBack engineering guide

Applies to this repository, including the app, assets, database, tests, automation and public evidence. These are project conventions. Record any approved change to a convention alongside the implementation.

## Before editing

Read docs/design.md and docs/build-plan.md before implementing a feature. Preserve the owner and finder trust boundaries. Authorize every owner operation on the server. Verify database policies independently and keep public responses limited to explicit public fields.

Use supported libraries for authentication, token handling and QR generation. Keep fixtures synthetic, secrets outside Git, and private data out of logs and evidence. Add regression coverage when changing authorization, privacy, token behavior or abuse controls.

Record Codex use and actual verification in EVIDENCE.md. Mark work incomplete until verified.

## Build with Codex

Use the weighted criteria in [the judging guide](JUDGING.md) for every milestone. Update EVIDENCE.md with stage, actual model and effort if visible, why the tool fit, the observed result, reviewer feedback and a commit or test. Distinguish planned checks from verified outcomes. Never infer past settings. Preserve both planning and implementation history. Verify the runnable archive and public revision before submission.

## Architecture and local setup

- The app uses Next.js App Router, React and TypeScript. Check the installed Next.js guides under `node_modules/next/dist/docs` before changing framework behavior. Treat planning documents as proposals where they differ from shipped routes.
- Before committing, verify both Git author and committer match the owner’s configured rehan474 GitHub identity. Never commit as Codex. Record AI assistance in EVIDENCE.md.
- Work from the repository root. Use Node 26, the npm lockfile and `npm ci` for clean checkouts. For development run `TAGBACK_LOCAL_WORKSPACE=1 npm run dev -- --hostname 127.0.0.1 --port 3017`. For production-like local verification use the commands in [JUDGING.md](JUDGING.md). Never expose the local workspace on the network.
- Keep browser interactions in small client components. Keep server actions, cookie reads, database operations and signing material server-side. Treat all browser-supplied values, including bound action arguments, as untrusted.
- Check `src/app` for route behavior, `src/lib` for shared domain logic, `db` for managed database policy candidates and `tests` for regression coverage. Preserve the separation between the isolated demo, local SQLite and optional managed authentication.
- Review the diff, affected callers, test fixtures and migration impact before editing. Preserve unrelated user changes. Avoid broad rewrites, generated-file edits and unrelated dependency upgrades.

## Product and design rules for every change

- Keep TagBack focused on returning lost belongings privately. Show the tag and the return flow first. Luggage is one example. Keep the interface in English.
- Apply the [design guide](docs/design.md) and these rules to every new page, component, dialog, error, empty state and printable asset. Current choices override older mockups. Use the approved return-tag mark, Fredoka for the interactive wordmark, Manrope display type, Geist body text and Geist Mono for short labels.
- Reuse the CSS variables and shared buttons, fields, cards and navigation in src/app/styles.css. Use ink on porcelain, lime on dark surfaces and ink on lime. Keep cobalt for product imagery and intentional focus indicators. No blue hover text or decorative underlines. Keep links identifiable with icons or clear controls.
- Give interactive elements visible hover, keyboard focus, pressed, pending and disabled states where applicable. Use brief motion to clarify changes. Respect reduced motion, avoid layout shifts and never rely on hover or color alone.
- Check phone, tablet and desktop widths, including 375, 639 and 1280 px. Check long names, wrapping, contrast, touch targets, keyboard order and zoom. Keep the local preview accessible and verify the changed flow in a browser.
- Keep the homepage demo synthetic and separate from real inbox writes. Label local-only screens accurately. Never imply cross-device delivery from loopback.

## Navigation, motion and demo media

- Every new secondary screen needs an obvious Back route. Reuse BackLink, prefer same-origin history and provide a safe home fallback for direct entry. Never place finder tokens or arbitrary return URLs in query strings. Dialogs must support Escape, visible close controls and return focus to the trigger.
- Use Brand for the logo link. Set Tag in paper on dark backgrounds and ink on light ones. Keep Back lime with an ink capsule on light surfaces. Keep its bubble animation brief, on hover or focus only, and keep printed wordmarks motionless. Reuse TiltCard for decorative depth. Keep QR data, camera feeds, focused forms, text entry and print layouts stable. Active tag cards scroll in normal flow. Animate only the surrounding frame. Never suggest a scan or delivery occurred without a real event.
- Footer links need distinct padded targets, visible focus, stable spacing and matching hover colors. Preserve the separate profile, project, privacy and back-to-top actions. Test narrow widths and long labels.
- Keep a user-initiated demo video reachable from the homepage demo and workspace. Maintain playback controls, a poster, a text alternative and pause on dismissal. Update the walkthrough when the return flow changes. Use original or authorized assets and synthetic examples. Never embed active personal QR codes in public media.
- After UI work provide working local preview links. Test on a running build and report what was actually observed.

## Scanner and print

- Request camera access only after a user action. Stop tracks on exit, cancellation and page hide. Provide photo fallback and clear recovery for denied access. Keep frames and photos on-device.
- Decode only the expected TagBack origin and exact finder path. Never open arbitrary scanned destinations. A valid URL still requires server validation.
- Use the real finder URL for each label. Keep the logo outside the QR pattern and its four-module quiet zone. Preserve high contrast, a 40 mm printed code and a single selected label in print. Never include nicknames or owner identifiers.
- Test raw QR and exported label decoding separately. Check replacement, disabling and old printed copies. Record physical print and device tests separately from simulations.

## Backend and data safety

- Resolve owner identity from the server session for every operation. Check ownership in the query, including reads, reprints, inbox state and label changes. Test anonymous, expired and two-owner cases. Verify database policies separately.
- Public finder responses allow only the public category and necessary form UI. Exclude owner details, private labels, inbox records and internal IDs from HTML, serialized data and errors. Prevent indexing, referrer leakage and shared caching of sensitive pages.
- Validate input types, allowed categories, trimmed lengths and request bounds on the server. Render plain text, parameterize SQL and validate redirect destinations. Use maintained authentication and QR libraries. Keep secrets and local databases out of Git.
- A success screen must represent a confirmed server write or identical retry. Keep writes atomic, reject stale changes and preserve inbox history on rotation. Cover duplicate submissions, conflicting retries, disabled links and rate limits with regression tests.
- Keep logs and evidence free of QR tokens, session data, personal messages and credentials. Use temporary databases and synthetic fixtures. Test retention, migration and rollback on isolated data before production changes.
- The owner approved the [Vercel demo](https://tagback-rehan474.vercel.app). Keep SQLite and managed data off the public demo. Do not provision paid services or change hosted data without approval.

## Delivery and competition checklist

- Work on focused branches and use reviewable PRs. Preserve existing changes and history. Document dependencies between stacked PRs. Do not publish private test data or merge unreviewed changes.
- Apply Ponytail guidance to reuse existing code and avoid unnecessary dependencies while completing the requested features. For complex privacy or data changes, plan failure cases first and review the resulting diff.
- Use Node 26 and npm ci for clean installs. Run npm run verify and git diff --check before handoff. Report the actual checks run and any unverified cases. Distinguish local results from hosted CI.
- Track Understand, Plan, Build, Test, Review, Document, Ship and Automate in EVIDENCE.md. Use the supplied weights for lifecycle (30), Codex use (25), model and effort discipline (20), engineering craft (15) and originality (10). Record verifiable model details only.
- Maintain a public repository with commit history and AGENTS.md, a Codex Evidence Pack and either a runnable release or an approved live URL. Check the release from a clean checkout against JUDGING.md. Do not claim completion based on a mockup or an older ZIP.


## Review and release responsibilities

- Before opening a PR, describe the problem, relevant constraints, implementation, evidence, known gaps and rollback path. Check the staged file list for accidental local data, personal details, export artifacts and secrets. Reference the correct base branch and dependent reviews.
- Use least privilege for CI and hosted integrations. Review workflow changes and lockfile diffs. Separate local, preview and production configuration. Publish only authorized changes and never rewrite shared branch history.
- For security-sensitive changes, review the whole flow from UI through server authorization to storage. Track findings by severity and location. Resolve or explicitly block release on high-impact privacy, access, token, abuse or data-loss findings.
- For migrations, preserve existing records, test upgrades with synthetic data and document recovery. Validate hosted sign-in, allowed redirects, origin settings, rate limits and retention before enabling production.
- Record exact commands, environment, observed outcomes and outstanding checks in the PR or evidence log. Report limitations such as missing hardware separately. Never claim hosted CI, physical scans, review approval, deployment or competition submission without confirmation.
- Keep [README.md](README.md), [JUDGING.md](JUDGING.md), [EVIDENCE.md](EVIDENCE.md) and [the coding plan](docs/next-build.md) consistent with the current revision. Review the organizer’s latest requirements before final submission. Avoid publishing private workshop links, credentials or session transcripts.

## Local return flow acceptance criteria

These are TagBack engineering checks. The submission deliverables and judging weights above come from the participant’s checklist.

| Change | Required regression checks |
|---|---|
| Session or owner query | Check expiry inside the database operation. Use two synthetic browser profiles with different deadlines. Verify access immediately before expiry and rejection at expiry. Renewal requires the current valid cookie and resets access to seven days from renewal. Preserve labels and messages. Expiry blocks access immediately. Cleanup happens when a new workspace starts. |
| Finder or inbox | Keep nicknames and message history private. Verify matching retries, conflicting retries, archive and restore. Check the ninth message within one hour, the exact hour boundary and the 100-message capacity per tag. Explain when waiting can help. |
| Label or export | Keep wording limited to approved presets. Match the card, PNG and printed wording. Decode the complete export against the selected tag. Verify only one label prints and a replacement retires the previous URL without losing messages. |
| Camera or photo | Exercise denied, missing and busy devices. Test switching cameras, stopping during a pending request and leaving during photo decoding. An abandoned scan must never navigate. Confirm the photo fallback accepts only the exact local finder path. |

## Evidence and release procedure

1. Start each milestone with the user problem and a testable outcome. Work through implementation, regression checks, review and documentation in order. Continue independent work without routine approval pauses. Keep real data local.
2. For each material decision record the lifecycle stage, Codex task, tool choice, observed model and effort settings, result and remaining uncertainty. Link the relevant test or commit. Record unavailable settings explicitly. Separate reviewer feedback from self-review.
3. Run the automated checks in the judging guide. The submission test checks local files and evidence headings only. Verify repository visibility, public commit history and hosted checks independently for the candidate SHA.
4. Follow the release rehearsal in JUDGING.md. Use the same SHA for the public source link and ZIP. Exclude local data and configuration secrets. Rebuild the archive after any source or evidence change.
5. Hand off the public repository and revision, evidence pack and verified runnable archive or approved live URL. Identify pending reviews and hardware checks. Only mark submission complete after the organizer confirms receipt.

## Component ownership

Follow [the component map](docs/components.md). Keep route composition, server actions, pure calculations and browser interactions separate. Preserve the local and managed authentication boundaries when adding account features.
