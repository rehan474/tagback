import { CreateTag } from "../workspace/create-tag";
import { createManagedTag } from "./labels/actions";
import { labelSettings } from "./labels/settings";
import { OwnerOverview } from "./owner-overview";
import { InboxRefresh } from "../workspace/inbox-refresh";
import { PageHeader } from "../page-header";
import { redirect } from "next/navigation";
import { managedAuthClient } from "../../lib/managed-auth";

export const dynamic = "force-dynamic";

async function signOut() {
  "use server";
  const client = await managedAuthClient(true);
  if (client) {
    const { error } = await client.auth.signOut({ scope: "local" });
    if (error) redirect("/account?status=sign-out-failed");
  }
  redirect("/sign-in");
}

export default async function Account({ searchParams }: { searchParams: Promise<{status?: string; view?: string}> }) {
  const client = await managedAuthClient();
  if (!client) redirect("/sign-in");
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) redirect("/sign-in");
  const { status, view } = await searchParams;
  const archived = view === "archive";

  const result = await client.rpc("tagback_dashboard", { p_archived: archived });
  const labels = Boolean(labelSettings());
  const dashboard = result.data;
  return (
    <main className="workspace-shell">
      <PageHeader page="Account" />
      <header className="owner-banner account-panel">
        <p className="eyebrow"><i aria-hidden="true" />Owner account</p>
        <h1>My tags</h1>
        <p>Signed in as <strong>{data.user.email}</strong></p>
        <small>{!labels && "Label creation off · "}Latest 20 tags and 25 messages</small>
        {status === "sign-out-failed" && <p role="alert">Sign-out could not complete. Please retry.</p>}
        <form action={signOut}><button className="button primary">Sign out</button></form>
      </header>
      {result.error || !Array.isArray(dashboard?.tags) || !Array.isArray(dashboard?.messages) ? (
        <section className="demo-card inbox-heading">
          <p role="alert">Couldn’t load your tags and messages. Try refreshing.</p>
          <InboxRefresh />
        </section>
      ) : <>
        {status === "disabled" && <p role="status">Label disabled. Previous messages are still available.</p>}
        {status === "check-label" && <p role="alert">Couldn’t confirm the change. Refresh to check the current label.</p>}
        {status === "check-tags" && <p role="alert">Creation could not be confirmed. Check your tags before trying again.</p>}
        {status === "label-unavailable" && <p role="alert">This label could not be verified. Check your tags and try again later.</p>}
        {labels && dashboard.tags.length < 20 && <CreateTag invalid={status === "invalid-tag"} action={createManagedTag} />}
        {labels && dashboard.tags.length >= 20 && <p>All 20 tag slots are in use.</p>}
        {status === "message-stale" && <p role="alert">Message changed or unavailable. Refresh to check its status.</p>}
        <OwnerOverview archived={archived} tags={dashboard.tags} messages={dashboard.messages} labels={labels} />
      </>}
    </main>
  );
}
