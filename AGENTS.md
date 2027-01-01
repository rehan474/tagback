# Working on TagBack

Read docs/design.md and docs/build-plan.md before implementing a feature. Preserve the owner and finder trust boundaries. Authorize every owner operation on the server. Verify database policies independently and keep public responses limited to explicit public fields.

Use supported libraries for authentication, token handling and QR generation. Keep fixtures synthetic, secrets outside Git, and private data out of logs and evidence. Add regression coverage when changing authorization, privacy, token behavior or abuse controls.

Record Codex use and actual verification in EVIDENCE.md. Mark work incomplete until verified.

## Build with Codex

Use the weighted criteria in [the judging guide](JUDGING.md) for every milestone. Update EVIDENCE.md with stage, actual model and effort if visible, why the tool fit, the observed result, reviewer feedback and a commit or test. Distinguish planned checks from verified outcomes. Never infer past settings. Preserve both planning and implementation history. Verify the runnable archive and public revision before submission.

## Product and design rules for every change

- Keep TagBack focused on returning lost belongings privately. Show the tag and the return flow first. Luggage is one example. Keep the interface in English.
- Apply the [design guide](docs/design.md) and these rules to every new page, component, dialog, error, empty state and printable asset. Current choices override older mockups. Use the approved return-tag mark, Manrope display type, Geist body text and Geist Mono for short labels.
- Reuse the CSS variables and shared buttons, fields, cards and navigation in src/app/styles.css. Use ink on porcelain, lime on dark surfaces and ink on lime. Keep cobalt for product imagery and intentional focus indicators. No blue hover text or decorative underlines. Keep links identifiable with icons or clear controls.
- Give interactive elements visible hover, keyboard focus, pressed, pending and disabled states where applicable. Use brief motion to clarify changes. Respect reduced motion, avoid layout shifts and never rely on hover or color alone.
- Check phone, tablet and desktop widths, including 375, 639 and 1280 px. Check long names, wrapping, contrast, touch targets, keyboard order and zoom. Keep the local preview accessible and verify the changed flow in a browser.
- Keep the homepage demo synthetic and separate from real inbox writes. Label local-only screens accurately. Never imply cross-device delivery from loopback.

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
- Keep production local until the owner explicitly authorizes deployment. Do not provision paid services or change hosted data without approval.

## Delivery and competition checklist

- Work on focused branches and use reviewable PRs. Preserve existing changes and history. Document dependencies between stacked PRs. Do not publish private test data or merge unreviewed changes.
- Apply Ponytail guidance to reuse existing code and avoid unnecessary dependencies while completing the requested features. For complex privacy or data changes, plan failure cases first and review the resulting diff.
- Use Node 26 and npm ci for clean installs. Run npm run verify and git diff --check before handoff. Report the actual checks run and any unverified cases. Distinguish local results from hosted CI.
- Track Understand, Plan, Build, Test, Review, Document, Ship and Automate in EVIDENCE.md. Use the supplied weights for lifecycle (30), Codex use (25), model and effort discipline (20), engineering craft (15) and originality (10). Record verifiable model details only.
- Maintain a public repository with commit history and AGENTS.md, a Codex Evidence Pack and either a runnable release or an approved live URL. Check the release from a clean checkout against JUDGING.md. Do not claim completion based on a mockup or an older ZIP.
