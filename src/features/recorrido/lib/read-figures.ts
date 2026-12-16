import "server-only";

import { apiServerFetch } from "@/lib/api/server-client";
import { logger } from "@/lib/logger";
import {
  FIXED_SLOTS_DAYS,
  OCCUPANCY_WEEKS,
  toFigures,
  type ClubFigures,
} from "@/features/recorrido/lib/figures";
import type { FixedSlotsReport, OccupancyReport, OverviewStats } from "@/types/api/stats";

/** "YYYY-MM-DD" in the club's timezone: this runs on a server that lives in UTC. */
function clubDay(at: Date): string {
  return at.toLocaleDateString("en-CA", { timeZone: "America/Argentina/Buenos_Aires" });
}

/** Null when a report fails: the tour still opens, with the numbers of the last visit. */
export async function readFigures(token: string): Promise<ClubFigures | null> {
  const now = new Date();
  const to = clubDay(now);
  const from = clubDay(new Date(now.getTime() - (FIXED_SLOTS_DAYS - 1) * 24 * 60 * 60 * 1000));
  try {
    const [overview, occupancy, fixedSlots] = await Promise.all([
      apiServerFetch<OverviewStats>("/stats/overview", { token }),
      apiServerFetch<OccupancyReport>(`/stats/occupancy?weeks=${OCCUPANCY_WEEKS}`, { token }),
      apiServerFetch<FixedSlotsReport>(`/stats/fixed-slots?from=${from}&to=${to}`, {
        token,
      }),
    ]);
    return toFigures(overview, occupancy, fixedSlots, now);
  } catch (error) {
    logger.warn("recorrido", "Could not read the demo club's figures", { error: String(error) });
    return null;
  }
}
