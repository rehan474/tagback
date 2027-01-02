import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { authSettings } from "./lib/managed-auth";

export async function proxy(request: NextRequest) {
  const settings = authSettings();
  if (!settings) return NextResponse.next();
  let response = NextResponse.next({ request });
  const auth = createServerClient(settings.url, settings.key, {
    cookieOptions: { httpOnly: true, sameSite: "lax", secure: settings.secure, path: "/" },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(changes, headers) {
        for (const { name, value } of changes) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of changes) response.cookies.set(name, value, options);
        if (headers) for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
      },
    },
  });
  await auth.auth.getClaims();
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: ["/account/:path*"] };
