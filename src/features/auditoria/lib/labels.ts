import { formatPriceExact } from "@/lib/format";
import type { AuditChange, AuditEntry } from "@/types/api/audit";

/**
 * The audit log stores field names and codes as the database has them. This is where they turn
 * into what the owner reads: "depositCents: 1050000" is «Seña: $ 10.500,00».
 */

export const ENTITY_LABELS: Record<string, string> = {
  Booking: "Reserva",
  RecurringBooking: "Turno fijo",
  WaitlistEntry: "Lista de espera",
  Session: "Sesión",
};

export const ACTION_LABELS: Record<string, string> = {
  CREATE: "Alta",
  UPDATE: "Modificación",
  DELETE: "Baja",
  STATUS_CHANGE: "Cambio de estado",
  LOGIN: "Inicio de sesión",
  LOGOUT: "Cierre de sesión",
  LOGIN_FAILED: "Intento fallido",
  PASSWORD_CHANGED: "Cambio de clave",
  PASSWORD_RESET_REQUESTED: "Pidió recuperar la clave",
  PASSWORD_RESET_COMPLETED: "Recuperó la clave",
  PERMISSION_CHANGED: "Cambio de permisos",
};

const SOURCE_LABELS: Record<AuditEntry["source"], string> = {
  PANEL: "Panel web",
  MOBILE: "App del celular",
  BOT: "WhatsApp",
  API: "API",
  CRON: "Proceso automático",
};

/** Order = the order they are read in. Fields left out (ids) mean nothing to a person. */
const FIELD_LABELS: Record<string, string> = {
  status: "Estado",
  startsAt: "Día y hora",
  courtName: "Cancha",
  dayOfWeek: "Día de la semana",
  slotStart: "Desde",
  slotEnd: "Hasta",
  playerName: "Jugador",
  playerPhone: "Teléfono",
  playerDni: "DNI",
  priceCents: "Precio",
  depositCents: "Seña",
  transferAmountCents: "Monto a transferir",
  creditAppliedCents: "Crédito usado",
  mpPaymentId: "Operación de MercadoPago",
  payerCuit: "CUIT de quien pagó",
  depositOutcome: "Destino de la seña",
  paidCents: "Pagado de la cuenta",
  playerSlot: "Jugador que pagó",
  localPaymentCents: "Cobrado en el club",
  localPaymentMethod: "Medio de pago",
  method: "Medio de pago",
  settledAt: "Cuenta cerrada",
  consumos: "Consumos",
  attendanceConfirmed: "Asistencia",
  noShowAt: "Ausencia",
  dateKey: "Día buscado",
  notifiedAt: "Aviso enviado",
  notes: "Notas",
  untilDate: "Vigente hasta",
  isActive: "Activo",
  deletedAt: "Eliminada",
};

const CODES: Record<string, Record<string, string>> = {
  status: {
    PENDING_PAYMENT: "Esperando la seña",
    CONFIRMED: "Confirmada",
    CANCELLED: "Cancelada",
  },
  depositOutcome: { CREDITED: "Crédito del jugador", FORFEITED: "Perdida", REFUNDED: "Devuelta" },
  localPaymentMethod: { CASH: "Efectivo", QR: "QR", TRANSFER: "Transferencia" },
  method: { CASH: "Efectivo", QR: "QR", TRANSFER: "Transferencia" },
  attendanceConfirmed: { true: "Confirmada", false: "No viene" },
  isActive: { true: "Sí", false: "No" },
};

const DATE_TIME = /^\d{4}-\d{2}-\d{2}T/;
const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

export function sourceLabel(source: AuditEntry["source"]): string {
  return SOURCE_LABELS[source] ?? source;
}

export function formatAuditMoment(iso: string): string {
  return new Date(iso).toLocaleString("es-AR", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

/** One stored value as the owner reads it; "—" when there was none. */
export function formatAuditValue(field: string, value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  const code = CODES[field]?.[String(value)];
  if (code) return code;
  if (typeof value === "number" && field.endsWith("Cents")) return formatPriceExact(value);
  if (typeof value === "string" && DATE_TIME.test(value)) {
    return new Date(value).toLocaleString("es-AR", {
      weekday: "short",
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  }
  if (typeof value === "string" && DATE_KEY.test(value)) {
    return value.split("-").reverse().join("/");
  }
  if (typeof value === "boolean") return value ? "Sí" : "No";
  return String(value);
}

export interface ReadableChange {
  field: string;
  label: string;
  from: string;
  to: string;
}

const ORDER = Object.keys(FIELD_LABELS);
const byReadingOrder = (a: { field: string }, b: { field: string }) =>
  ORDER.indexOf(a.field) - ORDER.indexOf(b.field);

/** What changed, with the original value next to the new one. */
export function readableChanges(changes: AuditChange[] | null): ReadableChange[] {
  return (changes ?? [])
    .filter((change) => change.field in FIELD_LABELS)
    .map((change) => ({
      field: change.field,
      label: FIELD_LABELS[change.field],
      from: formatAuditValue(change.field, change.from),
      to: formatAuditValue(change.field, change.to),
    }))
    .sort(byReadingOrder);
}

/** The state an entry was born with (alta) or had before disappearing (baja), without blanks. */
export function readableState(state: Record<string, unknown> | null): { field: string; label: string; value: string }[] {
  return Object.entries(state ?? {})
    .filter(([field, value]) => field in FIELD_LABELS && value !== null && value !== "" && value !== 0)
    .map(([field, value]) => ({
      field,
      label: FIELD_LABELS[field],
      value: formatAuditValue(field, value),
    }))
    .sort(byReadingOrder);
}

/** "Chrome en Mac" — enough to recognize a computer, without the whole user agent. */
export function deviceOf(entry: Pick<AuditEntry, "userAgent" | "source">): string | null {
  const ua = entry.userAgent;
  if (!ua || (entry.source !== "PANEL" && entry.source !== "MOBILE")) return null;
  const system = /iPhone|iPad|iOS/.test(ua)
    ? "iPhone"
    : /Android/.test(ua)
      ? "Android"
      : /Mac OS X|Macintosh/.test(ua)
        ? "Mac"
        : /Windows/.test(ua)
          ? "Windows"
          : /Linux/.test(ua)
            ? "Linux"
            : null;
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /Chrome\//.test(ua)
      ? "Chrome"
      : /Firefox\//.test(ua)
        ? "Firefox"
        : /Safari\//.test(ua)
          ? "Safari"
          : null;
  if (browser && system) return `${browser} en ${system}`;
  return system ?? browser;
}
