import { NextResponse, type NextRequest } from "next/server";
import { authSettings, managedAuthClient } from "../../../lib/managed-auth";

export async function GET(request: NextRequest) {
  const settings = authSettings();
  if (!settings) return new Response("Managed sign-in is disabled.", { status: 404 });
  const code = request.nextUrl.searchParams.get("code");
  const client = await managedAuthClient(true);
  let destination = "/sign-in?status=expired";
  if (code && code.length <= 1024 && client) {
    const { error } = await client.auth.exchangeCodeForSession(code);
    if (!error) destination = "/account";
  }
  const response = NextResponse.redirect(new URL(destination, settings.origin));
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
