export interface StatsSeriesPoint {
  /** "YYYY-MM-DD" (club timezone). */
  date: string;
  count: number;
}

export interface OverviewStats {
  /** Confirmed bookings whose slot is today. */
  turnosHoy: number;
  /** Confirmed bookings still in the future. */
  reservasActivas: number;
  /** Conversations with activity in the last 24h. */
  chatsActivos: number;
  /** Pending-payment bookings whose link hasn't expired. */
  pendientesPago: number;
  /** Deposits collected from confirmed bookings in the window (cents). */
  ingresosCents: number;
  /** Confirmed bookings the bot/player created (last 14 days). */
  reservasBot: number;
  /** Confirmed bookings staff created from the panel (last 14 days). */
  reservasPanel: number;
  /** Per-day count of non-cancelled bookings created over the last 14 days. */
  series: StatsSeriesPoint[];
}

export interface OccupancyCell {
  /** 0 = Sunday … 6 = Saturday (club-local). */
  weekday: number;
  bandStart: string;
  offered: number;
  occupied: number;
}

export interface OccupancyReport {
  weeks: number;
  fromDateKey: string;
  toDateKey: string;
  bandStarts: string[];
  cells: OccupancyCell[];
}

export interface RevenueDay {
  dateKey: string;
  depositCents: number;
  /**
   * Kiosk sold (turno consumos + counter sales). A breakdown, not a channel: once paid it is
   * already inside `cashCents`/`qrCents` — money collected = deposit + cash + QR.
   */
  productsCents: number;
  /** Front-desk cash collected (modo mostrador). */
  cashCents: number;
  /** Front-desk QR collected. */
  qrCents: number;
  bookings: number;
}

export interface RevenueReport {
  fromDateKey: string;
  toDateKey: string;
  totalDepositCents: number;
  totalProductsCents: number;
  totalCashCents: number;
  totalQrCents: number;
  totalBookings: number;
  days: RevenueDay[];
}

/** What happened in a week with the courts of the turnos fijos. */
export interface FixedSlotsWeek {
  /** Monday, "YYYY-MM-DD". */
  weekKey: string;
  kept: number;
  recovered: number;
  lost: number;
}

export interface FixedSlotsSeries {
  recurringBookingId: string;
  playerName: string;
  courtName: string;
  /** 0 = Sunday … 6 = Saturday (club-local). */
  weekday: number;
  bandStart: string;
  generated: number;
  kept: number;
  released: number;
  recovered: number;
  lostCents: number;
}

/** Turnos fijos: dates kept, given back and sold again (`GET /stats/fixed-slots`). */
export interface FixedSlotsReport {
  fromDateKey: string;
  toDateKey: string;
  totals: {
    generated: number;
    kept: number;
    confirmedAttendance: number;
    noShows: number;
    released: number;
    recovered: number;
    /** Taken by a player the waitlist had offered that same court. */
    recoveredByWaitlist: number;
    recoveredCents: number;
    lostCents: number;
  };
  waitlist: { joined: number; offers: number };
  weeks: FixedSlotsWeek[];
  series: FixedSlotsSeries[];
}
