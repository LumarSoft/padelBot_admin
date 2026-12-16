/**
 * The tour's script: seven acts, how many steps each one has and how long it should take.
 * Pure (no React): `acts.test.ts` runs it with plain Node.
 */

export interface Act {
  id: string;
  /** In the bottom bar. */
  label: string;
  /** Planned time, in seconds. */
  seconds: number;
  steps: number;
}

export const ACTS: readonly Act[] = [
  { id: "problema", label: "El problema", seconds: 60, steps: 3 },
  { id: "solucion", label: "La solución", seconds: 90, steps: 4 },
  { id: "iteracion-1", label: "Iteración 1", seconds: 210, steps: 6 },
  { id: "iteracion-2", label: "Iteración 2", seconds: 240, steps: 6 },
  { id: "por-dentro", label: "Por dentro", seconds: 120, steps: 3 },
  { id: "valor", label: "Valor para el club", seconds: 60, steps: 1 },
  { id: "en-vivo", label: "En vivo", seconds: 120, steps: 1 },
];

/** Iteración 1, last step: two players want the same court and somebody has to be first. */
export const DUEL = { act: 2, step: 5 } as const;

export const TOTAL_SECONDS = ACTS.reduce((sum, act) => sum + act.seconds, 0);

/** How far behind the plan the timer may run before it changes color. */
const LATE_AFTER_SECONDS = 30;

export type Player = 1 | 2;

export interface TourState {
  act: number;
  step: number;
  /** Who confirmed first in the duel; null while nobody has. */
  winner: Player | null;
  /** Going forward plays the step; going back (or coming back) shows it already finished. */
  forward: boolean;
}

export type TourAction =
  | { type: "next" }
  | { type: "prev" }
  | { type: "go"; act: number }
  | { type: "winner"; player: Player };

export const START: TourState = { act: 0, step: 0, winner: null, forward: true };

export const isDuel = (state: Pick<TourState, "act" | "step">): boolean =>
  state.act === DUEL.act && state.step === DUEL.step;

export function tourReducer(state: TourState, action: TourAction): TourState {
  switch (action.type) {
    case "next": {
      // With a slide remote there is no 1 or 2: the first press lets player 1 win.
      if (isDuel(state) && state.winner === null) return { ...state, winner: 1, forward: true };
      if (state.step < ACTS[state.act].steps - 1) {
        return { act: state.act, step: state.step + 1, winner: null, forward: true };
      }
      if (state.act === ACTS.length - 1) return state;
      return { act: state.act + 1, step: 0, winner: null, forward: true };
    }
    case "prev": {
      if (isDuel(state) && state.winner !== null) return { ...state, winner: null, forward: false };
      if (state.step > 0) {
        return { act: state.act, step: state.step - 1, winner: null, forward: false };
      }
      if (state.act === 0) return state;
      const act = state.act - 1;
      return { act, step: ACTS[act].steps - 1, winner: null, forward: false };
    }
    case "go": {
      if (!ACTS[action.act]) return state;
      return { act: action.act, step: 0, winner: null, forward: true };
    }
    case "winner":
      return isDuel(state) ? { ...state, winner: action.player, forward: true } : state;
  }
}

/** Second at which an act should be over, counting from the start. */
export function plannedEnd(act: number): number {
  return ACTS.slice(0, act + 1).reduce((sum, item) => sum + item.seconds, 0);
}

/** More than half a minute past the moment this act should have ended. */
export function isLate(elapsedSeconds: number, act: number): boolean {
  return elapsedSeconds > plannedEnd(act) + LATE_AFTER_SECONDS;
}

export function formatClock(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

/** A saved position, only if it still exists in the script. */
export function restoreState(saved: unknown): TourState {
  const candidate = saved as Partial<TourState> | null;
  const act = candidate?.act;
  const step = candidate?.step;
  if (typeof act !== "number" || typeof step !== "number") return START;
  if (!ACTS[act] || step < 0 || step >= ACTS[act].steps || !Number.isInteger(step)) return START;
  const winner = isDuel({ act, step }) && (candidate?.winner === 1 || candidate?.winner === 2)
    ? candidate.winner
    : null;
  return { act, step, winner, forward: false };
}
