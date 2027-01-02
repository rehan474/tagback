import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import QRCode from "qrcode";
import { createHash } from "node:crypto";
import { managedAuthClient } from "../../../../lib/managed-auth";
import { lookupFinderTag } from "../../../../lib/finder";
import { unsealToken } from "../../../../lib/tag-token";
import { labelOptions } from "../../../../lib/tag-qr";
import { PrintButton } from "../../../workspace/print-button";
import { PageHeader } from "../../../page-header";
import { disableManagedLabel } from "../actions";
import { labelSettings } from "../settings";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" } as const;

export default async function OwnerLabel({ params }: { params: Promise<{ id: string }> }) {
  const settings = labelSettings();
  if (!settings) notFound();
  const client = await managedAuthClient();
  if (!client) redirect("/sign-in");
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) redirect("/sign-in");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const result = await client.from("tagback_tags").select("category,token_digest,token_ciphertext,key_version")
    .eq("owner_id", data.user.id).eq("id", id).is("revoked_at", null).maybeSingle();
  if (result.error) redirect("/account?status=label-unavailable");
  const tag = result.data;
  if (!tag) notFound();
  if (tag.key_version !== 1) redirect("/account?status=label-unavailable");
  let token: string;
  try {
    token = unsealToken(tag.token_ciphertext, settings.key);
  } catch {
    redirect("/account?status=label-unavailable");
  }
  if (createHash("sha256").update(token).digest("hex") !== tag.token_digest ||
      (await lookupFinderTag(token))?.category !== tag.category) redirect("/account?status=label-unavailable");
  const url = settings.origin + "/t/" + token;
  return (
    <main className="workspace-shell finder">
      <PageHeader page="Account" />
      <article className="demo-card tag-card" id="owner-label">
        <h1>Return label</h1>
        <PrintButton cardId="owner-label" category={tag.category} finderUrl={url}
          qrSrc={await QRCode.toDataURL(url, labelOptions)} managed={settings.origin.startsWith("https://")} />
        <details className="label-controls">
          <summary>Disable this label</summary>
          <p>All printed copies will stop accepting messages. Earlier messages stay in your inbox. This cannot be undone.</p>
          <form action={disableManagedLabel.bind(null, id, tag.token_digest)}>
            <button className="button" type="submit">Confirm disable</button>
          </form>
        </details>
      </article>
      <Link className="button" href="/account">Back to my tags</Link>
    </main>
  );
}
