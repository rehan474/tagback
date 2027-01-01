import { test } from "node:test";
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";
import { ownerLinkRequest } from "../src/lib/owner-link.ts";

const origin = "http://127.0.0.1:3017";

test("only explicit signup permits account creation in the Supabase request", async () => {
  const calls = [];
  const client = createClient("https://provider.invalid", "synthetic-key", {
    auth: { persistSession: false, autoRefreshToken: false, flowType: "pkce" },
    global: { fetch: async (url, init) => {
      calls.push({ url: new URL(url), body: JSON.parse(init.body) });
      return Response.json({});
    } },
  });
  for (const intent of ["login", "signup"]) {
    const form = new FormData();
    form.set("intent", intent);
    form.set("email", " owner@example.invalid ");
    form.set("next", "https://other.invalid");
    const result = await client.auth.signInWithOtp(ownerLinkRequest(form, origin));
    assert.equal(result.error, null);
    const { body, url } = calls.at(-1);
    assert.equal(body.create_user, intent === "signup");
    assert.equal(body.email, "owner@example.invalid");
    assert.equal(url.searchParams.get("redirect_to"), origin + "/auth/callback");
    assert.ok(body.code_challenge);
  }
  assert.equal(calls.length, 2);
});

test("rejects missing, ambiguous and malformed owner link requests", () => {
  const form = new FormData();
  form.set("email", "user@example.invalid");
  assert.equal(ownerLinkRequest(form, origin), null);
  form.set("intent", "unknown");
  assert.equal(ownerLinkRequest(form, origin), null);
  form.set("intent", "login");
  form.append("intent", "signup");
  assert.equal(ownerLinkRequest(form, origin), null);
  form.set("intent", "signup");
  form.append("email", "second@example.invalid");
  assert.equal(ownerLinkRequest(form, origin), null);
  for (const value of ["", "missing", "two words@example.invalid", "a".repeat(255)+"@example.invalid", new Blob()]) {
    form.set("email", value);
    assert.equal(ownerLinkRequest(form, origin), null);
  }
});
