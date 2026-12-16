"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { LANDING_FONT_VARIABLES } from "@/features/landing/lib/fonts";
import { ActBooking } from "@/features/recorrido/components/acts/act-booking";
import { ActInside } from "@/features/recorrido/components/acts/act-inside";
import { ActLive } from "@/features/recorrido/components/acts/act-live";
import { ActProblem } from "@/features/recorrido/components/acts/act-problem";
import { ActRecovery } from "@/features/recorrido/components/acts/act-recovery";
import { ActSolution } from "@/features/recorrido/components/acts/act-solution";
import { ActValue } from "@/features/recorrido/components/acts/act-value";
import { BottomBar, HelpSheet, TopBar } from "@/features/recorrido/components/tour-chrome";
import { TourContext } from "@/features/recorrido/components/tour-context";
import { useTour } from "@/features/recorrido/hooks/use-tour";
import type { TourState } from "@/features/recorrido/lib/acts";
import { parseSavedFigures, type ClubFigures } from "@/features/recorrido/lib/figures";
import "@/features/recorrido/recorrido.css";

const FIGURES_KEY = "gtp:recorrido:cifras";

/**
 * The stage is 80 × 45 rem (16:9) and the root font size follows the window, so it is the same
 * picture at 1280×720 and at 1920×1080. An inline style and not the stylesheet: it must go
 * away with the page, and a stylesheet stays after a client navigation.
 */
const ROOT_SCALE = "html{font-size:min(calc(100vw / 80),calc(100vh / 45))}";

const noopSubscribe = () => () => {};

/** False on the server: position, clock and saved figures only exist in the browser. */
function useHydrated(): boolean {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

function readSavedFigures(): ClubFigures | null {
  try {
    return parseSavedFigures(localStorage.getItem(FIGURES_KEY));
  } catch {
    return null;
  }
}

function CurrentAct({ state, figures }: { state: TourState; figures: ClubFigures | null }) {
  switch (state.act) {
    case 0:
      return <ActProblem step={state.step} />;
    case 1:
      return <ActSolution step={state.step} />;
    case 2:
      return <ActBooking step={state.step} winner={state.winner} />;
    case 3:
      return <ActRecovery step={state.step} />;
    case 4:
      return <ActInside step={state.step} />;
    case 5:
      return <ActValue figures={figures} />;
    default:
      return <ActLive />;
  }
}

function Stage({ figures: fresh }: { figures: ClubFigures | null }) {
  const tour = useTour();
  const { state, animate, paused } = tour;
  const [figures] = useState(() => fresh ?? readSavedFigures());

  useEffect(() => {
    if (!fresh) return;
    try {
      localStorage.setItem(FIGURES_KEY, JSON.stringify(fresh));
    } catch {
      // Without storage the figures still come from the API on every visit.
    }
  }, [fresh]);

  const stepId = `${state.act}.${state.step}.${state.winner ?? 0}`;
  const context = useMemo(() => ({ stepId, animate, paused }), [stepId, animate, paused]);

  return (
    <div
      data-paused={paused}
      className={cn(
        "recorrido bg-night-dots relative mx-auto flex h-[45rem] w-[80rem] flex-col px-12 py-1.5 select-none",
        tour.idle && "cursor-none",
      )}
    >
      <TopBar act={state.act} />
      <main aria-live="polite" className="min-h-0 flex-1">
        <TourContext value={context}>
          <CurrentAct key={state.act} state={state} figures={figures} />
        </TourContext>
      </main>
      <BottomBar
        state={state}
        send={tour.send}
        startedAt={tour.startedAt}
        timerShown={tour.timerShown}
      />

      {tour.help && <HelpSheet onClose={tour.toggleHelp} />}
      {(tour.leaving || paused || (state.act === 0 && state.step === 0)) && !tour.help && (
        <p
          role="status"
          className="bg-chalk text-ink absolute bottom-16 left-1/2 -translate-x-1/2 rounded-full px-5 py-2 text-[1.05rem] font-medium"
        >
          {tour.leaving
            ? "Esc otra vez para volver al panel"
            : paused
              ? "En pausa · P para seguir"
              : "→ para empezar · F pantalla completa · H teclas"}
        </p>
      )}
      {tour.blackout && <div className="fixed inset-0 z-30 bg-black" />}
    </div>
  );
}

/** The guided presentation, full screen and outside the panel's frame. */
export function Tour({ figures }: { figures: ClubFigures | null }) {
  const hydrated = useHydrated();
  return (
    <div
      className={cn(
        LANDING_FONT_VARIABLES,
        "bg-ink text-chalk fixed inset-0 flex items-center justify-center overflow-hidden",
      )}
    >
      <style>{ROOT_SCALE}</style>
      {hydrated && <Stage figures={figures} />}
    </div>
  );
}
