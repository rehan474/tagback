import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

test("managed owner links, callback validation, session isolation and sign-out", async t => {
  const app = "http://127.0.0.1:3017";
  const env = {
    TAGBACK_SUPABASE_URL: "https://provider.invalid",
    TAGBACK_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_synthetic",
    TAGBACK_PUBLIC_ORIGIN: app,
  };
  // Each node:test file runs in its own process. Replace only framework boundaries.
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      if (specifier === "server-only" || specifier === "next/headers") {
        return { shortCircuit: true, url: "data:text/javascript,export const cookies=()=>globalThis.authJar" };
      }
      if (specifier === "next/server") return next("next/server.js", context);
      if (specifier === "../../../lib/managed-auth") return next(specifier + ".ts", context);
      return next(specifier, context);
    },
  });
  t.after(() => { hooks.deregister(); delete globalThis.authJar; });
  let cookies = new Map();
  globalThis.authJar = {
    getAll: () => Array.from(cookies, ([name, value]) => ({ name, value })),
    set(name, value, options) {
      assert.equal(options.httpOnly, true);
      assert.equal(options.sameSite, "lax");
      if (value) cookies.set(name, value);
      else cookies.delete(name);
    },
  };
  const user = { id: "synthetic-owner", email: "owner@example.invalid" };
  let exchanges = 0;
  let signedOut = false;
  t.mock.method(globalThis, "fetch", async (input, init) => {
    const url = new URL(input);
    assert.equal(url.origin, env.TAGBACK_SUPABASE_URL);
    if (url.pathname === "/auth/v1/otp") return Response.json({});
    if (url.pathname === "/auth/v1/token") {
      exchanges++;
      const body = JSON.parse(init.body);
      if (body.auth_code !== "valid" || !body.code_verifier) {
        return Response.json({ message: "Expired" }, { status: 400 });
      }
      return Response.json({ access_token: "synthetic-access", refresh_token: "synthetic-refresh",
        expires_in: 3600, token_type: "bearer", user });
    }
    if (url.pathname === "/auth/v1/user") return Response.json(user);
    if (url.pathname === "/auth/v1/logout") {
      assert.equal(url.searchParams.get("scope"), "local");
      signedOut = true;
      return new Response(null, { status: 204 });
    }
    throw new Error("Unexpected provider request");
  });
  const { GET } = await import("../src/app/auth/callback/route.ts");
  const { managedAuthClient } = await import("../src/lib/managed-auth.ts");
  const callback = query => GET({ nextUrl: new URL("/auth/callback?" + query, app) });
  delete process.env.TAGBACK_SUPABASE_URL;
  assert.equal((await callback("code=valid")).status, 404);
  Object.assign(process.env, env);
  async function requestLink() {
    const client = await managedAuthClient(true);
    const result = await client.auth.signInWithOtp({ email: user.email, options: { shouldCreateUser: false } });
    assert.equal(result.error, null);
  }
  await requestLink();
  for (const query of ["", "code=", "code=one&code=two", "code=a+b", "code=valid&error=denied",
    "code=valid&error_code=expired", "code=" + "a".repeat(1025)]) {
    const response = await callback(query);
    assert.equal(response.headers.get("location"), app + "/sign-in?status=expired");
  }
  assert.equal(exchanges, 0);
  assert.equal((await callback("code=expired")).headers.get("location"), app + "/sign-in?status=expired");
  assert.equal((await (await managedAuthClient()).auth.getUser()).data.user, null);
  await requestLink();
  const response = await callback("code=valid&next=https://other.invalid");
  assert.equal(response.headers.get("location"), app + "/account");
  assert.equal(response.headers.get("referrer-policy"), "no-referrer");
  assert.match(response.headers.get("cache-control"), /no-store/);
  const ownerCookies = cookies;
  cookies = new Map();
  assert.equal((await (await managedAuthClient()).auth.getUser()).data.user, null);
  cookies = ownerCookies;
  const owner = await managedAuthClient(true);
  assert.equal((await owner.auth.getUser()).data.user.id, user.id);
  assert.equal((await owner.auth.signOut({ scope: "local" })).error, null);
  assert.ok(signedOut);
  assert.equal((await (await managedAuthClient()).auth.getUser()).data.user, null);
  await t.test("social sign-in limits providers and binds PKCE to the configured callback", async t => {
    const { authorizationUrl } = await import("../src/lib/managed-auth.ts");
    const jar = new Map();
    globalThis.authJar = {
      getAll: () => [],
      set(name, value, options) { jar.set(name, { value, options }); },
    };
    t.after(() => { delete globalThis.authJar; });
    Object.assign(process.env, {
      TAGBACK_SUPABASE_URL: "https://provider.invalid",
      TAGBACK_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_synthetic",
      TAGBACK_PUBLIC_ORIGIN: "https://tagback.example",
      TAGBACK_OAUTH_PROVIDERS: "google, github, unknown",
    });
    const form = new FormData();
    form.set("redirectTo", "https://other.invalid");
    for (const provider of ["google", "github"]) {
      form.set("provider", provider);
      const url = new URL(await authorizationUrl(form));
      assert.equal(url.origin + url.pathname, "https://provider.invalid/auth/v1/authorize");
      assert.equal(url.searchParams.get("provider"), provider);
      assert.equal(url.searchParams.get("redirect_to"), "https://tagback.example/auth/callback");
      assert.equal(url.searchParams.get("code_challenge_method"), "s256");
      assert.ok(url.searchParams.get("code_challenge"));
      assert.ok([...jar.values()].some(c => c.value && c.options.httpOnly && c.options.secure));
    }
    form.append("provider", "google");
    assert.equal(await authorizationUrl(form), null);
    form.set("provider", "unknown");
    assert.equal(await authorizationUrl(form), null);
    form.set("provider", "github");
    process.env.TAGBACK_OAUTH_PROVIDERS = "google";
    assert.equal(await authorizationUrl(form), null);
  });
});
