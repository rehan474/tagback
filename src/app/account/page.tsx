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

  return <main className="workspace-shell finder">
    <PageHeader page="Account" />
    <section className="finder-panel scan-panel account-panel">
    <h1>Owner <span>account</span></h1>
    <p>Signed in as <strong>{data.user.email}</strong>. The hosted tag workspace is still being prepared.</p>
    {status === "sign-out-failed" && <p role="alert">Sign-out could not complete. Please retry.</p>}
    <form action={signOut}><button className="button primary">Sign out</button></form>
    </section>
  </main>;
}
