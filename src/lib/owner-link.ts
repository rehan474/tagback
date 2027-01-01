export function ownerLinkRequest(form: FormData, origin: string) {
  const [intent] = form.getAll("intent");
  const [value] = form.getAll("email");
  if (form.getAll("intent").length !== 1 || (intent !== "login" && intent !== "signup")) return null;
  if (form.getAll("email").length !== 1 || typeof value !== "string") return null;
  const email = value.trim();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return {
    email,
    options: {
      shouldCreateUser: intent === "signup",
      emailRedirectTo: new URL("/auth/callback", origin).href,
    },
  };
}
