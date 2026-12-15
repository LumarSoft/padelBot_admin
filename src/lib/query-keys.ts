/**
 * Centralized React Query keys. Reference these constants everywhere instead of
 * inlining string arrays, so cache invalidation stays consistent.
 */
import type { AuditFilters } from "@/types/api/audit";
import type { SlotFilters } from "@/types/api/turnos";
import type { BookingFilters } from "@/types/api/bookings";
import type { CompetitionFilters } from "@/types/api/competitions";
import type { SignupRequestFilters } from "@/types/api/competition-signups";

export const queryKeys = {
  auth: {
    me: ["auth", "me"] as const,
  },
  courts: {
    all: ["courts"] as const,
    scheduledAdjustments: ["courts", "scheduled-adjustments"] as const,
  },
  priceRules: {
    byCourt: (courtId: string) => ["price-rules", courtId] as const,
  },
  slots: {
    all: ["slots"] as const,
    list: (filters: SlotFilters) => ["slots", "list", filters] as const,
  },
  bookings: {
    all: ["bookings"] as const,
    list: (filters: BookingFilters) => ["bookings", "list", filters] as const,
    account: (id: string) => ["bookings", "account", id] as const,
  },
  recurringBookings: {
    all: ["recurring-bookings"] as const,
  },
  competitions: {
    all: ["competitions"] as const,
    list: (filters: CompetitionFilters) => ["competitions", "list", filters] as const,
    detail: (id: string) => ["competitions", "detail", id] as const,
    signups: (filters: SignupRequestFilters) => ["competitions", "signups", filters] as const,
  },
  clubs: {
    profile: ["clubs", "profile"] as const,
    faq: ["clubs", "faq"] as const,
    transferConfig: ["clubs", "transfer-config"] as const,
    fixedConfirmation: ["clubs", "fixed-confirmation"] as const,
    mercadopago: ["clubs", "mercadopago"] as const,
    subscription: ["clubs", "subscription"] as const,
    plan: ["clubs", "plan"] as const,
    whatsappLines: ["clubs", "whatsapp-lines"] as const,
    embeddedSignupConfig: ["clubs", "whatsapp-lines", "embedded-signup-config"] as const,
  },
  stats: {
    overview: ["stats", "overview"] as const,
    occupancy: (weeks: number) => ["stats", "occupancy", weeks] as const,
    revenue: (from: string, to: string) => ["stats", "revenue", from, to] as const,
    fixedSlots: (from: string, to: string) => ["stats", "fixed-slots", from, to] as const,
  },
  audit: {
    all: ["audit"] as const,
    list: (filters: AuditFilters) => ["audit", "list", filters] as const,
    timeline: (entity: string, id: string) => ["audit", "timeline", entity, id] as const,
    summary: (from: string, to: string) => ["audit", "summary", from, to] as const,
  },
  payments: {
    health: ["payments", "health"] as const,
    moneyIn: ["payments", "money-in"] as const,
  },
  users: {
    all: ["users"] as const,
  },
  billing: {
    overview: ["billing", "overview"] as const,
  },
  players: {
    all: ["players"] as const,
    list: (search: string) => ["players", "list", search] as const,
    detail: (id: string) => ["players", "detail", id] as const,
  },
  conversations: {
    all: ["conversations"] as const,
    list: ["conversations", "list"] as const,
    messages: (id: string) => ["conversations", "messages", id] as const,
  },
  products: {
    all: ["products"] as const,
    list: ["products", "list"] as const,
  },
  stock: {
    all: ["stock"] as const,
    shoppingList: ["stock", "shopping-list"] as const,
    movements: (productId: string) => ["stock", "movements", productId] as const,
    counterSales: (dateKey: string) => ["stock", "counter-sales", dateKey] as const,
  },
  onboarding: {
    status: ["onboarding", "status"] as const,
  },
  help: {
    firstDay: ["help", "first-day"] as const,
    team: ["help", "first-day", "team"] as const,
    houseRules: ["help", "house-rules"] as const,
    newsSeen: ["help", "news", "seen"] as const,
  },
  improvements: {
    published: ["improvements", "published"] as const,
    suggestions: ["improvements", "suggestions"] as const,
  },
  ops: {
    leads: (status?: string) => ["ops", "leads", status ?? "all"] as const,
    leadsSummary: ["ops", "leads", "summary"] as const,
    signupFunnel: (days: number) => ["ops", "signup-funnel", days] as const,
    clubs: ["ops", "clubs"] as const,
    clubDetail: (clubId: string) => ["ops", "clubs", clubId, "detail"] as const,
    weeklySummary: ["ops", "weekly-summary"] as const,
    clubUsers: (clubId: string) => ["ops", "clubs", clubId, "users"] as const,
    business: ["ops", "metrics", "business"] as const,
    profitability: (month: string) => ["ops", "profitability", month] as const,
    bot: ["ops", "metrics", "bot"] as const,
    health: ["ops", "health"] as const,
    helpSearchMisses: ["ops", "help", "search-misses"] as const,
    improvements: ["ops", "improvements"] as const,
    improvementSuggestions: ["ops", "improvement-suggestions"] as const,
  },
} as const;
