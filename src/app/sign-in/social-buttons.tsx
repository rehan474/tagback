"use client";

import { useFormStatus } from "react-dom";
import { FaGithub } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { ArrowUpRight, LoaderCircle } from "lucide-react";

export function SocialButtons({ providers }: { providers: ("github" | "google")[] }) {
  const { pending, data } = useFormStatus();
  return providers.map(provider => {
    const waiting = pending && data?.get("provider") === provider;
    const name = provider === "google" ? "Google" : "GitHub";
    const Icon = provider === "google" ? FcGoogle : FaGithub;
    return <button key={provider} className="auth-choice" type="submit" name="provider"
      value={provider} disabled={pending} aria-busy={waiting}>
      <Icon size={22} aria-hidden="true" />
      <span aria-live="polite">{waiting ? "Opening " : "Continue with "}{name}</span>
      {waiting ? <LoaderCircle className="auth-spinner" size={19} aria-hidden="true" /> :
        <ArrowUpRight size={19} aria-hidden="true" />}
    </button>;
  });
}
