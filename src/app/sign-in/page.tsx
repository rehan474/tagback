import "./auth.css";
import { BackLink } from "../back-link";
import { Brand } from "../brand";
import { CornerUpLeft, ShieldCheck, ArrowUpRight } from "lucide-react";
import { SocialButtons } from "./social-buttons";
import { localEnabled } from "../../lib/local-workspace";
import { ownerLinkRequest } from "../../lib/owner-link";
import { LinkButton } from "./link-button";
import Link from "next/link";
import { redirect } from "next/navigation";
import { authorizationUrl, socialProviders, authSettings, managedAuthClient } from "../../lib/managed-auth";

export const dynamic = "force-dynamic";

async function startSocial(form: FormData) {
  "use server";
  const url = await authorizationUrl(form);
  redirect(url ?? "/sign-in?status=unavailable");
}

async function requestLink(form: FormData) {
  "use server";
  const settings = authSettings();
  const client = await managedAuthClient(true);
  if (!settings || !client || socialProviders().length) redirect("/sign-in");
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
  const providers = socialProviders();
  const configured = authSettings() !== null;
  return <main className="auth-stage">
    <header><Brand /><BackLink /></header>
    <div className="auth-layout">
      <div className="auth-art" aria-hidden="true">
        <div className="auth-orbit" />
        <div className="auth-fob"><i /><CornerUpLeft strokeWidth={3.8} /></div>
      </div>
      <section className="auth-panel">
        <div className="eyebrow"><i />Owner access</div>
        <h1>{signup ? "Create your" : "Your tags."}<br /><span>{signup ? "account." : "Your inbox."}</span></h1>
    {configured && providers.length ? <>
      <p>Sign in to manage your tags. New here? Your first sign-in creates an account.</p>
      {(status === "expired" || status === "unavailable") && <p role="alert">Sign-in didn’t finish. Choose a provider to try again.</p>}
      <form className="workspace-form" action={startSocial}>
        <SocialButtons providers={providers} />
      </form>

    </> : configured ? <>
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
      <p>Owner sign-in is coming soon. Try a private return with a sample tag.</p>
      <Link className="auth-choice" href="/#demo">Try a sample return <ArrowUpRight size={20} aria-hidden="true" /></Link>
      {localEnabled() && <Link className="button primary" href="/workspace">Open local workspace</Link>}
    </>}
      <Link className="auth-trust" href="/privacy"><ShieldCheck size={18} aria-hidden="true" />How your details stay private</Link>
    </section>
    </div>
  </main>;
}
