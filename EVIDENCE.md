# Codex evidence log

Record timestamp, lifecycle stage, model, reasoning effort when shown, Codex capability, decision, user review and verification link or commit. Include token usage when available. Preserve real session metadata and redact credentials and private data before export.

## First planning session

- Stage: Plan
- Work: Reviewed the eight-stage contest requirements, drafted the architecture and review plan, and generated a desktop homepage and mobile finder concept with ImageGen.
- Decisions proposed: One-way finder-to-owner messaging, a public category in place of the owner's private nickname, a real demo QR with a direct-link fallback, and reduced-motion behavior.
- Status: Planning only. Product assumptions, implementation, performance and security checks await validation.
- Evidence: [Design](docs/design.md) · [Build plan](docs/build-plan.md)

## Homepage build and browser check

- Stages: Build and Test.
- Work: Implemented the Next.js homepage, Geist typography, approved tag icon, and an isolated preset-message demo. Used ImageGen to create the backpack photo after choosing a bag as the lead use case.
- Verification: Production build and TypeScript compilation succeeded. Browser check selected a sample message, confirmed the exact text in the demo inbox, and reset the demo. At 390 px, the page had no horizontal overflow.
- Scope: This milestone does not provide accounts, production QR codes or real message delivery. Session model and effort metadata were not recorded for this entry.

## Suitcase scroll experience and local return flow

- Stages: Build, Test, Document.
- Work: Generated two suitcase frames with a small maker badge, built a scroll-driven tag sequence, added a browser-scoped owner workspace with SQLite persistence, and generated printable QR images using the configured local origin.
- Verification: Browser-generated a real QR, opened its finder URL, verified the owner's private nickname was absent, submitted a sample message, saw it in the owner inbox after reload, and confirmed a disabled tag no longer offered a submission form.
- Scope: QR links currently point to loopback. The production auth and database model remain pending, as do a physical phone scan and print check. Session model and effort are unavailable for this entry.

## Homepage interaction polish

- Stages: Build and Test.
- Work: Added a horizontal use-case gallery, accessible category and arrow controls, consistent icon buttons and project sharing links. Used product pages as visual references and kept original TagBack imagery.
- Verification: Production build and typecheck pass. Browser verified Next, End and Home across the three gallery views, correct GitHub/LinkedIn/email destinations, and a 390 px layout with horizontal snapping and no page overflow. No share was sent.

## Front-view design refresh

- Stages: Build, Test, Document.
- Work: Added the Explore disclosure and phone menu, a styled native message picker, refreshed feature and demo cards, and moved the two-photo zoom transition into the hero. Used Geist Sans for hierarchy and Geist Mono for section labels.
- Verification: Production build and typecheck passed. Browser confirmed a 1280 px sticky hero, a 390 px menu with no horizontal overflow, a changing zoom transform and close-up opacity as the page scrolled, and keyboard Escape dismissal. The styled picker still delivered the selected sample message into the inbox.

## Supplied template adaptation

- Stages: Build, Test, Document.
- Work: Reworked the homepage around the supplied editorial template. Kept TagBack artwork, colors, logo and functional demo. Removed the previous carousel and duplicate scan section, and omitted studio branding, portfolio content, placeholder contacts and continuous canvas motion.
- Verification: Production build and typecheck passed. At 1280 px the hero pinned and the close-up changed from zero to full opacity while the wide image reached 1.22×. At 390 px the page had no horizontal overflow. Browser checks covered Explore dismissal, the single-open accordion and delivery of a specified sample message.

## Tag-first motion and local production checks

- Work: Generated a standalone TagBack hero, removed the badge from the suitcase example, added restrained hover effects and a scroll-linked headline lift, then added opt-in Supabase email sign-in routes and a PostgreSQL ownership policy candidate.
- Verification: The browser loaded the hero artwork, showed scroll changing the headline and image transforms, and fit the 390 px viewport. The embedded PostgreSQL policy test verified two-account separation, anonymous denial, blocked direct message creation, and one-way tag revocation.
- Scope: No hosted resources were changed. Managed email delivery and the hosted database and finder integration are unverified.

