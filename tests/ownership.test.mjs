import { randomBytes, createHash } from "node:crypto";
import { prepareManagedTag, unsealToken } from "../src/lib/tag-token.ts";
import { finderPath, labelOptions } from "../src/lib/tag-qr.ts";
import QRCode from "qrcode";
import { PNG } from "pngjs";
import decode from "jsqr";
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

    for (const name of ["finder", "owner-controls", "owner-dashboard"]) {
      await db.exec(await readFile(new URL("../db/" + name + ".sql", import.meta.url), "utf8"));
    }
    const dashboard = async (archived = false) => (await db.query("select public.tagback_dashboard($1) as result", [archived])).rows[0].result;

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
    assert.deepEqual(Object.keys(first.messages[0]).sort(), ["archived", "body", "created_at", "id", "is_read", "nickname"]);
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
    const capacity = await readFile(new URL("../db/tag-capacity.sql", import.meta.url), "utf8");
    await db.exec("reset role");
    // A migration on an oversized legacy workspace must preserve all rows.
    await assert.rejects(db.exec(capacity), { code: "23514" });
    await db.exec("rollback");
    assert.equal((await db.query("select count(*)::int as total from public.tagback_tags")).rows[0].total, 23);
    await db.query("delete from public.tagback_tags where owner_id = $1 and private_nickname in ('Bag 1','Bag 2')", [otherOwner]);
    await useOwner(otherOwner);
    const beforeMigration = await dashboard();
    await db.exec("reset role");
    await db.exec(capacity);
    await useOwner(otherOwner);
    assert.deepEqual(await dashboard(), beforeMigration);
    await assert.rejects(insertTag(otherOwner, "c", "Over limit"), { code: "23514" });
    await db.query("update public.tagback_tags set revoked_at = now() where id = $1", [otherTag]);
    await assert.rejects(insertTag(otherOwner, "c", "Still full"), { code: "23514" });
    await useOwner(owner);
    const key = randomBytes(32);
    const row = prepareManagedTag(owner, "  Second bag  ", "Backpack", key);
    await db.query(
      "insert into public.tagback_tags(owner_id, private_nickname, category, token_digest, token_ciphertext, key_version) values ($1,$2,$3,$4,$5,$6)",
      [row.owner_id, row.private_nickname, row.category, row.token_digest, row.token_ciphertext, row.key_version],
    );
    const saved = (await db.query("select token_ciphertext, token_digest from public.tagback_tags where private_nickname = 'Second bag'")).rows[0];
    const token = unsealToken(saved.token_ciphertext, key);
    assert.equal(createHash("sha256").update(token).digest("hex"), saved.token_digest);
    const origin = "http://127.0.0.1:3017";
    const png = PNG.sync.read(await QRCode.toBuffer(origin + "/t/" + token, labelOptions));
    const scanned = decode(new Uint8ClampedArray(png.data), png.width, png.height);
    assert.ok(scanned && finderPath(scanned.data, origin) === "/t/" + token);
    assert.ok(!scanned.data.includes(owner) && !scanned.data.includes(row.private_nickname));
    assert.throws(() => prepareManagedTag(owner, " ", "Other", key), /Invalid/);
    assert.throws(() => prepareManagedTag(owner, "Bag", "Unknown", key), /Invalid/);
    assert.equal((await dashboard()).tags.length, 2);
    await assert.rejects(insertTag(otherOwner, "e", "Wrong owner"), { code: "42501" });
    await useOwner(otherOwner);
    await db.query("delete from public.tagback_tags where id = $1", [recent.tags[0].id]);
    await insertTag(otherOwner, "c", "Slot reused");
    assert.equal((await dashboard()).tags.length, 20);
    assert.equal((await dashboard()).messages.length, 25);
    await useOwner("");
    assert.deepEqual(await dashboard(), { tags: [], messages: [] });
    await db.exec("reset role; set role anon");
    await assert.rejects(dashboard(), { code: "42501" });
    await assert.rejects(db.query("select * from public.tagback_tags"), { code: "42501" });
    await assert.rejects(db.query("select * from public.tagback_messages"), { code: "42501" });

    const find = async digest => (await db.query("select public.tagback_find($1) as category", [digest])).rows[0].category;
    const send = async (body, nonce = crypto.randomUUID(), digest = saved.token_digest) =>
      (await db.query("select public.tagback_deliver($1,$2,$3) as result", [digest, nonce, body])).rows[0].result;
    assert.equal(await find(saved.token_digest), "Backpack");
    assert.equal(await find("a".repeat(64)), null);
    assert.equal(await send("Late", crypto.randomUUID(), "a".repeat(64)), "unavailable");
    for (const value of [null, "  \n\t", "x".repeat(501)]) assert.equal(await send(value), "invalid");
    const retry = crypto.randomUUID();
    assert.equal(await send(" Desk 4 ", retry), "sent");
    assert.equal(await send("Desk 4", retry), "sent");
    assert.equal(await send("Desk 5", retry), "conflict");
    for (let i = 1; i < 8; i++) assert.equal(await send("Sample"), "sent");
    assert.equal(await send("Ninth"), "limited");
    assert.equal(await send("Desk 4", retry), "sent");
    await useOwner(owner);
    assert.equal((await dashboard()).messages.filter(m => m.body === "Desk 4").length, 1);
    await useOwner(otherOwner);
    assert.ok(!(await dashboard()).messages.some(m => m.body === "Desk 4"));
    await db.exec("reset role");
    await db.query(`insert into public.tagback_messages(tag_id,nonce,body,created_at)
      select t.id, gen_random_uuid(), 'Older', now() - interval '2 hours'
      from public.tagback_tags t cross join generate_series(1,92) where t.token_digest = $1`, [saved.token_digest]);
    await db.exec("set role anon");
    assert.equal(await send("Extra"), "full");
    assert.equal(await send("Desk 4", retry), "sent");
    await useOwner(owner);
    await db.query("update public.tagback_tags set revoked_at = now() where token_digest = $1", [saved.token_digest]);
    await db.exec("reset role; set role anon");
    assert.equal(await find(saved.token_digest), null);
    assert.equal(await send("Desk 4", retry), "unavailable");

    const replace = async (active, old = "a".repeat(64), fresh = "f".repeat(64)) =>
      (await db.query("select public.tagback_replace($1,$2,$3,$4,$5) as ok",
        [firstTag, old, active, fresh, cipherFixture])).rows[0].ok;
    await assert.rejects(replace(false), { code: "42501" });
    await useOwner(otherOwner);
    assert.equal(await replace(false), false);
    const update = () => db.query("update public.tagback_messages set is_read=true, archived=true where tag_id=$1", [firstTag]);
    assert.equal((await update()).affectedRows, 0);
    await useOwner(owner);
    assert.equal(await replace(true), false);
    assert.equal(await replace(false), true);
    assert.equal(await replace(false), false);
    assert.equal(await replace(true, "f".repeat(64), "e".repeat(64)), true);
    assert.equal((await update()).affectedRows, 1);
    assert.equal((await dashboard(true)).messages[0].body, "Owner message");
    assert.equal((await dashboard(true)).messages[0].is_read, true);
    await assert.rejects(db.query("update public.tagback_messages set body='Changed'"), { code: "42501" });
    await db.query("update public.tagback_messages set archived=false where tag_id=$1", [firstTag]);
    assert.equal((await dashboard(true)).messages.length, 0);
    await db.exec("reset role; set role anon");
    assert.equal(await find("f".repeat(64)), null);
    assert.equal(await find("e".repeat(64)), "Suitcase");
  } finally {
    await db.close();
  }
});
