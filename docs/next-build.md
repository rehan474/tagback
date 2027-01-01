# TagBack next coding sequence

[Live TagBack demo](https://tagback-rehan474.vercel.app/#demo) · [Privacy](https://tagback-rehan474.vercel.app/privacy)

The public demo uses sample messages in your browser. Use the local release for real SQLite writes and printable tags.

This is a plan. Each row includes the checks required to close it.

| Order | Change | Acceptance check |
|---|---|---|
| 1 | Replace the finder query-string confirmation with server action state. Validate message type, whitespace and size at the storage boundary. Separate matching retries from conflicting submissions. | A URL alone cannot show success. Retry identical text once and see one row. Different text with the same nonce leaves the original intact and shows a conflict. Test eight messages per hour, the ninth rejection and owner isolation. |
| 2 | Finish QR export and scanner recovery. Provide a visible PNG preview and explicit download fallback. Reuse the approved logo and scanner controls. | Decode the full exported PNG, match its finder destination, reject unrelated links, check camera denial, stop and photo fallback. Track physical scan results separately. |
| 3 | Apply matching navigation, field, card and action styles across scanner, finder, owner inbox and privacy. Add useful pending, empty, error and success states. | Check 375, 639 and 1280 px, keyboard, reduced motion, long text and print layout. Confirm the owner can identify new messages without exposing private labels to finders. |
| 4 | Review owner data access and session expiry. Test two isolated owner sessions, old links after replacement, archive and restore, and cleanup on a temporary database. | No cross-owner reads or writes. Expired sessions cannot use the workspace. Rotation preserves history. Document actual cleanup timing. |
| 5 | Rehearse the full return flow from a clean checkout. Review stacked PRs in dependency order, starting with the base branch. Refresh evidence, release archive and walkthrough after integration. | Clean install, tests, build, typecheck, hosted CI and browser walkthrough recorded against the same revision. Report device and deployment gaps separately. |

Vercel serves the public simulation. Managed data changes still require separate approval.
