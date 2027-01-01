import assert from "node:assert/strict";
import { test } from "node:test";
import { registerHooks } from "node:module";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("local replacement keeps messages, retires old links and rejects stale actions", async () => {
  const original = process.cwd();
  const temporary = mkdtempSync(join(tmpdir(), "tagback-test-"));
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      if (specifier === "server-only" || specifier === "next/headers") {
        return { shortCircuit: true, url: "data:text/javascript,export const cookies=()=>globalThis.testJar" };
      }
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
  } finally {
    hooks.deregister();
    delete globalThis.testJar;
    if (previous === undefined) delete process.env.TAGBACK_LOCAL_WORKSPACE;
    else process.env.TAGBACK_LOCAL_WORKSPACE = previous;
    process.chdir(original);
    rmSync(temporary, { recursive: true, force: true });
  }
});
