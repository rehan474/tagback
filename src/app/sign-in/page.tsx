import { PageHeader } from "../page-header";
import Link from "next/link";
import { redirect } from "next/navigation";
import { authSettings, managedAuthClient } from "../../lib/managed-auth";

export const dynamic = "force-dynamic";

async function requestLink(form: FormData) {
  "use server";
  const settings = authSettings();
  const client = await managedAuthClient(true);
  if (!settings || !client) redirect("/sign-in");
  const email = String(form.get("email") ?? "").trim();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) redirect("/sign-in?status=invalid");

  // Always return generic copy regardless of account existence or provider response.
  await client.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: new URL("/auth/callback", settings.origin).href },
  });
  redirect("/sign-in?status=requested");
}

export default async function SignIn({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const configured = authSettings() !== null;
  return <main className="workspace-shell finder">
    <PageHeader page="Sign in" />
    <section className="finder-panel scan-panel account-panel">
    <h1>Owner <span>sign-in</span></h1>
    {configured ? <>
      <p>Request an email link and open it in this same browser.</p>
      {status === "requested" && <p className="receipt" role="status">If the request was accepted, a sign-in link will arrive shortly.</p>}
      {status === "expired" && <p role="alert">That link could not be verified. Request a new one below.</p>}
      {status === "invalid" && <p role="alert">Enter a valid email address.</p>}
      <form className="workspace-form" action={requestLink}>
        <label htmlFor="email">Email address</label>
        <input id="email" type="email" name="email" maxLength={254} autoComplete="email" required />
        <button className="button primary">Send sign-in link</button>
      </form>
    </> : <>
      <p>Managed sign-in is off in this local preview.</p>
      {process.env.TAGBACK_LOCAL_WORKSPACE === "1" && <Link className="button primary" href="/workspace">Open local workspace</Link>}
    </>}
    </section>
  </main>;
}
