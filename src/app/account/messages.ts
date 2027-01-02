"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { managedAuthClient } from "../../lib/managed-auth";

export async function changeMessage(id: string, field: "is_read" | "archived", value: boolean) {
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/.test(id) ||
      (field !== "is_read" && field !== "archived") || typeof value !== "boolean") redirect("/account");
  const client = await managedAuthClient(true);
  if (!client || !(await client.auth.getUser()).data.user) redirect("/sign-in");
  // The update policy checks ownership through the associated tag.
  const result = await client.from("tagback_messages").update({ [field]: value })
    .eq("id", id).eq(field, !value).select("id").maybeSingle();
  if (result.error || !result.data) redirect("/account?status=message-stale");
  revalidatePath("/account");
}
