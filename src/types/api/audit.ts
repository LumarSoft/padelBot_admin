export type AuditAction =
  | "CREATE"
  | "UPDATE"
  | "DELETE"
  | "STATUS_CHANGE"
  | "LOGIN"
  | "LOGOUT"
  | "LOGIN_FAILED"
  | "PASSWORD_CHANGED"
  | "PASSWORD_RESET_REQUESTED"
  | "PASSWORD_RESET_COMPLETED"
  | "PERMISSION_CHANGED";

export type AuditEntity = "Booking" | "RecurringBooking" | "WaitlistEntry" | "Session";

export interface AuditChange {
  field: string;
  from: unknown;
  to: unknown;
}

/** One entry of the append-only audit log (`GET /audit`). */
export interface AuditEntry {
  id: string;
  userId: number | null;
  /** Frozen at the time of the event: "Ana Pérez (dueño)", "Bot de WhatsApp". */
  actorLabel: string;
  actorType: "USER" | "BOT" | "SYSTEM";
  source: "PANEL" | "MOBILE" | "BOT" | "API" | "CRON";
  action: AuditAction;
  entity: string;
  entityId: string;
  summary: string;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  changes: AuditChange[] | null;
  ip: string | null;
  userAgent: string | null;
  createdAt: string;
}

export interface AuditPage {
  total: number;
  page: number;
  pageSize: number;
  pages: number;
  entries: AuditEntry[];
}

export interface AuditTimeline {
  entity: string;
  entityId: string;
  total: number;
  entries: AuditEntry[];
}

export interface AuditFilters {
  entity?: string;
  action?: string;
  actor?: string;
  search?: string;
  from?: string;
  to?: string;
  page?: number;
  pageSize?: number;
}

export interface AuditCount {
  key: string;
  label: string;
  count: number;
}

export interface AuditSummary {
  from: string;
  to: string;
  total: number;
  byAction: AuditCount[];
  byUser: AuditCount[];
  byDay: AuditCount[];
  sessions: { logins: number; logouts: number; failed: number };
}
