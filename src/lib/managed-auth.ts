import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export function authSettings() {
  const url = process.env.TAGBACK_SUPABASE_URL;
  const key = process.env.TAGBACK_SUPABASE_PUBLISHABLE_KEY;
  const appUrl = process.env.TAGBACK_PUBLIC_ORIGIN;
  if (!url || !key || !appUrl) return null;
  if (!key.startsWith("sb_publishable_")) throw new Error("Use a Supabase publishable key for TagBack sign-in.");
  const app = new URL(appUrl);
  const provider = new URL(url);
  const loopback = (value: URL) => ["localhost", "127.0.0.1", "[::1]"].includes(value.hostname);
  for (const value of [app, provider]) {
    if (value.username || value.password || value.pathname !== "/" || value.search || value.hash
      || (value.protocol !== "https:" && (value.protocol !== "http:" || !loopback(value)))) {
      throw new Error("TagBack auth URLs must be HTTPS origins or HTTP loopback origins.");
    }
  }
  return { url: provider.origin, key, origin: app.origin, secure: app.protocol === "https:" };
}

export async function managedAuthClient(writable = false) {
  const settings = authSettings();
  if (!settings) return null;
  const jar = await cookies();
  return createServerClient(settings.url, settings.key, {
    cookieOptions: { httpOnly: true, sameSite: "lax", secure: settings.secure, path: "/" },
    cookies: {
      getAll: () => jar.getAll(),
      setAll(changes) {
        if (writable) for (const { name, value, options } of changes) jar.set(name, value, options);
      },
    },
  });
}

export function socialProviders() {
  const enabled = process.env.TAGBACK_OAUTH_PROVIDERS?.split(",").map(name => name.trim());
  return (["google", "github"] as const).filter(name => enabled?.includes(name));
}

export async function authorizationUrl(form: FormData) {
  const settings = authSettings();
  const values = form.getAll("provider");
  const provider = socialProviders().find(name => name === values[0]);
  if (!settings || !provider || values.length !== 1) return null;
  const client = await managedAuthClient(true);
  if (!client) return null;
  const { data, error } = await client.auth.signInWithOAuth({
    provider,
    options: { redirectTo: settings.origin + "/auth/callback", skipBrowserRedirect: true },
  });
  if (error || !data.url) return null;
  const target = new URL(data.url);
  return target.origin === settings.url && target.pathname === "/auth/v1/authorize" ? target.href : null;
}
