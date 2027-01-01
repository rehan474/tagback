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

export default async function Account({ searchParams }: { searchParams: Promise<{status?: string}> }) {
  const client = await managedAuthClient();
  if (!client) redirect("/sign-in");
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) redirect("/sign-in");
  const { status } = await searchParams;

  const result = await client.rpc("tagback_dashboard");
  const dashboard = result.data;
  return (
    <main className="workspace-shell">
      <PageHeader page="Account" />
      <header className="owner-banner account-panel">
        <p className="eyebrow"><i aria-hidden="true" />Owner account</p>
        <h1>My tags</h1>
        <p>Signed in as <strong>{data.user.email}</strong></p>
        <small>Read-only preview · Latest 20 tags and 25 messages</small>
        {status === "sign-out-failed" && <p role="alert">Sign-out could not complete. Please retry.</p>}
        <form action={signOut}><button className="button primary">Sign out</button></form>
      </header>
      {result.error || !Array.isArray(dashboard?.tags) || !Array.isArray(dashboard?.messages) ? (
        <section className="demo-card inbox-heading">
          <p role="alert">Couldn’t load your tags and messages. Try refreshing.</p>
          <InboxRefresh />
        </section>
      ) : <OwnerOverview tags={dashboard.tags} messages={dashboard.messages} />}
    </main>
  );
}
