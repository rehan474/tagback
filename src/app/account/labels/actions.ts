"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { managedAuthClient } from "../../../lib/managed-auth";
import { prepareManagedTag, generateLabelToken } from "../../../lib/tag-token";
import { labelSettings } from "./settings";

export async function createManagedTag(form: FormData) {
  const settings = labelSettings();
  const client = await managedAuthClient(true);
  if (!settings || !client) redirect("/account");
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) redirect("/sign-in");
  const nickname = form.get("nickname");
  const category = form.get("category");
  if (typeof nickname !== "string" || typeof category !== "string" ||
      form.getAll("nickname").length !== 1 || form.getAll("category").length !== 1 ||
      !nickname.trim() || nickname.trim().length > 60 || !["Suitcase", "Backpack", "Other"].includes(category)) {
    redirect("/account?status=invalid-tag");
  }
  const row = prepareManagedTag(data.user.id, nickname, category, settings.key);
  const result = await client.from("tagback_tags").insert(row).select("id").single();
  if (result.error || !result.data?.id) redirect("/account?status=check-tags");
  revalidatePath("/account");
  redirect("/account/labels/" + result.data.id);
}

export async function disableManagedLabel(id: string, digest: string) {
  if (!labelSettings() || typeof id !== "string" || !/^[0-9a-f-]{36}$/.test(id)
      || typeof digest !== "string" || !/^[0-9a-f]{64}$/.test(digest)) redirect("/account");
  const client = await managedAuthClient(true);
  if (!client) redirect("/sign-in");
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) redirect("/sign-in");
  const result = await client.from("tagback_tags").update({ revoked_at: new Date().toISOString() })
    .eq("id", id).eq("owner_id", data.user.id).eq("token_digest", digest)
    .is("revoked_at", null).select("id").maybeSingle();
  revalidatePath("/account", "layout");
  redirect(result.error || !result.data ? "/account?status=check-label" : "/account?status=disabled");
}

export async function replaceManagedLabel(id: string, digest: string, active: boolean) {
  const settings = labelSettings();
  if (!settings || typeof active !== "boolean" || typeof id !== "string" || !/^[0-9a-f-]{36}$/.test(id)
      || typeof digest !== "string" || !/^[0-9a-f]{64}$/.test(digest)) redirect("/account");
  const client = await managedAuthClient(true);
  if (!client || !(await client.auth.getUser()).data.user) redirect("/sign-in");
  const next = generateLabelToken(settings.key);
  const result = await client.rpc("tagback_replace", {
    p_id: id, p_old: digest, p_active: active, p_digest: next.token_digest, p_cipher: next.token_ciphertext,
  });
  if (result.error || result.data !== true) redirect("/account?status=check-label");
  revalidatePath("/account", "layout");
  redirect("/account/labels/" + id);
}