## Local tag lifecycle

- Build and Test. Added My tags navigation, inbox refresh when returning to the tab, and explicit replacement of active or disabled labels.
- The SQLite regression test uses disposable data to check owner isolation, repeat submissions, retained inbox history, stale browser actions and rejection of old finder URLs. The PostgreSQL policy test, production build and TypeScript checks also passed with npm run verify.

## Local inbox and print layout

- Added an owner-scoped read state and reversible archive for existing and new messages. Labels use a 40 mm QR with a local test notice and exclude the private nickname.
- Verified the sample message in the browser through mark read, archive, restore and mark unread. The original state was restored. SQLite and embedded PostgreSQL tests, production build and typecheck passed. Physical print and camera testing are pending.

## Dashboard, privacy and automation

Added workspace totals, privacy guidance for owners and finders, and a GitHub Actions workflow for pull requests and main. The two local tests, production build and typecheck passed. Hosted workflow execution is pending publication.

## Competition evidence index

| Stage | Codex contribution and evidence | Boundary or next check |
|---|---|---|
| Understand | Identified two different audiences in the [scenario](JUDGING.md) and separated public category from private nickname. | Validate with a real owner and finder. |
| Plan | 27482d6 and a685831 document the security plan and visual blueprint. ImageGen explored layout before implementation. | Concept images are design references. |
| Build | f99bb9a added local QR handling. 83c4486 and d2fe612 added replacement and reversible inbox state. | Local SQLite only for the walkthrough. |
| Test | 897fdb3 added verification automation. After the CSS correction both automated tests, production compilation and type checking passed locally. | Physical label scan pending. |
| Review | Browser inspection found overlap at 639 px. 2f06e87 reserved image space. User feedback led to c45f1f5. Hover inspection of “Tag what you carry” returned RGB(17,24,32), no decoration and no background image. | Independent security review pending. |
| Document | The [walkthrough](JUDGING.md) specifies expected results for separate owner and finder sessions. | Confirm on a clean machine. |
| Ship | Local runnable source candidate with locked dependencies. Git history preserves both the public plan and local build. | Check public commit and archive before submission. |
| Automate | [GitHub Actions](.github/workflows/verify.yml) runs the same verification command on pull requests and main. | Hosted result and retention automation unverified. |

## Model record

Earlier stage settings were not captured in the project record. For the hover correction and competition packaging, the available identity was Codex based on GPT-6. The exact variant, effort setting and token counts were unavailable. Browser inspection was chosen to distinguish actual hover styles from source declarations. Git comparison established that the public plan and local implementation had separate histories.

For each new stage record the session date, displayed model, displayed effort, selection rationale, capability used, observed result and commit. Use a focused pass for copy and CSS, and a separate deeper review for owner isolation or data loss risks. These are future choices. Recover historical settings only from verifiable session records.

## Owner workspace preview

Build, test and review. Reused the tag image and existing owner data for the welcome screen and dashboard shortcuts. Browser inspection at 639 px exposed hard edges in the image. Applied the Ponytail guidance to fix the crop with CSS alone. Checked homepage navigation to My tags and the revised banner. Both tests, build and type checking passed locally. The signed-out welcome view was not inspected. Codex based on GPT-6, exact variant and effort unavailable.

## Scanner and label candidate

Build and test on feature/finder-preview. Codex based on GPT-6, effort and exact variant unavailable. The owner requested a branded QR and advanced scanner. Kept the logo outside the QR, used high correction and added local photo and camera decoding. A generated PNG round-trip test checks the destination and rejection of foreign URLs. All three tests, build and type checking passed. Browser inspection confirmed scanner navigation and controls. Save PNG produced no observable browser download event, so the branded export remains unverified. Camera hardware, printed labels and the full new finder flow still need verification.

## Review and next implementation plan

