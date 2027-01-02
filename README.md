# TagBack

[Live TagBack demo](https://tagback-rehan474.vercel.app/#demo) · [Privacy](https://tagback-rehan474.vercel.app/privacy)

The public demo uses sample messages in your browser. Use the local release for real SQLite writes and printable tags.

Printable QR return tags for belongings. Finders can send a private message to the owner without seeing the owner's contact details.

Solo Build with Codex entry. **[Start the local judging walkthrough](JUDGING.md)** · [Codex Evidence Pack](EVIDENCE.md) · [Agent instructions](AGENTS.md)

- [Front-page concept and motion spec](docs/design.md)
- [Full build, security and release plan](docs/build-plan.md)
- [Codex evidence log](EVIDENCE.md)

- [Brand, logo and frontend blueprint](docs/frontend-blueprint.md)

## Run the homepage preview

Use Node.js 26, then run:

```sh
npm ci
npm run dev
```

Open the local URL printed by Next.js. The page includes a browser-only finder and inbox simulation with preset messages. The public homepage demo uses no personal data and performs no real delivery.

Run `npm run build` to check the production build and `npm run typecheck` to check TypeScript.

## Run the local QR workspace

Use Node.js 26 (the current tested version) for the loopback-only workspace.

```sh
TAGBACK_LOCAL_WORKSPACE=1 npm run dev -- --hostname 127.0.0.1 --port 3017
```

Visit http://127.0.0.1:3017/workspace. Start a workspace, generate a tag, open its finder page, submit a sample message, and reload the owner workspace. Real QR links target the configured loopback origin and are usable on this machine. The local SQLite database and tag encryption key are kept in an ignored .tagback-local folder. The workspace expires seven days after creation or the latest renewal. Renew in My tags before expiry to keep existing labels and messages.

Keep the local mode disabled on deployed instances. The hosted database has passed a rollback-only policy rehearsal. Email delivery and physical scanning require separate verification.

## Local verification

Run `npm run verify` for owner-policy tests, the production build and TypeScript checks. See the [managed sign-in notes](docs/managed-sign-in.md) for the opt-in integration. The public QR infrastructure is still pending.

See the [component map](docs/components.md) for workspace structure and authentication boundaries.

The optional [managed account overview](docs/managed-sign-in.md#managed-account-overview) reads recent tags and inbox messages using owner-scoped PostgreSQL policies. The default runnable demo continues to use SQLite.
