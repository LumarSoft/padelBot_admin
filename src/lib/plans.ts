/**
 * The plan keys the API stores on `Club.plan` (and on a signup request): the business plan's
 * offer, tiered by courts. What each plan costs is sold in `features/landing/lib/plans.ts`; the
 * panel reads a club's own limits from the API (`GET /clubs/me/plan`), which enforces them.
 */
export const PLAN_KEYS = ["basico", "intermedio", "full"] as const;
export type PlanKey = (typeof PLAN_KEYS)[number];

export const PLAN_NAMES: Record<PlanKey, string> = {
  basico: "Básico",
  intermedio: "Intermedio",
  full: "Full",
};

export function isPlanKey(value: unknown): value is PlanKey {
  return (
    typeof value === "string" &&
    (PLAN_KEYS as readonly string[]).includes(value)
  );
}

/** "intermedio" → "Intermedio"; an unknown key is shown as it is stored. */
export function planName(key: string): string {
  return isPlanKey(key) ? PLAN_NAMES[key] : key;
}
