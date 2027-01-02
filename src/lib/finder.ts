import "server-only";
import { createHash } from "node:crypto";
import { authSettings } from "./managed-auth";
import { addMessage, getFinderTag, localEnabled } from "./local-workspace";

export type DeliveryResult = ReturnType<typeof addMessage> | "unconfirmed";

export function managedFinderEnabled() {
  return finderMode() === "managed";
}

export function finderMode() {
  if (localEnabled()) return "local";
  if (process.env.TAGBACK_MANAGED_FINDER === "1" && authSettings()) return "managed";
  return "sample";
}

// Finder calls never forward an owner's cookies, access token or raw QR URL.
async function rpc(name: "find" | "deliver", token: string, args = {}) {
  const settings = authSettings();
  if (!settings || !managedFinderEnabled()) return null;
  const p_digest = createHash("sha256").update(token).digest("hex");
  try {
    const response = await fetch(settings.url + "/rest/v1/rpc/tagback_" + name, {
      method: "POST", cache: "no-store", redirect: "error",
      headers: { apikey: settings.key, "Content-Type": "application/json" },
      body: JSON.stringify({ p_digest, ...args }),
      signal: AbortSignal.timeout(8000),
    });
    if (response.ok) return await response.json() as unknown;
  } catch {
    // Do not expose provider details or log finder data.
  }
  return undefined;
}

export async function lookupFinderTag(token: string) {
  if (localEnabled()) return getFinderTag(token);
  if (!/^[A-Za-z0-9_-]{32}$/.test(token)) return null;
  const category = await rpc("find", token);
  if (category === null) return null;
  if (category === "Suitcase" || category === "Backpack" || category === "Other") return { category };
  return undefined;
}

export async function deliverMessage(token: string, nonce: string, input: unknown): Promise<DeliveryResult> {
  if (localEnabled()) return addMessage(token, nonce, input);
  if (!/^[A-Za-z0-9_-]{32}$/.test(token)) return "unavailable";
  if (typeof input !== "string" || !input.trim() || input.length > 500) return "invalid";
  const result = await rpc("deliver", token, { p_nonce: nonce, p_body: input.trim() });
  switch (result) {
    case "sent": case "limited": case "full": case "invalid": case "conflict": case "unavailable":
      return result;
    default: return "unconfirmed";
  }
}
