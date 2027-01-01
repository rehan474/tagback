import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { test } from "node:test";
import { PGlite } from "@electric-sql/pglite";

const owner = "00000000-0000-4000-a000-000000000001";
const otherOwner = "00000000-0000-4000-a000-000000000002";
const cipherFixture = "synthetic-cipher-fixture";

test("production ownership policy candidate isolates two accounts and denies anonymous table access", async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon;
      create role authenticated;
      create schema auth;
      create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql stable
        as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      grant usage on schema auth to authenticated;
    `);
    await db.query("insert into auth.users values ($1), ($2)", [owner, otherOwner]);
    await db.exec(await readFile(new URL("../db/ownership-schema.sql", import.meta.url), "utf8"));

    await db.exec(await readFile(new URL("../db/owner-dashboard.sql", import.meta.url), "utf8"));
    const dashboard = async () => (await db.query("select public.tagback_dashboard() as result")).rows[0].result;

    async function useOwner(id) {
      await db.exec("reset role; set role authenticated");
      await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
    }

    const insertTag = (id, token, nickname) => db.query(
      "insert into public.tagback_tags (owner_id, private_nickname, category, token_digest, token_ciphertext, key_version) values ($1, $2, 'Suitcase', $3, $4, 1) returning id",
      [id, nickname, token.repeat(64), cipherFixture],
    );

    await useOwner(owner);
    const firstTag = (await insertTag(owner, "a", "Owner bag")).rows[0].id;
    await assert.rejects(insertTag(otherOwner, "b", "Forged owner"), { code: "42501" });

    await useOwner(otherOwner);
    const otherTag = (await insertTag(otherOwner, "b", "Other owner bag")).rows[0].id;
    assert.deepEqual((await db.query("select private_nickname from public.tagback_tags")).rows, [{ private_nickname: "Other owner bag" }]);
    assert.equal((await db.query("update public.tagback_tags set revoked_at = now() where id = $1", [firstTag])).affectedRows, 0);

    await db.exec("reset role");
    await db.query("insert into public.tagback_messages(tag_id, nonce, body) values ($1, gen_random_uuid(), 'Owner message'), ($2, gen_random_uuid(), 'Other message')", [firstTag, otherTag]);

    await useOwner(owner);
    assert.deepEqual((await db.query("select body from public.tagback_messages")).rows, [{ body: "Owner message" }]);
    assert.equal((await db.query("delete from public.tagback_messages where tag_id = $1", [otherTag])).affectedRows, 0);
    await assert.rejects(db.query("insert into public.tagback_messages(tag_id,nonce,body) values ($1,gen_random_uuid(),'Unauthorized write')", [firstTag]), { code: "42501" });
    assert.equal((await db.query("update public.tagback_tags set revoked_at = now() where id = $1", [firstTag])).affectedRows, 1);
    assert.equal((await db.query("update public.tagback_tags set revoked_at = null where id = $1", [firstTag])).affectedRows, 0);

    const first = await dashboard();
    assert.deepEqual(first.tags.map(t => [t.nickname, t.active]), [["Owner bag", false]]);
    assert.deepEqual(first.messages.map(m => m.body), ["Owner message"]);
    assert.deepEqual(Object.keys(first.tags[0]).sort(), ["active", "category", "created_at", "id", "nickname"]);
    assert.deepEqual(Object.keys(first.messages[0]).sort(), ["body", "created_at", "id", "nickname"]);
    await useOwner(otherOwner);
    const second = await dashboard();
    assert.deepEqual(second.tags.map(t => [t.nickname, t.active]), [["Other owner bag", true]]);
    assert.deepEqual(second.messages.map(m => m.body), ["Other message"]);
    await db.exec("reset role");
    await db.query(`
      insert into public.tagback_messages(tag_id, nonce, body, created_at)
      select $1, gen_random_uuid(), 'Sample ' || i, now() + i * interval '1 minute'
      from generate_series(1, 26) i
    `, [otherTag]);
    await db.query(`
      insert into public.tagback_tags(owner_id, private_nickname, category, token_digest, token_ciphertext, key_version, created_at)
      select $1, 'Bag ' || i, 'Other', lpad(i::text, 64, '0'), $2, 1, now() + i * interval '1 minute'
      from generate_series(1, 21) i
    `, [otherOwner, cipherFixture]);
    await useOwner(otherOwner);
    const recent = await dashboard();
    assert.equal(recent.tags.length, 20);
    assert.equal(recent.tags[0].nickname, "Bag 21");
    assert.equal(recent.messages.length, 25);
    assert.equal(recent.messages[0].body, "Sample 26");
    await useOwner("");
    assert.deepEqual(await dashboard(), { tags: [], messages: [] });
    await db.exec("reset role; set role anon");
    await assert.rejects(dashboard(), { code: "42501" });
    await assert.rejects(db.query("select * from public.tagback_tags"), { code: "42501" });
    await assert.rejects(db.query("select * from public.tagback_messages"), { code: "42501" });
  } finally {
    await db.close();
  }
});
