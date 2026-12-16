import "server-only";

import { apiServerFetch } from "@/lib/api/server-client";
import { getSessionToken } from "@/lib/session";
import { resolveTourUser, type TourIdentityApi } from "@/features/recorrido/lib/access";
import type { SessionUser } from "@/types/api/auth";

const api: TourIdentityApi = {
  me: (token) => apiServerFetch("/auth/me", { token }),
  club: (token) => apiServerFetch("/clubs/me/profile", { token }),
};

/** The demo club's owner with their token, or null: the page answers 404. */
export async function getTourUser(): Promise<{ user: SessionUser; token: string } | null> {
  const token = await getSessionToken();
  const user = await resolveTourUser(token, api);
  return user && token ? { user, token } : null;
}
