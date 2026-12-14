import type { SubscriptionStatus } from "@/types/api/clubs";

/** The owner's "Facturación" page (`GET /billing`). */
export interface BillingOverview {
  plan: {
    key: string;
    name: string;
    known: boolean;
    /** Monthly fee per venue (business plan): USD and its peso equivalent; null if unknown. */
    priceUsd: number | null;
    priceArsCents: number | null;
  };
  subscription: {
    status: SubscriptionStatus;
    severity: "ok" | "trial" | "warning" | "blocked";
    /** End of the paid period, or of the trial. */
    renewsAt: string | null;
  };
  credits: {
    month: string;
    used: number;
    /** The plan's credits for the month; null without a cap (every plan of the offer). */
    included: number | null;
    percent: number | null;
    /** Used up: the bot is paused until a bigger plan or the next month. */
    paused: boolean;
  };
}
