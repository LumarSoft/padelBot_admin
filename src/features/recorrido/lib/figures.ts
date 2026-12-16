import type { FixedSlotsReport, OccupancyReport, OverviewStats } from "@/types/api/stats";

/**
 * Act 6: the three numbers of the demo club, from the same reports the panel shows. Asked for
 * once, when the tour opens, and kept in the browser so a dropped connection doesn't blank them.
 */
export interface ClubFigures {
  /** ISO moment they were read from the API. */
  readAt: string;
  /** Confirmed bookings nobody of the club typed in, last 14 days (WhatsApp and turnos fijos). */
  automatic: { count: number; total: number };
  occupancy: { occupied: number; offered: number; weeks: number };
  /** Dates the fijos gave back in the period, and how many were sold again. */
  resold: { recovered: number; released: number; recoveredCents: number };
}

/** Same windows the Reportes screen opens with. */
export const OCCUPANCY_WEEKS = 4;
export const FIXED_SLOTS_DAYS = 56;

export function toFigures(
  overview: OverviewStats,
  occupancy: OccupancyReport,
  fixedSlots: FixedSlotsReport,
  readAt: Date,
): ClubFigures {
  return {
    readAt: readAt.toISOString(),
    automatic: {
      count: overview.reservasBot,
      total: overview.reservasBot + overview.reservasPanel,
    },
    occupancy: {
      occupied: occupancy.cells.reduce((sum, cell) => sum + cell.occupied, 0),
      offered: occupancy.cells.reduce((sum, cell) => sum + cell.offered, 0),
      weeks: occupancy.weeks,
    },
    resold: {
      recovered: fixedSlots.totals.recovered,
      released: fixedSlots.totals.released,
      recoveredCents: fixedSlots.totals.recoveredCents,
    },
  };
}

/** Whole percentage; 0 when there is nothing to compare with. */
export function percent(part: number, whole: number): number {
  return whole > 0 ? Math.round((part / whole) * 100) : 0;
}

/** What a previous visit left in the browser, if it still has the expected shape. */
export function parseSavedFigures(raw: string | null): ClubFigures | null {
  if (!raw) return null;
  try {
    const saved = JSON.parse(raw) as ClubFigures;
    const numbers = [
      saved.automatic.count,
      saved.automatic.total,
      saved.occupancy.occupied,
      saved.occupancy.offered,
      saved.resold.recovered,
      saved.resold.released,
      saved.resold.recoveredCents,
    ];
    const valid = numbers.every(Number.isFinite) && !Number.isNaN(Date.parse(saved.readAt));
    return valid ? saved : null;
  } catch {
    return null;
  }
}
