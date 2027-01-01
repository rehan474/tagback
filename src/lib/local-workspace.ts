import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes, randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { cookies } from "next/headers";

const directory = join(process.cwd(), ".tagback-local");
const sessionName = "tagback_local_owner";
const sessionLifetime = 60 * 60 * 24 * 7;
export const categories = ["Suitcase", "Backpack", "Other"] as const;
type Category = (typeof categories)[number];
const tokenPattern = /^[A-Za-z0-9_-]{32}$/;
let database: DatabaseSync | undefined;

export function localEnabled() {
  return process.env.TAGBACK_LOCAL_WORKSPACE === "1";
}

export function localOrigin() {
  const origin = new URL(process.env.TAGBACK_LOCAL_ORIGIN ?? "http://127.0.0.1:3017");
  if (!["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname) || !["http:", "https:"].includes(origin.protocol) || origin.username || origin.password) {
    throw new Error("The local workspace accepts only a loopback origin.");
  }
  return origin.origin;
}

function db() {
  if (!localEnabled()) throw new Error("The local workspace is disabled.");
  if (database) return database;
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  database = new DatabaseSync(join(directory, "workspace.sqlite"));
  // Check expiry after SQLite acquires any locks, including on a busy workspace.
  database.function("now_ms", () => Date.now());
  database.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 4000;
    CREATE TABLE IF NOT EXISTS sessions (digest TEXT PRIMARY KEY, expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS tags (
      id TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES sessions(digest) ON DELETE CASCADE,
      nickname TEXT NOT NULL, category TEXT NOT NULL, digest TEXT NOT NULL UNIQUE,
      sealed TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS messages (
      tag_id TEXT NOT NULL REFERENCES tags(id) ON DELETE CASCADE, nonce TEXT NOT NULL,
      body TEXT NOT NULL, created INTEGER NOT NULL, PRIMARY KEY(tag_id, nonce)
    );
    CREATE TABLE IF NOT EXISTS message_state (
      tag_id TEXT NOT NULL, nonce TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0, archived INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY(tag_id, nonce),
      FOREIGN KEY(tag_id, nonce) REFERENCES messages(tag_id, nonce) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS tags_owner ON tags(owner);
    CREATE INDEX IF NOT EXISTS messages_time ON messages(tag_id, created);
  `);
  return database;
}

function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function encryptionKey() {
  const keyPath = join(directory, "workspace.key");
  try {
    writeFileSync(keyPath, randomBytes(32), { flag: "wx", mode: 0o600 });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
  }
  return readFileSync(keyPath);
}

function seal(token: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  return Buffer.concat([iv, cipher.update(token, "utf8"), cipher.final(), cipher.getAuthTag()]).toString("base64url");
}

export function unseal(sealed: string) {
  const value = Buffer.from(sealed, "base64url");
  const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), value.subarray(0, 12));
  decipher.setAuthTag(value.subarray(-16));
  return Buffer.concat([decipher.update(value.subarray(12, -16)), decipher.final()]).toString("utf8");
}

export async function getSession() {
  if (!localEnabled()) return null;
  const token = (await cookies()).get(sessionName)?.value;
  if (!token || !tokenPattern.test(token)) return null;
  const owner = digest(token);
  const row = db().prepare("SELECT expires FROM sessions WHERE digest = ? AND expires > now_ms()").get(owner);
  return row ? { owner, expires: Number(row.expires) } : null;
}

export async function getOwner() {
  return (await getSession())?.owner ?? null;
}

async function saveCookie(token: string) {
  (await cookies()).set(sessionName, token, { httpOnly: true, sameSite: "strict", path: "/", maxAge: sessionLifetime, secure: localOrigin().startsWith("https:") });
}

export async function renewOwner() {
  if (!localEnabled()) return false;
  const token = (await cookies()).get(sessionName)?.value;
  if (!token || !tokenPattern.test(token)) return false;
  const result = db().prepare("UPDATE sessions SET expires = now_ms() + ? WHERE digest = ? AND expires > now_ms()")
    .run(sessionLifetime * 1000, digest(token));
  if (!result.changes) return false;
  await saveCookie(token);
  return true;
}

export async function startOwner() {
  const existing = await getOwner();
  if (existing) return;
  const token = randomBytes(24).toString("base64url");
  const database = db();
  database.prepare("DELETE FROM sessions WHERE expires <= ?").run(Date.now());
  database.prepare("INSERT INTO sessions VALUES (?, ?)").run(digest(token), Date.now() + sessionLifetime * 1000);
  await saveCookie(token);
}

const activeOwner = "SELECT digest FROM sessions WHERE digest = ? AND expires > now_ms()";

export function addTag(owner: string, nickname: string, category: string) {
  if (!nickname || nickname.length > 60 || !categories.some((allowed) => allowed === category)) return false;
  const token = randomBytes(24).toString("base64url");
  const result = db().prepare(`
    INSERT INTO tags (id, owner, nickname, category, digest, sealed)
    SELECT ?, session.digest, ?, ?, ?, ? FROM (${activeOwner}) AS session
    WHERE (SELECT count(*) FROM tags WHERE owner = session.digest) < 20
  `).run(randomUUID(), nickname, category, digest(token), seal(token), owner);
  return result.changes === 1;
}

export function getTags(owner: string) {
  return db().prepare(`SELECT id, nickname, category, sealed, active, digest FROM tags WHERE owner = (${activeOwner}) ORDER BY rowid DESC`).all(owner) as {
    id: string; nickname: string; category: Category; sealed: string; active: number; digest: string;
  }[];
}

export function disableTag(owner: string, id: string, currentDigest: string) {
  return db().prepare(`UPDATE tags SET active = 0 WHERE id = ? AND owner = (${activeOwner}) AND digest = ? AND active = 1`)
    .run(id, owner, currentDigest).changes === 1;
}

export function replaceTag(owner: string, id: string, currentDigest: string, expectedActive: number) {
  const token = randomBytes(24).toString("base64url");
  // A stale tab must never replace a newer label. Preserve the item and its inbox.
  return db().prepare(`
    UPDATE tags SET digest = ?, sealed = ?, active = 1
    WHERE id = ? AND owner = (${activeOwner}) AND digest = ? AND active = ?
  `).run(digest(token), seal(token), id, owner, currentDigest, expectedActive).changes === 1;
}

export function getInbox(owner: string) {
  return db().prepare(`
    SELECT tags.nickname, messages.tag_id AS tagId, messages.body, messages.created, messages.nonce,
           coalesce(state.is_read, 0) AS isRead, coalesce(state.archived, 0) AS archived
    FROM messages JOIN tags ON tags.id = messages.tag_id
    LEFT JOIN message_state state USING (tag_id, nonce)
    WHERE tags.owner = (${activeOwner}) ORDER BY messages.created DESC, messages.rowid DESC
  `).all(owner) as {
    tagId: string; nickname: string; body: string; created: number; nonce: string;
    isRead: number; archived: number;
  }[];
}

export function setMessageState(owner: string, tagId: string, nonce: string, field: "read" | "archive", value: boolean) {
  const column = field === "read" ? "is_read" : "archived";
  return db().prepare(`
    INSERT INTO message_state (tag_id, nonce, ${column})
    SELECT messages.tag_id, messages.nonce, ?
    FROM messages JOIN tags ON tags.id = messages.tag_id
    WHERE tags.owner = (${activeOwner}) AND tags.id = ? AND messages.nonce = ?
    ON CONFLICT(tag_id, nonce) DO UPDATE SET ${column} = excluded.${column}
  `).run(Number(value), owner, tagId, nonce).changes === 1;
}

export function getFinderTag(token: string) {
  if (!localEnabled() || !tokenPattern.test(token)) return null;
  const row = db().prepare(`
    SELECT category FROM tags JOIN sessions ON sessions.digest = tags.owner
    WHERE tags.digest = ? AND active = 1 AND expires > now_ms()
  `).get(digest(token));
  return row ? { category: row.category as Category } : null;
}

export function addMessage(token: string, nonce: string, input: unknown) {
  if (typeof input !== "string" || input.length > 500) return "invalid";
  const body = input.trim();
  if (!localEnabled() || !tokenPattern.test(token) || !/^[a-f0-9-]{36}$/.test(nonce) || !body) return "invalid";
  const database = db();
  database.exec("BEGIN IMMEDIATE");
  try {
    const now = Date.now();
    const tag = database.prepare(`
      SELECT tags.id FROM tags JOIN sessions ON sessions.digest = tags.owner
      WHERE tags.digest = ? AND active = 1 AND expires > now_ms()
    `).get(digest(token));
    if (!tag || typeof tag.id !== "string") return "unavailable";
    const previous = database.prepare("SELECT body FROM messages WHERE tag_id = ? AND nonce = ?").get(tag.id, nonce);
    if (previous) return previous.body === body ? "sent" : "conflict";
    const result = database.prepare(`
      INSERT INTO messages (tag_id, nonce, body, created)
      SELECT ?, ?, ?, ?
      WHERE (SELECT count(*) FROM messages WHERE tag_id = ? AND created > ?) < 8
        AND (SELECT count(*) FROM messages WHERE tag_id = ?) < 100
    `).run(tag.id, nonce, body, now, tag.id, now - 3_600_000, tag.id);
    if (result.changes === 1) return "sent";
    const count = database.prepare("SELECT count(*) AS total FROM messages WHERE tag_id = ?").get(tag.id);
    return Number(count?.total) >= 100 ? "full" : "limited";
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  } finally {
    if (database.isTransaction) database.exec("COMMIT");
  }
}
