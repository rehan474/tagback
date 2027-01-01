# TagBack brand and frontend blueprint

[Live TagBack demo](https://tagback-rehan474.vercel.app/#demo) · [Privacy](https://tagback-rehan474.vercel.app/privacy)

The public demo uses sample messages in your browser. Use the local release for real SQLite writes and printable tags.

## Logo direction

Use a simple rounded tag silhouette with its hole at the upper left. Cut a single return arrow into the lower half using negative space. Pair it with a Geist Bold “TagBack” wordmark, with both words sharing the same ink color. The tag shape communicates the object and the arrow communicates the return. Keep the black-and-white QR visibly distinct from the brand mark.

Create four variants during design production.

- Horizontal lockup for the site header and README cover. Use ink on porcelain and a lime mark on ink for dark placements.
- Square mark for the favicon and browser icon. Draw a simplified solid form that still reads at 16 and 32 px.
- One-color lockup for thermal printers and small stickers. Keep the logo outside the QR quiet zone. Provide a text-only option on the smallest label.
- Competition cover lockup. Add “Solo project for GeeksforGeeks Build with Codex” as editable text below the project name. Keep contest attribution separate from the wordmark and avoid implying endorsement or using organizer logos.

Approve the mark at favicon size, in grayscale, and on a physical label before producing final assets. Exports should include a transparent wordmark, monochrome print file and favicon set. The homepage concept uses a plain wordmark as a placeholder for that brand pass.

## Navigation and screen layouts

| Screen | Layout and content | Key states and actions |
|---|---|---|
| Landing | Wordmark and sign-in; editorial hero; three steps; live scan demo entry; privacy and project links | Create a tag, try demo, jump to How it works |
| Interactive demo | Desktop two-column finder and sample inbox. Phone shows one step at a time with an explicit next action | Sample scan link, send a preset synthetic message, reveal inbox receipt, reset |
| Sign-in | Narrow card with one email field and a clear return path | Submit, check email, invalid or expired link, resend with cooldown, return to intended owner page |
| Dashboard | Desktop side navigation and item grid. Mobile top bar and stacked cards | Create tag, open item, empty state, loading, filter active and disabled, retry |
| New item | Two inputs with a small public-view preview. Show exactly what finders will see | Private nickname, public category, create, field error, pending, then short route to print |
| Item detail | Private header, QR and print panel, tag state, item messages | Print, rename, disable, rotate, copy finder link; confirm when existing printed labels will stop working |
| Print view | White page, black QR with clear quiet zone, short “Found this?” instruction | Print or save as PDF through browser, verify default scale, prevent accidental inclusion of private nickname |
| Finder | Small wordmark, category heading, one primary message field, optional contact with a disclosure, one submit button | Empty, invalid, sending, sent, retry, too many messages, unavailable tag |
| Inbox | Desktop list and detail pane; mobile list then detail with back navigation | Unread state, open message, mark read, delete with clear feedback, empty and load error |
| Privacy and help | Plain language, single column | What the finder shares, where a message goes, retention, tag replacement, project link |

## Implementation structure

- Use route groups for marketing, authentication, owner and finder layouts. Reuse the visual tokens across all four. Keep owner navigation and all private data out of finder layouts.
- Build primitives first: button, link, text field, textarea, status label, inline alert, dialog, and page skeleton. Use native controls and visible labels. Use icons to reinforce text labels.
- Build product components next: HeroPhoto, HowItWorks, ScanDemo, ItemCard, PublicPreview, QrPrintPanel, FinderForm, MessageList and MessageDetail.
- Render layout and authorized data on the server. Add client state to forms, dialog, motion and sample inbox. Use a single validation contract across server and form state. Keep analytics and external image requests off the finder route.
- Write copy for empty states, errors and successful actions before adding motion. Keep critical copy visible and actions reachable without scroll-triggered effects. See the [visual and motion spec](design.md) for timings and breakpoints.

## Competition presentation

Use “TagBack · Build with Codex solo project” in the README header, demo footer and demo title card. Keep the finder page focused on returning the item.

Prepare a 60–90 second demo script for judges and a shareable sample QR. Suggested sequence: show a printed tag, scan it on a phone, send a sample message, reveal it in the owner inbox, and disable the tag to verify the old link closes. Separate the public isolated demo from the private production owner flow. Verify the actual owner flow with a fresh test account.

The submission package needs a public repo with commit history, AGENTS.md and tests, an evidence pack spanning all eight stages, and a live URL or runnable release. Add a README screenshot and short demo script so judges can verify the flow quickly. Link evidence to real commits, tests, decisions and sanitized outputs. Include the model and reasoning effort where recorded. The published rubric awards 30 for lifecycle coverage, 25 for Codex use, 20 for model discipline, 15 for engineering craft and 10 for the problem and originality.

## Frontend build order

1. Approve brand direction, product image brief, landing layout and public data copy.
2. Build layout shells, shared controls and the finder flow as one vertical slice with authenticated item creation and inbox delivery.
3. Add print, stable reprints, disable and rotation.
4. Build the isolated demo and polish the landing page, mobile states and motion.
5. Verify accessibility, performance and real printed scans. Capture screenshots and final demo evidence.

## Inputs still needed before launch

- One real lost-item scenario in the owner's words. Use it to validate category names and the demo story.
- A stable app URL for printed QR links, production auth configuration and a test email delivery path.
- A product image prepared for the hero, final wordmark/favicon exports and a printed label test on two devices.
- A privacy contact and documented deletion path, public repository and live demo links, verified deployment, and the submission evidence pack.

[Official contest details](https://www.geeksforgeeks.org/build-with-codex-access-code) · [Official submission form](https://docs.google.com/forms/d/e/1FAIpQLScmhNGybHj5MBDIqfYy_u_bZWBR7xec9_VbiInaSVbRYESVjg/viewform)
