/**
 * The made-up night the tour tells. The people are invented; the courts, prices, rules and the
 * bot's wording are the demo club's and the API's (`bot/messages.ts`, `waitlist.service.ts`,
 * `bookings.service.ts`), so what is simulated here is what the product does.
 */

export interface Court {
  id: string;
  name: string;
  kind: string;
  /** 21:30 band, in cents. */
  priceCents: number;
}

export const COURTS: readonly Court[] = [
  { id: "c1", name: "Cancha 1", kind: "Panorámica", priceCents: 4_200_000 },
  { id: "c2", name: "Cancha 2", kind: "Panorámica", priceCents: 4_200_000 },
  { id: "c3", name: "Cancha 3", kind: "Blindex", priceCents: 4_000_000 },
  { id: "c4", name: "Cancha 4", kind: "Descubierta", priceCents: 3_400_000 },
];

export const BANDS = ["18:30", "20:00", "21:30", "23:00"] as const;

export type CellState =
  | "taken"
  | "closed"
  | "free"
  /** Free, and the bot has just put it on the player's list. */
  | "offered"
  | "asked"
  | "lost"
  | "pending"
  | "confirmed";

export interface Cell {
  state: CellState;
  who?: string;
}

export type Board = Record<string, Cell>;

export const cellKey = (court: string, band: string): string => `${court}@${band}`;

/** Tomorrow's board: everything sold except the whole 21:30 band. Court 4 closes at 23:00. */
export const BASE_BOARD: Board = {
  [cellKey("c1", "18:30")]: { state: "taken", who: "Pablo" },
  [cellKey("c2", "18:30")]: { state: "taken", who: "Romi" },
  [cellKey("c3", "18:30")]: { state: "taken", who: "Dani" },
  [cellKey("c4", "18:30")]: { state: "taken", who: "Fede" },
  [cellKey("c1", "20:00")]: { state: "taken", who: "Caro" },
  [cellKey("c2", "20:00")]: { state: "taken", who: "Martín" },
  [cellKey("c3", "20:00")]: { state: "taken", who: "Gonza" },
  [cellKey("c4", "20:00")]: { state: "taken", who: "Ailén" },
  [cellKey("c1", "21:30")]: { state: "free" },
  [cellKey("c2", "21:30")]: { state: "free" },
  [cellKey("c3", "21:30")]: { state: "free" },
  [cellKey("c4", "21:30")]: { state: "free" },
  [cellKey("c1", "23:00")]: { state: "taken", who: "Tomás" },
  [cellKey("c2", "23:00")]: { state: "taken", who: "Luz" },
  [cellKey("c3", "23:00")]: { state: "taken", who: "Beto" },
  [cellKey("c4", "23:00")]: { state: "closed" },
};

export const DEPOSIT_PERCENT = 25;
export const DEPOSIT_CENTS = (4_200_000 * DEPOSIT_PERCENT) / 100;
export const ALIAS = "DISTRITO.PADEL.DEMO";

export interface ChatMessage {
  from: "player" | "bot";
  text: string;
}

const player = (text: string): ChatMessage => ({ from: "player", text });
const bot = (text: string): ChatMessage => ({ from: "bot", text });

/** Act 1: what piles up on the club's phone, and the court each message was about. */
export const UNANSWERED = [
  { who: "Marce", at: "21:34", text: "Hola! tenés cancha mañana 21:30?", court: "c1" },
  { who: "Nico", at: "21:52", text: "Buenas, hay lugar mañana a la noche?", court: "c2" },
  { who: "Juli", at: "22:15", text: "Cancha para 4 mañana? 🎾", court: "c3" },
  { who: "Sofi", at: "22:40", text: "Hola, alguien ahí?", court: "c4" },
] as const;

export const GAVE_UP = { who: "Marce", at: "23:05", text: "Dejá, ya reservé en otro club 🙏" };

/** Act 2, one list per step: the same question, answered by the bot. */
export const BOOKING_CHAT: readonly ChatMessage[][] = [
  [player("Hola! tenés cancha mañana 21:30?")],
  [
    bot(
      "🎾 Para el *23/12* a las *21:30–23:00* tengo libre:\n\n" +
        "• Cancha 1 · Panorámica — $42.000\n• Cancha 2 · Panorámica — $42.000\n" +
        "• Cancha 3 · Blindex — $40.000\n• Cancha 4 · Descubierta — $34.000\n\n¿Cuál preferís?",
    ),
  ],
  [
    player("la 1"),
    bot(
      "📋 *Resumen de tu reserva:*\n\n📅 Fecha: 23/12\n🎾 Cancha: Cancha 1 · Panorámica\n" +
        "⏰ Horario: 21:30–23:00\n💰 Precio: $42.000",
    ),
    player("dale"),
    bot(
      "⏳ *Reserva pre-confirmada — falta el pago*\n\n💰 Importe: *$10.500,00*\n" +
        `🏦 Alias: *${ALIAS}*\n\n⏰ Tenés *30 minutos*.`,
    ),
  ],
  [
    player("listo, ya transferí"),
    bot(
      "✅ *¡Reserva confirmada!*\n\n📅 23/12 · 21:30–23:00\n🎾 Cancha 1 · Panorámica\n\n" +
        "Tu reserva quedó asegurada. ¡Nos vemos en la cancha! 🎾",
    ),
  ],
];

