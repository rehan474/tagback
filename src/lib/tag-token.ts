import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

export function sealToken(token: string, key: Buffer) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  return Buffer.concat([iv, cipher.update(token, "utf8"), cipher.final(), cipher.getAuthTag()]).toString("base64url");
}

export function unsealToken(sealed: string, key: Buffer) {
  const value = Buffer.from(sealed, "base64url");
  const decipher = createDecipheriv("aes-256-gcm", key, value.subarray(0, 12));
  decipher.setAuthTag(value.subarray(-16));
  return Buffer.concat([decipher.update(value.subarray(12, -16)), decipher.final()]).toString("utf8");
}

// The caller supplies a verified owner and a server-held key. Never serialize the row to a client.
export function prepareManagedTag(ownerId: string, nickname: string, category: string, key: Buffer) {
  if (!ownerId || typeof nickname !== "string" || !nickname.trim() || nickname.trim().length > 60
      || !["Suitcase", "Backpack", "Other"].includes(category)) {
    throw new Error("Invalid tag details");
  }
  return {
    owner_id: ownerId,
    private_nickname: nickname.trim(),
    category,
    ...generateLabelToken(key),
  };
}

export function generateLabelToken(key: Buffer) {
  const token = randomBytes(24).toString("base64url");
  return {
    token_digest: createHash("sha256").update(token).digest("hex"),
    token_ciphertext: sealToken(token, key),
    key_version: 1,
  };
}