Reviewed the finder confirmation, local message insert and export flow. The current UI reads success from the URL and the store treats a repeated nonce as success without comparing message text. These are open findings. The [next coding sequence](docs/next-build.md) defines regression checks and the release order. Updated AGENTS.md to apply the same interface and backend standards to future changes. This planning pass makes no runtime changes.

## Delivery confirmation and scanner depth

Build, test and review. Codex based on GPT-6, exact variant and effort unavailable. The user requested 3D scanner and button feedback. The scanner tilts with mouse position and stays flat during camera use. Motion respects reduced-motion preferences.

- Commit fba2722 replaced URL-driven confirmation with a server action result. In a local browser, appending the former success query showed the input form. Sending a synthetic message produced one matching owner inbox entry.
- Local regression checks cover whitespace, invalid types, matching and conflicting retries, two owner sessions, eight accepted messages and a ninth rejection. All three test suites, production build and type check passed.
- The initial download event was missing. Added a native preview dialog, full-label decoding against the expected destination and an explicit blob download. The browser saved the PNG and the scanner photo picker reopened the exact original finder URL.
- Checked the scanner at 375, 639 and 1280 pixels and observed 3D transforms on the card and camera button. Physical camera and printed label tests are still pending.

## Gallery and return demo

The user requested matching card effects, a clearer privacy link and better gallery captions. Shared the scanner tilt component across cards. On desktop the demo finder card tilted independently and the real message form settled flat on focus. At 375 px the backpack card selected the correct prompt, the sample inbox showed the exact selected text, and reset restored the open-tag action. Checked the shield link and privacy page visually. Local tests, build and type checking passed. Codex based on GPT-6, variant and effort unavailable.

## Navigation, label motion and walkthrough

Build, review, test and documentation. Codex based on GPT-6, exact variant and effort unavailable. The owner requested a two-color rounded wordmark, motion across secondary headers, a walkthrough, clearer navigation and animated label cards.

- Browser checks confirmed three active QR previews decoded correctly and the cards remained in normal document flow at 375, 639 and 1280 px. Motion surrounds the stationary code. Tag unread totals reflect inbox data on render or refresh.
- An original 18-second silent animation illustrates the local return flow using synthetic examples. The illustrative QR opens the project repository. Verified playback and pause after Escape.
- Checked local sign-in, scanner, workspace, privacy and inactive tag screens at phone width. Verified the two-color header and seven staggered letter animations at 320 px, keyboard focus in the footer and Back navigation from privacy. The signed-in managed account and physical printing remain untested.
- Local npm run verify passed. Updated the repository instructions with shared design, data, validation and release expectations.

## Private dashboard search

Build and test. Codex based on GPT-6, effort and exact variant unavailable. Added in-memory tag and message filters. Search text is excluded from URLs. In a separate Playwright Chrome profile a synthetic finder message reached its inbox. Confirmed case-insensitive matching, an empty result, opening a hidden tag from a message, previewing the filtered PNG, removing a read message from Unread and clearing filters. Measured no horizontal overflow at 375, 639 and 1280 pixels. Local npm run verify passed. Physical print was not tested.

## Local session expiry | Build, review and test

Codex GPT-6. Reasoning effort unavailable. No external review yet.

Review found that a request could retain an owner digest past the cookie check. SQLite now checks the session deadline within each owner operation and finder lookup. A mocked clock in tests/local-label.test.mjs makes the seven-day boundary reproducible without touching real workspaces. Two staggered sessions showed that expiry blocked reads, label changes, inbox changes and finder retries while the second inbox remained available.

Node 26.7.0 locally passed npm run verify (three tests, production build and typecheck) and git diff --check. Hosted authentication and simultaneous lock contention remain unverified.

## Local renewal | Build, test and review

Codex GPT-6, reasoning effort unavailable. Owner feedback requested continued backend work. No external review yet. Renew the current session in place to preserve printed links and inbox ownership. Only a valid browser cookie can renew before expiry.

Node 26.7.0 passed npm run verify and git diff --check. A simulated clock verified the original and renewed deadlines, retained messages and labels, and rejection after expiry or without a cookie. Playwright checked horizontal overflow at 375, 639 and 1280 px, renewed a synthetic workspace and confirmed a later deadline after reload. No hosted account changes or physical device tests.

