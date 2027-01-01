"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { addTag, disableTag, replaceTag, setMessageState, getOwner, renewOwner, localEnabled, startOwner } from "../../lib/local-workspace";

async function requireOwner() {
  const owner = await getOwner();
  if (!owner) redirect("/workspace");
  return owner;
}

export async function start() {
  if (!localEnabled()) notFound();
  await startOwner();
  redirect("/workspace");
}

export async function renew() {
  if (!await renewOwner()) redirect("/workspace");
  return "Access renewed";
}

export async function create(form: FormData) {
  const owner = await requireOwner();
  const nickname = String(form.get("nickname") ?? "").trim();
  const category = String(form.get("category") ?? "");
  redirect(addTag(owner, nickname, category) ? "/workspace" : "/workspace?error=tag");
}

export async function changeLabel(action: "replace" | "disable", id: string, digest: string, active: number) {
  const owner = await requireOwner();
  if ((action !== "replace" && action !== "disable") || typeof id !== "string" ||
      typeof digest !== "string" || (active !== 0 && active !== 1)) redirect("/workspace?error=stale");
  const changed = action === "replace"
    ? replaceTag(owner, id, digest, active)
    : disableTag(owner, id, digest);
  if (!changed) redirect("/workspace?error=stale");
  // A fragment-only navigation can leave the retired QR visible.
  revalidatePath("/workspace");
}

export async function updateMessage(tagId: string, nonce: string, field: "read" | "archive", value: boolean) {
  const owner = await requireOwner();
  if (typeof tagId !== "string" || typeof nonce !== "string" ||
      (field !== "read" && field !== "archive") || typeof value !== "boolean") redirect("/workspace");
  setMessageState(owner, tagId, nonce, field, value);
  revalidatePath("/workspace");
}
