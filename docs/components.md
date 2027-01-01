# TagBack component structure

Keep each feature beside its route. Move shared UI to the parent directory when a second route needs the same behavior. Keep database calls and secrets in server-only modules. Use client components for browser APIs, transient state and interaction.

| Workspace file in src/app/workspace | Responsibility |
|---|---|
| page.tsx | Check local mode and session, load authorized rows and compose the page |
| workspace-header.tsx | Navigation, first visit and owner summary |
| create-tag.tsx | Label creation form and category options |
| inbox.tsx | Folder navigation, message cards and read/archive controls |
| summarize-inbox.ts | Pure folder selection and unread counts, tested in tests/inbox.test.mjs |
| tag-list.tsx | Render owner labels, generate QR images on the server and bind management actions |
| actions.ts | Validate server action inputs, resolve the current owner and refresh changed views |
| filter-list.tsx, inbox-refresh.tsx, session-access.tsx, print-button.tsx | Browser interaction, filtering, renewal feedback and export |

## Authentication boundary

The local workspace uses a seven-day browser session. It has no email recovery. Never treat a local session as proof of a managed account. The optional [managed sign-in routes](managed-sign-in.md) are separate. Before cross-device use, connect the dashboard to authorized managed storage and verify first-time registration, returning login, expired links, logout and two-owner isolation. Keep the finder route anonymous and expose only the public item category.

## Example change

For a new inbox filter, define its selection rule and test it with mixed read and archived messages. Keep the controls in the filter component. If the change persists data, validate the action on the server and check ownership in the database operation. Verify both folders in a browser.