## Scanner recovery and label wording | Build, test and review

Codex GPT-6, effort unavailable. Preset wording keeps personal details out of printed labels. Photo reads now ignore stale results after page exit. No external review yet.

Node 26.7.0 passed npm run verify and git diff --check. Playwright exercised all three verified PNG previews across 375, 639 and 1280 px with no horizontal overflow. Simulated denied, absent and busy cameras showed distinct guidance. Uploading the final exported PNG after those errors opened the matching synthetic finder page. Physical scans and printing remain unverified.

## Message limits | Review, build and test

Codex GPT-6, effort unavailable. The finder previously received retry advice even when waiting could never free capacity. Separate hourly limits from a full tag. Node 26.7.0 passed npm run verify and git diff --check. An isolated SQLite fixture crossed twelve hourly windows, verified rejection one millisecond early and acceptance at the boundary, then checked capacity, identical retries and conflicts at 100 messages. External review and hosted load testing remain pending.

## Submission rules | Document and automate

Codex GPT-6, reasoning effort unavailable. The participant requested repository rules aligned with the judging checklist. Added feature acceptance criteria to AGENTS.md and a reproducible archive rehearsal to JUDGING.md. The existing CI test command discovers tests/submission.test.mjs, which checks the required local documents, evidence sections and walkthrough paths. Node 26 passed npm run verify (four tests, build and typecheck) and git diff --check. File checks cannot confirm public visibility, hosted CI, independent review or organizer acceptance.

## Clean release rehearsal | Browser regression

Codex GPT-6, effort unavailable. Playwright used separate owner and finder contexts against a fresh extraction of 35c28cb. Private nickname checks, delivery, archiving and restoration passed. The dashboard kept showing the retired label after replacement until reload. Reload confirmed the write succeeded. Revalidate the workspace after successful label changes. Require the link to change without manual reload before accepting the release. See the follow-up PR for the final rehearsal result.

## Inbox nickname feedback | Build and test

Codex GPT-6, effort unavailable. The owner flagged the nickname hover. Removed conflicting underline and background rules. Added a rounded lime target, diagonal arrow and matching focus treatment. Playwright verified lime, no underline, stable width and no horizontal overflow at 375, 639 and 1280 px. Reduced motion suppressed arrow movement and Enter reached the matching card. npm run verify passed all four tests, build and typecheck. The isolated b0d74cf rehearsal also confirmed replacement refreshed the link, the old page lost its message form and history remained available.

## Workspace component refactor | Build, test and document

Codex GPT-6, effort unavailable. The owner requested component-based development. Extracted server actions and focused UI components. A pure inbox summary allows direct tests of order and unread counts across folders. Node 26 passed five tests, production build and typecheck. Playwright verified a synthetic two-browser return, archive and restore, replacement and old link retirement. No horizontal overflow at 375, 639 and 1280 px. Managed sign-in remains disabled and separate from local owner sessions.

## Explicit owner registration | Build and test

Codex GPT-6, effort unavailable. The owner asked about signup and login. The SDK defaults to allowing registration. Split the two intents and inspect actual SDK requests using a simulated transport. Node 26 passed seven tests, production build and typecheck after adding the signup header icon. Playwright exercised both forms at 375, 639 and 1280 px with a local HTTP stub. All three login requests disabled account creation and all three signup requests permitted it. No emails were sent. Provider sessions, delivery and managed dashboard access remain unverified.

## Homepage motion review | Build and test

Codex GPT-6, effort unavailable. Five browser annotations informed a shared arrow component, gallery action, scroll and hover emphasis for both section titles and a distinct play control. Removed the duplicate image arrow. npm run verify passed seven tests, build and typecheck. Chrome screenshots at 639 px covered all five targets. Playwright checked horizontal overflow, Enter to open, Escape to pause and focus restoration at 375, 639 and 1280 px. Reduced motion at 375 px disabled arrow transitions.