/** The duel: both players are one "dale" away from the same court. */
export const DUEL_SUMMARY = bot(
  "📋 *Resumen de tu reserva:*\n\n📅 Fecha: 23/12\n🎾 Cancha: Cancha 1 · Panorámica\n" +
    "⏰ Horario: 21:30–23:00\n💰 Precio: $42.000",
);
export const DUEL_WON = [
  player("dale"),
  bot(
    "⏳ *Reserva pre-confirmada — falta el pago*\n\n💰 Importe: *$10.500,00*\n⏰ Tenés *30 minutos*.",
  ),
];
export const DUEL_LOST = [
  player("dale"),
  bot(
    "😕 Uy, no pude confirmar la reserva — puede que alguien haya tomado ese turno justo recién. " +
      "Probemos con otro.",
  ),
  player("¿otra a esa hora?"),
  bot(
    "🎾 Para el *23/12* a las *21:30–23:00* tengo libre:\n\n" +
      "• Cancha 3 · Blindex — $40.000\n• Cancha 4 · Descubierta — $34.000\n\n¿Cuál preferís?",
  ),
];

/** Act 4: a Thursday fijo, created on 05/01, with the eight dates the API books ahead. */
export const FIXED = {
  who: "Martín García",
  court: "Cancha 2 · Panorámica",
  band: "20:00–21:30",
  dates: ["07/01", "14/01", "21/01", "28/01", "04/02", "11/02", "18/02", "25/02"],
  /** The date he can't make. */
  released: 1,
};

export const WAITING = ["Sofi", "Lauta", "Vale"] as const;

export const offerText = (who: string): ChatMessage =>
  bot(
    `🔔 ¡${who}, se liberó un turno que esperabas!\n\n📅 jueves 14/01 · 20:00–21:30\n` +
      "🎾 Cancha 2 · Panorámica · $42.000\n\n" +
      "Respondé *sí* para reservarlo — el primero que confirma se lo queda. 🏃",
  );

export const FIRST_YES = [
  player("sí!!"),
  bot(
    "⏳ *Reserva pre-confirmada — falta el pago*\n\n💰 Importe: *$10.500,00*\n⏰ Tenés *30 minutos*.",
  ),
  bot("✅ *¡Reserva confirmada!*\n\n📅 14/01 · 20:00–21:30\n🎾 Cancha 2 · Panorámica"),
];
export const LATE_YES = [
  player("sí"),
  bot(
    "😕 Uy, no pude confirmar la reserva — puede que alguien haya tomado ese turno justo recién. " +
      "Probemos con otro.",
  ),
];

export interface TraceRow {
  actor: string;
  channel: string;
  what: string;
  from?: string;
  to?: string;
}

/** The entries those steps leave in the audit log, with the labels of the Auditoría screen. */
export const TRACE: readonly TraceRow[] = [
  {
    actor: "Lucía Ferraro (dueño)",
    channel: "Panel web",
    what: "Se creó el turno fijo de Martín García",
  },
  {
    actor: "Santiago Ríos (personal)",
    channel: "Panel web",
    what: "Se canceló la reserva de Martín García",
    from: "Confirmada",
    to: "Cancelada",
  },
  {
    actor: "Bot de WhatsApp",
    channel: "WhatsApp",
    what: "Se ofreció a Sofi, Lauta y Vale el turno liberado",
    from: "Sin aviso",
    to: "Aviso enviado",
  },
  {
    actor: "Bot de WhatsApp",
    channel: "WhatsApp",
    what: "Se creó la reserva de Sofi",
  },
  {
    actor: "Conciliación MercadoPago",
    channel: "Proceso automático",
    what: "Se confirmó la seña de Sofi por conciliación automática",
    from: "Esperando la seña",
    to: "Confirmada",
  },
];

/** Act 5: the automated run the document reports (tabla 63 and tabla 105). */
export const TEST_RUN = {
  date: "16/12/2026",
  total: 633,
  suites: 81,
  /** Tabla 105: suites that protect the booking and its seña. */
  core: 81,
  /** Turno fijo (9), lista de espera (10) and auditoría (21). */
  second: 40,
};
