/**
 * GTP's commercial offer, exactly as the business plan defines it (the root of the project):
 * a monthly fee per venue, tiered ONLY by the number of courts, with the same functions in every
 * plan — Básico USD 99 (1 to 2 courts), Intermedio USD 189 (3 to 4), Full USD 279 (5 or more) —,
 * a 14-day free trial, no sign-up fee and no minimum term. The API holds the same catalog in
 * `api/src/plans/lib/plans.ts` (court limits, prices for the ops MRR): keep both in step with
 * the business plan.
 *
 * The landing shows each fee in dollars and its peso equivalent at the business plan's
 * reference exchange rate (ARS 1.600 per USD, close to the dólar oficial BNA of 14 Dec 2026),
 * the same rate the financial model uses.
 */

import type { PlanKey } from "@/lib/plans";

export type { PlanKey };

export interface Plan {
  key: PlanKey;
  name: string;
  /** Monthly fee per venue, in US dollars. */
  priceUsd: number;
  /** The same fee in pesos (cents, like every amount in the app) at `USD_ARS_RATE`. */
  priceArsCents: number;
  /** The venues the plan is for, by number of courts. */
  courtsLabel: string;
}

/** Days of the free trial (business plan: 14). */
export const TRIAL_DAYS = 14;

export const TRIAL_LABEL = `${TRIAL_DAYS} días gratis`;

/** The business plan's reference exchange rate: ARS per USD (normalized; close to the BNA rate of 14 Dec 2026). */
export const USD_ARS_RATE = 1_600;

/** When and where that rate comes from, for the note under the prices. */
export const USD_ARS_RATE_SOURCE =
  "referencia del plan, próxima al dólar oficial BNA del 14 de diciembre de 2026";

function plan(
  key: PlanKey,
  name: string,
  priceUsd: number,
  courtsLabel: string,
): Plan {
  return {
    key,
    name,
    priceUsd,
    priceArsCents: priceUsd * USD_ARS_RATE * 100,
    courtsLabel,
  };
}

export const PLANS: Plan[] = [
  plan("basico", "Básico", 99, "1 a 2 canchas"),
  plan("intermedio", "Intermedio", 189, "3 a 4 canchas"),
  plan("full", "Full", 279, "5 o más canchas"),
];

/** The commercial conditions every plan shares (business plan). */
export const CONDITIONS = [
  `${TRIAL_LABEL}`,
  "Sin cargo de alta",
  "Sin permanencia mínima",
  "0% de comisión por reserva",
];

export interface FeatureGroup {
  title: string;
  items: string[];
}

/** What every plan includes: the same functions in all three, so one list instead of a table. */
export const INCLUDED: FeatureGroup[] = [
  {
    title: "El bot de WhatsApp",
    items: [
      "Atiende 24/7 con el número del club",
      "Entiende audios y lee comprobantes",
      "Responde lo de tu club: servicios, reglas, cómo llegar",
      "Recordatorio antes de cada turno",
      "Confirmación de turnos fijos",
      "Lista de espera con reoferta automática",
    ],
  },
  {
    title: "Cobros",
    items: [
      "Seña por transferencia, conciliada sola con MercadoPago",
      "La seña se acredita en la cuenta del predio",
      "Seña, pago total o sin seña: vos elegís",
      "Cobro dividido entre jugadores",
    ],
  },
  {
    title: "Panel y app",
    items: [
      "Agenda única en vivo, reservas y turnos fijos",
      "Precios por día y franja horaria, y aumentos programados",
      "Jugadores con historial y ausencias",
      "Reportes de ocupación e ingresos",
      "Kiosco con control de stock",
      "App para el equipo (iPhone y Android)",
    ],
  },
  {
    title: "Acompañamiento",
    items: ["Puesta en marcha con nosotros", "Soporte por WhatsApp"],
  },
];

const count = new Intl.NumberFormat("es-AR");

/** 8000 → "8.000". */
export function formatCount(value: number): string {
  return count.format(value);
}
