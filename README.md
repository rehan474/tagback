# TagBack

Printable QR return tags for belongings. Finders can send a private message to the owner without seeing the owner's contact details.

This repository starts with the product and design plans for a solo Build with Codex entry.

- [Front-page concept and motion spec](docs/design.md)
- [Full build, security and release plan](docs/build-plan.md)
- [Codex evidence log](EVIDENCE.md)

- [Brand, logo and frontend blueprint](docs/frontend-blueprint.md)

## Run the homepage preview

Use Node.js 22 or newer, then run:

```sh
npm ci
npm run dev
```

Open the local URL printed by Next.js. The page includes a browser-only finder and inbox simulation with preset messages. Authentication, database storage, real QR tags, and external delivery are future milestones.

Run `npm run build` to check the production build and `npm run typecheck` to check TypeScript.
