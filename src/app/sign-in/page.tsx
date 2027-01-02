import { localEnabled } from "../../lib/local-workspace";
import { ownerLinkRequest } from "../../lib/owner-link";
import { LinkButton } from "./link-button";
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
  const request = ownerLinkRequest(form, settings.origin);
  const prefix = form.get("intent") === "signup" ? "/sign-in?mode=signup&" : "/sign-in?";
  if (!request) redirect(prefix + "status=invalid");
  // Keep account existence private for both intents.
  await client.auth.signInWithOtp(request);
  redirect(prefix + "status=requested");
}

export default async function SignIn({ searchParams }: { searchParams: Promise<{ status?: string; mode?: string }> }) {
  const { status, mode } = await searchParams;
  const signup = mode === "signup";
  const configured = authSettings() !== null;
  return <main className="workspace-shell finder">
    <PageHeader page={signup ? "Sign up" : "Sign in"} />
    <section className="finder-panel scan-panel account-panel">
    <h1>Owner <span>{signup ? "signup" : "sign-in"}</span></h1>
    {configured ? <>
      <p>{signup ? "Create an owner account with your email." : "Use the email linked to your account."} Open the link in this browser.</p>
      {status === "requested" && <p className="receipt" role="status">If the request was accepted, a sign-in link will arrive shortly.</p>}
      {status === "expired" && <p role="alert">That link could not be verified. Request a new one below.</p>}
      {status === "invalid" && <p role="alert">Enter a valid email address.</p>}
      <form className="workspace-form" action={requestLink}>
        <input type="hidden" name="intent" value={signup ? "signup" : "login"} />
        <label htmlFor="email">Email address</label>
        <input id="email" type="email" name="email" maxLength={254} autoComplete="email" required />
        <LinkButton signup={signup} />
      </form>
      {!signup && <details className="label-controls">
        <summary>Recover account access</summary>
        <p>Enter your registered email above and request a fresh link. Open it in this browser. No password is needed. If you lost access to the mailbox, recover it with your email provider first.</p>
      </details>}
      <Link className="button" href={signup ? "/sign-in" : "/sign-in?mode=signup"}>
        {signup ? "Already registered? Sign in" : "Create an account"}
      </Link>
    </> : <>
      <p>Owner sign-in is unavailable in this preview.</p>
      <Link className="button" href="/#demo">Try a sample return</Link>
      {localEnabled() && <Link className="button primary" href="/workspace">Open local workspace</Link>}
    </>}
    </section>
  </main>;
}
