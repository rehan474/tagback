# Managed sign-in groundwork

TagBack defaults to the local SQLite workspace. The managed account routes are disabled unless all three settings in .env.example are present. No cloud project is required to build the app or test the owner policies.

When a Supabase environment is available, configure its project URL and publishable key, and set TAGBACK_PUBLIC_ORIGIN to the app origin. Allowlist that origin’s exact /auth/callback URL under Supabase URL Configuration. Use the standard PKCE magic-link flow and open the sign-in link in the same browser. Before opening sign-up publicly, verify email delivery, Supabase Auth rate limits and CAPTCHA configuration.

- /sign-in requests an email link. The callback exchanges the PKCE code and only redirects to the configured origin and fixed app paths.
- /account checks the session with Supabase Auth and supports signing out from the current browser.
- /workspace stays local. Managed sign-in does not unlock the SQLite workspace or turn local QR links into public links.

The SQL in db/ownership-schema.sql is a development candidate. The PGlite test uses two authenticated owner roles and an anonymous role to verify the grants and ownership boundaries in embedded PostgreSQL. It does not exercise hosted Supabase Auth, API configuration or an actual email delivery.

Run npm test for the PostgreSQL policy checks. Before deployment, integrate the owner pages with the managed database, add a restricted, rate-limited finder write path, generate a provider migration, validate policies and permissions against the target Supabase project, verify real sign-in, and scan a printed tag using the final HTTPS origin.

[Supabase SSR documentation](https://supabase.com/docs/guides/auth/server-side/nextjs) · [Passwordless email](https://supabase.com/docs/guides/auth/auth-email-passwordless)

## Registration and returning owners

When configured, /sign-in requests a link for an existing account with shouldCreateUser disabled. /sign-in?mode=signup explicitly permits registration. Both show the same generic receipt for accepted form input. The server rejects ambiguous fields and fixes the callback to the configured app origin. See [Supabase passwordless email guidance](https://supabase.com/docs/guides/auth/auth-email-passwordless).

Run node --test tests/owner-link.test.mjs to inspect SDK requests using simulated responses. Real email delivery, verified callback sessions and access to managed tags still require separate integration tests.

The callback accepts one nonblank code without provider error parameters. It redirects to the account only when the SDK returns a session. Run node --test tests/auth-lifecycle.test.mjs to exercise the route and SDK with synthetic cookies and a simulated HTTP transport. This covers invalid and expired callbacks, a successful exchange, isolated browser cookies and local sign-out. The provider simulation cannot verify real delivery, link reuse enforcement or hosted token validation.

## Managed account overview

The signed-in /account route calls public.tagback_dashboard() after verifying the user. In a disposable development database, load db/ownership-schema.sql before db/owner-dashboard.sql. The function uses caller permissions and row-level security. It accepts no owner ID. It returns up to 20 recent tags and 25 messages, newest first, including history for disabled tags. Login never imports local browser records.

Run node --test tests/ownership.test.mjs to exercise both SQL files in memory. The dashboard defaults to read-only. Label rotation, message updates and recovery still require implementation or provider verification. A missing function or failed query shows a retry action. No hosted schema was changed.

## Managed tag capacity

For a disposable development database, apply db/tag-capacity.sql once after db/ownership-schema.sql. It assigns each existing tag a slot and enforces 20 slots per owner including disabled labels. A deployment exceeding that cap rolls back the transaction. Inspect oversized accounts before retrying and preserve all records. Concurrent inserts selecting the same slot can conflict. Retry only a confirmed tagback_owner_slot_unique conflict. To revert a successful migration in development, drop the tagback_assign_slot trigger on public.tagback_tags, then the public.tagback_assign_slot() function and owner_slot column in a transaction.

The managed tag preparation helper is exercised with a temporary key in tests. No persistent managed key or managed label issuance is configured. Review key custody and verify finder delivery before enabling hosted printing.

## Managed finder preview

For isolated development apply db/finder.sql after db/ownership-schema.sql. Keep tagback_private outside exposed API schemas. The public invoker functions delegate narrow operations to private functions with fixed search paths. The anonymous role gets no table grants. Applying the SQL enables the two RPCs independently of the UI flag. Treat digests as sensitive and exclude request bodies from logs.

Set TAGBACK_LOCAL_WORKSPACE=0 and TAGBACK_MANAGED_FINDER=1 with the managed settings to route finder requests through the publishable key. SQLite always takes precedence when enabled. A transaction locks the active tag before checking retries and capacity. Only an acknowledged write or matching retry displays success. The managed preview has no automatic retention schedule.

Before hosted use verify provider permissions, apply request throttling outside the database, review retention, test concurrent submissions and verify owner creation and revocation. To roll back the disposable setup, disable the route, drop public.tagback_find(text) and public.tagback_deliver(text,uuid,text), then remove the two private functions and empty tagback_private schema. Preserve the tables.

## Optional managed labels

After configuring authentication, the dashboard, capacity and finder SQL, enable managed finder mode and supply TAGBACK_LABEL_KEY_V1 on the server only. Use a dedicated random 32-byte key in lowercase hexadecimal and store it securely. Losing or replacing it prevents reprints. Never commit the value. This setting remains empty on the public demo.

Creation uses the authenticated owner ID. The label page requires an active owner-scoped record, successful decryption and a matching anonymous finder lookup. Disabling checks the owner, current digest and active status together. It preserves earlier messages and consumes the original tag slot. Remove the setting to turn off label controls without deleting records.
