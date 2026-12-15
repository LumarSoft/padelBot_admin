"use client";

import { useCallback, useEffect, useReducer, useState, useSyncExternalStore } from "react";
import {
  isDuel,
  restoreState,
  tourReducer,
  type TourAction,
  type TourState,
} from "@/features/recorrido/lib/acts";
import { LIVE_SCREENS, openLiveScreen } from "@/features/recorrido/components/acts/act-live";

const STORAGE_KEY = "gtp:recorrido";
const EXIT_WINDOW_MS = 2500;
const IDLE_MS = 2500;
/** An older run is yesterday's rehearsal, not a reload in the middle of the presentation. */
const STALE_MS = 60 * 60 * 1000;
const LIVE_ACT = 6;

interface Saved extends TourState {
  startedAt: number | null;
}

/** Position and clock survive a reload: an accidental one must not cost the presentation. */
function readSaved(): Saved {
  let saved: Partial<Saved> | null = null;
  try {
    saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null") as Partial<Saved> | null;
  } catch {
    // A private window without storage starts from the beginning.
  }
  const startedAt = typeof saved?.startedAt === "number" ? saved.startedAt : null;
  if (startedAt !== null && Date.now() - startedAt > STALE_MS) {
    return { ...restoreState(null), startedAt: null };
  }
  return { ...restoreState(saved), startedAt };
}

/** Leaving on purpose ends the run: the next visit starts from the first act. */
function leaveTour() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Same as above.
  }
  window.location.assign("/panel");
}

const REDUCED = "(prefers-reduced-motion: reduce)";

function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(REDUCED);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );
}

export interface Tour {
  state: TourState;
  send: (action: TourAction) => void;
  startedAt: number | null;
  animate: boolean;
  paused: boolean;
  blackout: boolean;
  help: boolean;
  toggleHelp: () => void;
  timerShown: boolean;
  /** First Esc pressed: the second one leaves. */
  leaving: boolean;
  /** The mouse hasn't moved for a while. */
  idle: boolean;
}

/** The whole remote control of the presentation: position, clock, keyboard and slide remote. */
export function useTour(): Tour {
  const [initial] = useState(readSaved);
  const [state, dispatch] = useReducer(tourReducer, initial);
  const [startedAt, setStartedAt] = useState(initial.startedAt);
  const [paused, setPaused] = useState(false);
  const [blackout, setBlackout] = useState(false);
  const [help, setHelp] = useState(false);
  const [timerShown, setTimerShown] = useState(true);
  const [leaving, setLeaving] = useState(false);
  const [idle, setIdle] = useState(false);
  const reduced = useReducedMotion();

  // The clock starts with the first move, not when the page opens.
  const send = useCallback((action: TourAction) => {
    setStartedAt((value) => value ?? Date.now());
    setPaused(false);
    dispatch(action);
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, startedAt }));
    } catch {
      // Nothing to do: it only costs the position after a reload.
    }
  }, [state, startedAt]);

  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => setLeaving(false), EXIT_WINDOW_MS);
    return () => clearTimeout(timer);
  }, [leaving]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    function wake() {
      setIdle(false);
      clearTimeout(timer);
      timer = setTimeout(() => setIdle(true), IDLE_MS);
    }
    wake();
    window.addEventListener("mousemove", wake);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("mousemove", wake);
    };
  }, []);

  // Offline the page could not come back: the browser asks before closing or reloading it.
  useEffect(() => {
    function onBeforeUnload(event: BeforeUnloadEvent) {
      if (!navigator.onLine) event.preventDefault();
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const onControl = event.target instanceof Element && event.target.closest("a, button");
      const digit = /^Digit([1-9])$/.exec(event.code)?.[1] ?? /^[1-9]$/.exec(event.key)?.[0];
      const functionKey = /^F([1-7])$/.exec(event.key)?.[1];

      const handled = (run: () => void) => {
        event.preventDefault();
        run();
      };

      // F1–F7, or Shift + 1–7 on keyboards where the F row does other things.
      if (functionKey) return handled(() => send({ type: "go", act: Number(functionKey) - 1 }));
      if (digit && event.shiftKey) {
        return handled(() => send({ type: "go", act: Number(digit) - 1 }));
      }
      if (digit && isDuel(state)) {
        if (digit === "1" || digit === "2") {
          handled(() => send({ type: "winner", player: digit === "1" ? 1 : 2 }));
        }
        return;
      }
      if (digit && state.act === LIVE_ACT && Number(digit) <= LIVE_SCREENS.length) {
        return handled(() => openLiveScreen(Number(digit) - 1));
      }

      switch (event.key) {
        case " ":
        case "Enter":
          // A focused link or button keeps its own Enter and Space.
          if (onControl) return;
          return handled(() => (blackout ? setBlackout(false) : send({ type: "next" })));
        case "ArrowRight":
        case "ArrowDown":
        case "PageDown":
          return handled(() => (blackout ? setBlackout(false) : send({ type: "next" })));
        case "ArrowLeft":
        case "ArrowUp":
        case "PageUp":
        case "Backspace":
          return handled(() => send({ type: "prev" }));
        case "Escape":
          return handled(() => {
            if (help) setHelp(false);
            else if (blackout) setBlackout(false);
            else if (!leaving) setLeaving(true);
            else if (navigator.onLine) leaveTour();
          });
      }
      switch (event.key.toLowerCase()) {
        case "b":
        case ".":
          return handled(() => setBlackout((value) => !value));
        case "p":
          return handled(() => setPaused((value) => !value));
        case "t":
          return handled(() => setTimerShown((value) => !value));
        case "r":
          return handled(() => setStartedAt(Date.now()));
        case "f":
          return handled(() => {
            if (document.fullscreenElement) void document.exitFullscreen();
            else void document.documentElement.requestFullscreen?.().catch(() => undefined);
          });
        case "?":
        case "h":
          return handled(() => setHelp((value) => !value));
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [state, blackout, help, leaving, send]);

  return {
    state,
    send,
    startedAt,
    animate: state.forward && !reduced,
    paused,
    blackout,
    help,
    toggleHelp: () => setHelp((value) => !value),
    timerShown,
    leaving,
    idle,
  };
}
