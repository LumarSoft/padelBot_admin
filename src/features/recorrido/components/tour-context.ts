"use client";

import { createContext, useContext, useEffect, useState } from "react";

export interface TourContextValue {
  /** Changes with every step, so each one plays its own beats. */
  stepId: string;
  /** False when coming back to a step (or with reduced motion): everything is already there. */
  animate: boolean;
  paused: boolean;
}

export const TourContext = createContext<TourContextValue>({
  stepId: "",
  animate: false,
  paused: false,
});

/**
 * How many beats of this step have already happened. Each delay is the wait, in milliseconds,
 * before the next one. Pausing the tour stops the count; leaving the step forgets it.
 */
export function useBeats(delays: readonly number[]): number {
  const { stepId, animate, paused } = useContext(TourContext);
  const [state, setState] = useState({ stepId, shown: 0 });

  const played = state.stepId === stepId ? state.shown : 0;
  const shown = animate ? Math.min(played, delays.length) : delays.length;
  const wait = delays[shown];

  useEffect(() => {
    if (paused || wait === undefined) return;
    const timer = setTimeout(() => setState({ stepId, shown: shown + 1 }), wait);
    return () => clearTimeout(timer);
  }, [stepId, shown, wait, paused]);

  return shown;
}