## Demo typography and handoff | Review and test

Codex GPT-6, effort unavailable. Owner feedback identified the marker crossing the demo heading. Moved the accent below the final word and adjusted gallery descender clearance. Removed the decorative button-like connector and moved feedback to the receipt. Seven tests, production build, typecheck and git diff --check passed. Playwright verified send, receipt, reset and horizontal fit at 320, 375, 639 and 1280 px with reduced motion at 375 px. Reviewed heading screenshots at 375 and 639 px.

## Heading hover | Design and test

Codex GPT-6, effort unavailable. Owner requested clearer hover feedback. Screenshot review led to extra clearance under the gallery lettering. Chrome verified stable heading heights, color and sweep at 639 and 1280 px, with motion suppressed at 375 px under reduced motion. npm run verify passed seven tests, build and typecheck.

## Managed callback lifecycle | Review, build and test

Codex GPT-6, effort unavailable. GitHub reported successful Verify TagBack runs for PRs 10 through 14. Review found the callback previously selected the first of multiple code parameters. Reject ambiguous inputs and require a returned session. Node 26 passed npm run verify (eight tests, build and typecheck) and git diff --check. The new regression uses the installed Supabase SDK and real route with simulated HTTP and cookies. It checks failed and successful exchange, fixed redirects, no-store, browser isolation and local logout. Live provider behavior, email delivery and managed workspace access remain outstanding.

## Full heading interaction | Review and test

Codex GPT-6, effort unavailable. The owner flagged the first word of the demo title. Removed the marker on the two affected light sections. A short word sequence now responds to hover anywhere in each heading. Playwright verified first-word hover, stable heading height and horizontal fit at 320, 375, 639 and 1280 px. Reduced motion at 375 px preserved color without movement. Reviewed screenshots at 639 px. Eight tests, production build and typecheck passed. GitHub also reported success on PR 15.

## Managed owner overview | Build and verify

Codex GPT-6, effort unavailable. Added an authenticated read-only overview and a PostgreSQL function using caller privileges. Embedded PGlite checked two owners, missing identity, anonymous denial, disabled-tag history, projected fields, ordering and limits. Chrome with a loopback provider stub exercised sign-in, callback, populated, empty and unavailable states, logout and a protected revisit. Checked horizontal fit at 375, 639 and 1280 px. npm run verify passed eight tests, build and typecheck. Hosted Auth and PostgREST integration remain unverified. No cloud writes.

## Managed capacity and QR preparation | Build and verify

Codex GPT-6, effort unavailable. Review found that dashboard pagination alone did not enforce tag capacity. Added a bounded unique slot per owner. Embedded PostgreSQL verified failed migration rollback, preservation on upgrade, independent owner capacity, disabled labels and slot reuse. An authenticated synthetic insert was read back and rendered as a QR. The decoded URL matched the token without exposing the owner or nickname. npm run verify passed eight tests, build and typecheck. Concurrent transactions, hosted writes, production keys and managed finder delivery remain unverified.

## Managed finder delivery | Build and test

Codex GPT-6, effort unavailable. Added opt-in category lookup and message delivery. PGlite verified anonymous reads of category only, forbidden direct table access, malformed input, duplicate and conflicting retries, capacity, owner isolation and revoked labels. A temporary loopback HTTP adapter connected Chrome and Next.js to embedded PostgreSQL. A simulated 503 after the write followed by a retry produced one saved row. Checked nickname exclusion and absence of browser cookies, bearer authorization and raw QR token in adapter requests. Node 26 passed npm run verify (eight tests, build and typecheck). Hosted PostgREST and simultaneous writers remain unverified.

## Public demo | Ship and verify

