import { NextResponse, type NextRequest } from "next/server";
import { authSettings, managedAuthClient } from "../../../lib/managed-auth";

export async function GET(request: NextRequest) {
  const settings = authSettings();
  if (!settings) return new Response("Managed sign-in is disabled.", { status: 404 });
  const params = request.nextUrl.searchParams;
  const codes = params.getAll("code");
  const code = codes[0];
  let destination = "/sign-in?status=expired";
  if (codes.length === 1 && !params.has("error") && !params.has("error_code")
      && code.length <= 1024 && /^\S+$/.test(code)) {
    const client = await managedAuthClient(true);
    const result = await client?.auth.exchangeCodeForSession(code);
    if (result?.data.session && !result.error) destination = "/account";
  }
  const response = NextResponse.redirect(new URL(destination, settings.origin));
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
