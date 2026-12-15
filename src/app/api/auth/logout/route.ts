import { NextResponse } from "next/server";
import { API_MOCK } from "@/lib/env";
import { browserHeaders } from "@/lib/api/proxy";
import { apiServerFetch } from "@/lib/api/server-client";
import { logger } from "@/lib/logger";
import { clearSessionCookie, getSessionToken } from "@/lib/session";

/** How long signing out waits for the API before leaving anyway. */
const AUDIT_TIMEOUT_MS = 3000;

/**
 * Signs out. The token is stateless, so ending the session is dropping the cookie; the API is
 * told first so the club's audit log shows when the person left. That call is best-effort: an
 * expired token or an API that doesn't answer must never keep anyone signed in.
 */
export async function POST(): Promise<NextResponse> {
  const token = await getSessionToken();
  if (token && !API_MOCK) {
    try {
      await apiServerFetch<void>("/auth/logout", {
        method: "POST",
        token,
        headers: await browserHeaders(),
        signal: AbortSignal.timeout(AUDIT_TIMEOUT_MS),
      });
    } catch (error) {
      logger.warn("auth.logout", "Could not record the end of the session", { error: String(error) });
    }
  }
  await clearSessionCookie();
  return new NextResponse(null, { status: 204 });
}
