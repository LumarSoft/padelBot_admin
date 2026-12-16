import type { SessionUser } from "@/types/api/auth";

/**
 * The guided presentation (`/recorrido`) belongs to one person: the owner of the sales demo
 * club. Anyone else gets a 404, the other users of that same club included.
 *
 * Pure on purpose (no Next, no fetch): `access.test.ts` runs it with plain Node.
 */

export const TOUR_OWNER_EMAIL = "demo@gestionatupadel.com";
export const TOUR_CLUB_SLUG = "distrito-padel";

type Identity = Pick<SessionUser, "email" | "role">;

/** Whether this user is the demo club's owner, by what the session says about them. */
export function isTourOwner(user: Identity | null | undefined): boolean {
  return user?.role === "owner" && user.email.trim().toLowerCase() === TOUR_OWNER_EMAIL;
}

/** The two questions the API answers about a token; each one throws when it is refused. */
export interface TourIdentityApi {
  /** `GET /auth/me`: who the token belongs to today, read from the database. */
  me(token: string): Promise<{ user: SessionUser }>;
  /** `GET /clubs/me/profile`: the club that user works in. */
  club(token: string): Promise<{ slug: string }>;
}

/**
 * The user, when they may see the tour; null for everyone else.
 *
 * It asks the API instead of trusting the cookie: the panel decodes the JWT without checking
 * its signature, so a forged cookie could claim any email. An API that is down or refuses the
 * token also means no access.
 */
export async function resolveTourUser(
  token: string | null,
  api: TourIdentityApi,
): Promise<SessionUser | null> {
  if (!token) return null;
  try {
    const { user } = await api.me(token);
    if (!isTourOwner(user)) return null;
    const club = await api.club(token);
    return club.slug === TOUR_CLUB_SLUG ? user : null;
  } catch {
    return null;
  }
}
