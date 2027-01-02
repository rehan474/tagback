import "server-only";
import { managedFinderEnabled } from "../../../lib/finder";
import { authSettings } from "../../../lib/managed-auth";

export function labelSettings() {
  if (!managedFinderEnabled()) return null;
  const settings = authSettings();
  const secret = process.env.TAGBACK_LABEL_KEY_V1;
  if (!settings || !secret || !/^[0-9a-f]{64}$/.test(secret)) return null;
  return { key: Buffer.from(secret, "hex"), origin: settings.origin };
}