The owner authorized the [Vercel demo](https://tagback-rehan474.vercel.app/#demo) and GitHub integration. Codex GPT-6, effort unavailable. A signed-out Chrome session verified the homepage, sample return receipt and privacy page at 26b3460. SQLite workspace and scanner returned 404. No database was provisioned. Added a Vercel guard and regression assertion so the local workspace stays off even if its flag is accidentally enabled.

GitHub pushes to main update production. Other branches receive preview deployments. The current public candidate was deployed from a review branch. Keep the production source revision in mind before merging older branches. Use the Vercel dashboard to restore the last verified deployment if a rollout fails.

## Owner labels and privacy badge | Build, review and test

Codex GPT-6, effort unavailable. The owner requested a branded trust cue. A shield with the return arrow links to the actual disclosure boundaries. No third-party certification is claimed. Node 26 passed npm run verify (eight tests, production build and typecheck). Chrome checked badge hover and horizontal fit at 375, 639 and 1280 px, reduced motion at 375 px and keyboard navigation to privacy. With synthetic provider responses, separate contexts verified creation, PNG decoding, protected reprinting, delivery, confirmed disable, old link retirement and retained history. Real provider delivery and physical scanning remain pending.

## Managed owner controls and database rehearsal

Codex GPT-6, effort unavailable. The owner authorized a separate free Supabase project. The Mumbai project received the owner and finder schema. A hosted transaction used synthetic records and switched database roles to verify creation, finder delivery, duplicate retry, archive and replacement. Rollback left zero accounts, tags and messages. The security advisor returned no findings at review time. Anonymous dashboard and table reads were denied by grants.

Node 26 passed npm run verify with eight tests, production build and typecheck. Two Chrome contexts with a synthetic HTTP provider exercised read, archive, restore, reprint, replacement, retirement and disable. Hosted email, full browser-to-provider integration and physical scanning remain unverified. The public demo stays independent of sign-in.

## Public scanner rehearsal

Codex GPT-6, reasoning effort unavailable. The hosted scanner returned 404 with managed accounts off. Added an isolated public mode that accepts only the exact same-origin demo URL. The real finder still requires an exact tag path. Node 26 npm run verify passed nine tests, build and typecheck. Headless Chrome via Playwright at 375 and 1280 CSS pixels downloaded the sample PNG, rejected a corrupt file, decoded the PNG and reached the simulated inbox receipt. Real camera, print and hosted email remain unverified.

## Public privacy and camera review

Codex GPT-6, effort unavailable. On revision 4a8de4c, headless Chrome with a simulated media device verified permission denial, busy and missing cameras, flipping, stopping, and releasing a late stream after cancellation. Signed-out /account redirected to /sign-in and /workspace returned 404. Physical camera testing remains open.

The public demo showed local SQLite retention text. Scanner and privacy now share a mode check. Node 26 npm run verify passed nine tests, the production build and typecheck. Run node scripts/check-finder-modes.mjs after building on a machine with loopback port 3068 free. The four checks passed for demo, incomplete setup, local and synthetic managed configuration. These checks do not send email or verify hosted retention.

## Social access design and loading feedback

Codex GPT-6, effort unavailable. Rehan requested social access, a dark premium login and site-wide skeletons. The Supabase SSR client builds Google and GitHub PKCE requests with a fixed callback. Synthetic SDK tests reject duplicate and disabled provider choices. Provider credentials remain outside the repository. No live OAuth exchange was verified at this stage.

Node 26 npm run verify passed ten tests, build and typecheck. Chrome rendered synthetic sign-in at 320, 390 and 1280 pixels without horizontal overflow. Broad loading boundaries changed 404 and redirect responses to 200. Moving protected placeholders to navigation restored 404 for the disabled workspace and invalid finder, and 307 for signed-out account access. Delaying homepage navigation by 900 ms showed a static skeleton under reduced motion and cleared on arrival.

## Pointer-responsive owner tag

Codex GPT-6, effort unavailable. Rehan requested a moving tag on both authentication views. The decorative tag pivots at its attachment, shifts the reflected light and responds to touch without moving form controls. npm run verify passed ten tests, build and typecheck. Chrome compared left and right pointer transforms and the reset position on sign-in and signup. Reduced motion stayed static. Supabase showed GitHub enabled. Google provider confirmation and a full hosted exchange remain open.
