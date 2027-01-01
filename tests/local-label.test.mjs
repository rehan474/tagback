import assert from "node:assert/strict";
import { test } from "node:test";
import { registerHooks } from "node:module";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("local replacement keeps messages, retires old links and rejects stale actions", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: Date.now() });
  const original = process.cwd();
  const temporary = mkdtempSync(join(tmpdir(), "tagback-test-"));
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      if (specifier === "server-only" || specifier === "next/headers") {
        return { shortCircuit: true, url: "data:text/javascript,export const cookies=()=>globalThis.testJar" };
      }
      if (specifier === "./tag-token") return next("./tag-token.ts", context);
      return next(specifier, context);
    },
  });
  const jar = new Map();
  globalThis.testJar = {
    get: name => ({ value: jar.get(name) }),
    set: (name, value) => jar.set(name, value),
  };
  const previous = process.env.TAGBACK_LOCAL_WORKSPACE;
  try {
    process.chdir(temporary);
    process.env.TAGBACK_LOCAL_WORKSPACE = "1";
    const store = await import("../src/lib/local-workspace.ts");
    const previousVercel = process.env.VERCEL;
    process.env.VERCEL = "1";
    assert.equal(store.localEnabled(), false);
    if (previousVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = previousVercel;
    await store.startOwner();
    const owner = await store.getOwner();
    assert.ok(owner);
    assert.equal(store.addTag(owner, "Cabin bag", "Suitcase"), true);
    const [tag] = store.getTags(owner);
    const token = store.unseal(tag.sealed);
    const nonce = crypto.randomUUID();
    assert.deepEqual(store.getFinderTag(token), { category: "Suitcase" });
    assert.equal(store.addMessage(token, nonce, "At reception"), "sent");
    assert.equal(store.addMessage(token, nonce, "At reception"), "sent");
    assert.equal(store.addMessage(token, nonce, "Changed location"), "conflict");
    assert.equal(store.addMessage(token, nonce, "  At reception  "), "sent");
    assert.deepEqual(store.getInbox(owner).map(row => row.body), ["At reception"]);
    for (const body of [null, 42, {}, "   ", "a".repeat(501)]) {
      assert.equal(store.addMessage(token, crypto.randomUUID(), body), "invalid");
    }
    assert.equal(store.getInbox(owner)[0].isRead, 0);
    assert.equal(store.setMessageState("other", tag.id, nonce, "read", true), false);
    assert.equal(store.setMessageState(owner, tag.id, nonce, "read", true), true);
    assert.equal(store.setMessageState(owner, tag.id, nonce, "archive", true), true);
    assert.equal(store.getInbox(owner)[0].archived, 1);
    assert.equal(store.getInbox(owner)[0].isRead, 1);
    assert.equal(store.setMessageState(owner, tag.id, nonce, "archive", false), true);
    assert.equal(store.getInbox(owner)[0].archived, 0);
    assert.equal(store.replaceTag("other", tag.id, tag.digest, 1), false);
    assert.equal(store.replaceTag(owner, tag.id, tag.digest, 1), true);
    assert.equal(store.getFinderTag(token), null);
    assert.equal(store.addMessage(token, crypto.randomUUID(), "Too late"), "unavailable");
    assert.equal(store.replaceTag(owner, tag.id, tag.digest, 1), false);
    assert.equal(store.disableTag(owner, tag.id, tag.digest), false);
    const [newTag] = store.getTags(owner);
    const newToken = store.unseal(newTag.sealed);
    assert.notEqual(newToken, token);
    assert.deepEqual(store.getFinderTag(newToken), { category: "Suitcase" });
    assert.equal(store.disableTag(owner, tag.id, newTag.digest), true);
    assert.equal(store.getFinderTag(newToken), null);
    assert.equal(store.replaceTag(owner, tag.id, newTag.digest, 1), false);
    assert.equal(store.replaceTag(owner, tag.id, newTag.digest, 0), true);
    assert.equal(store.getFinderTag(newToken), null);
    assert.deepEqual(store.getInbox(owner).map(message => message.body), ["At reception"]);
    t.mock.timers.tick(1000);
    jar.clear();
    await store.startOwner();
    const second = await store.getOwner();
    assert.ok(second && second !== owner);
    assert.deepEqual(store.getInbox(second), []);
    assert.deepEqual(store.getTags(second), []);
    assert.equal(store.setMessageState(second, tag.id, nonce, "archive", true), false);
    assert.equal(store.addTag(second, "Daily bag", "Backpack"), true);
    const limitToken = store.unseal(store.getTags(second)[0].sealed);
    const first = crypto.randomUUID();
    assert.equal(store.addMessage(limitToken, first, "a".repeat(500)), "sent");
    for (let i = 2; i <= 8; i++) {
      assert.equal(store.addMessage(limitToken, crypto.randomUUID(), "Sample " + i), "sent");
    }
    assert.equal(store.addMessage(limitToken, crypto.randomUUID(), "Ninth"), "limited");
    assert.equal(store.addMessage(limitToken, first, "a".repeat(500)), "sent");
    assert.equal(store.addMessage(limitToken, first, "Changed"), "conflict");
    assert.equal(store.getInbox(second).length, 8);
    assert.equal(store.getInbox(owner).length, 1);

    const [current] = store.getTags(owner);
    const currentToken = store.unseal(current.sealed);
    assert.equal(store.disableTag(second, current.id, current.digest), false);
    assert.equal(store.replaceTag(second, current.id, current.digest, 1), false);
    t.mock.timers.tick(7 * 86400000 - 1001);
    assert.equal(store.getTags(owner).length, 1);
    assert.ok(store.getFinderTag(currentToken));
    t.mock.timers.tick(1);
    // A request may still hold an owner digest after the session expires.
    assert.deepEqual(store.getTags(owner), []);
    assert.deepEqual(store.getInbox(owner), []);
    assert.equal(store.addTag(owner, "Late", "Other"), false);
    assert.equal(store.disableTag(owner, current.id, current.digest), false);
    assert.equal(store.replaceTag(owner, current.id, current.digest, 1), false);
    assert.equal(store.setMessageState(owner, current.id, nonce, "read", false), false);
    assert.equal(store.getFinderTag(currentToken), null);
    assert.equal(store.addMessage(currentToken, nonce, "At reception"), "unavailable");
    assert.equal(await store.getOwner(), second);
    assert.equal(store.getInbox(second).length, 8);
    t.mock.timers.tick(1000);
    assert.equal(await store.getOwner(), null);
    assert.equal(await store.renewOwner(), false);
    await store.startOwner();
    const fresh = await store.getOwner();
    assert.ok(fresh && fresh !== owner && fresh !== second);
    assert.deepEqual(store.getTags(fresh), []);
    const deadline = (await store.getSession()).expires;
    assert.ok(store.addTag(fresh, "Travel bag", "Other"));
    const link = store.unseal(store.getTags(fresh)[0].sealed);
    assert.equal(store.addMessage(link, crypto.randomUUID(), "Found"), "sent");
    t.mock.timers.tick(86400000);
    assert.equal(await store.renewOwner(), true);
    assert.equal((await store.getSession()).expires, deadline + 86400000);
    t.mock.timers.tick(6 * 86400000);
    assert.equal(await store.getOwner(), fresh);
    assert.ok(store.getFinderTag(link));
    assert.equal(store.getInbox(fresh).length, 1);
    t.mock.timers.tick(86400000);
    assert.equal(await store.renewOwner(), false);
    assert.equal(store.getFinderTag(link), null);
    await store.startOwner();
    const capacityOwner = await store.getOwner();
    assert.ok(store.addTag(capacityOwner, "Sample", "Other"));
    const capacityLink = store.unseal(store.getTags(capacityOwner)[0].sealed);
    const retry = crypto.randomUUID();
    for (let i = 0; i < 100; i++) {
      if (i && i % 8 === 0) {
        t.mock.timers.tick(3599999);
        assert.equal(store.addMessage(capacityLink, crypto.randomUUID(), "Early"), "limited");
        t.mock.timers.tick(1);
      }
      assert.equal(store.addMessage(capacityLink, i ? crypto.randomUUID() : retry, "Found"), "sent");
    }
    t.mock.timers.tick(3600000);
    assert.equal(store.addMessage(capacityLink, crypto.randomUUID(), "Extra"), "full");
    assert.equal(store.addMessage(capacityLink, retry, "Found"), "sent");
    assert.equal(store.addMessage(capacityLink, retry, "Changed"), "conflict");
    assert.equal(store.getInbox(capacityOwner).length, 100);
    jar.clear();
    assert.equal(await store.renewOwner(), false);
  } finally {
    hooks.deregister();
    delete globalThis.testJar;
    if (previous === undefined) delete process.env.TAGBACK_LOCAL_WORKSPACE;
    else process.env.TAGBACK_LOCAL_WORKSPACE = previous;
    process.chdir(original);
    rmSync(temporary, { recursive: true, force: true });
  }
});
