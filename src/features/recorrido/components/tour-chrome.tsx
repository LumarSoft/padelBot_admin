"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/logo";
import {
  ACTS,
  TOTAL_SECONDS,
  formatClock,
  isLate,
  type TourAction,
  type TourState,
} from "@/features/recorrido/lib/acts";

/** Acts 1 to 4 are played in the browser; the sign says so the whole time. */
const SIMULATED_ACTS = 4;

export function TopBar({ act }: { act: number }) {
  return (
    <header className="flex h-[3.4rem] shrink-0 items-center justify-between">
      <p className="flex items-center gap-4">
        <Logo wordmarkClassName="text-[1.15rem]" />
        <span className="bg-chalk/25 h-6 w-px" />
        <span className="text-fog text-[1.1rem]">e-Predios</span>
      </p>
      {act < SIMULATED_ACTS && (
        <p className="ring-chalk/35 rounded-full px-4 py-1 text-[1.05rem] font-medium ring-1">
          Simulación
        </p>
      )}
    </header>
  );
}

function Timer({ startedAt, act }: { startedAt: number | null; act: number }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, []);

  const elapsed = startedAt === null ? 0 : Math.max(0, (now - startedAt) / 1000);
  const late = isLate(elapsed, act);

  return (
    <p
      className={cn(
        "rounded-md px-2.5 py-1 font-mono text-[1rem] tabular-nums",
        late ? "bg-marker text-chalk font-semibold" : "text-fog",
      )}
    >
      {formatClock(elapsed)} / {formatClock(TOTAL_SECONDS)}
      {late && <span className="sr-only"> (atrasado)</span>}
    </p>
  );
}

/** Where we are: one segment per act, as long as the act takes, filling step by step. */
export function BottomBar({
  state,
  send,
  startedAt,
  timerShown,
}: {
  state: TourState;
  send: (action: TourAction) => void;
  startedAt: number | null;
  timerShown: boolean;
}) {
  return (
    <footer className="flex h-[3.2rem] shrink-0 items-center gap-8">
      <nav aria-label="Actos del recorrido" className="flex-1">
        <ol className="flex gap-2">
          {ACTS.map((act, index) => {
            const current = index === state.act;
            const progress =
              index < state.act ? 1 : current ? (state.step + 1) / act.steps : 0;
            return (
              <li key={act.id} style={{ flexGrow: act.seconds + 60, flexBasis: 0 }}>
                <button
                  type="button"
                  aria-current={current ? "step" : undefined}
                  onClick={(event) => {
                    send({ type: "go", act: index });
                    // Space belongs to the presentation again, not to this button.
                    event.currentTarget.blur();
                  }}
                  className="group focus-visible:ring-ball block w-full cursor-pointer rounded-md py-1 text-left outline-none focus-visible:ring-2"
                >
                  <span
                    className={cn(
                      "block truncate pb-1.5 text-[0.95rem] leading-none transition-colors",
                      current ? "text-chalk font-semibold" : "text-fog group-hover:text-chalk",
                    )}
                  >
                    {index + 1}. {act.label}
                  </span>
                  <span className="bg-chalk/18 block h-[0.28rem] overflow-hidden rounded-full">
                    <span
                      className="bg-ball block h-full origin-left rounded-full transition-transform duration-500 ease-fluid"
                      style={{ transform: `scaleX(${progress})` }}
                    />
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
      {timerShown && <Timer startedAt={startedAt} act={state.act} />}
    </footer>
  );
}

const SHORTCUTS = [
  ["→ · espacio · AvPág", "avanzar"],
  ["← · RePág", "volver"],
  ["F1 a F7 · Mayús + 1 a 7", "saltar a un acto"],
  ["1 o 2", "quién confirma primero (acto 3)"],
  ["1 a 5", "abrir una pantalla (acto 7)"],
  ["F", "pantalla completa"],
  ["P", "pausar la animación"],
  ["B", "pantalla negra"],
  ["T · R", "ocultar o reiniciar el reloj"],
  ["Esc, dos veces", "volver al panel"],
] as const;

export function HelpSheet({ onClose }: { onClose: () => void }) {
  return (
    <div className="bg-ink/85 absolute inset-0 z-20 flex items-center justify-center" onClick={onClose}>
      <section
        aria-label="Teclas del recorrido"
        className="bg-chalk text-ink animate-scale-in w-[42rem] rounded-3xl p-9"
      >
        <h2 className="font-display text-[2.6rem] leading-none font-extrabold uppercase">Teclas</h2>
        <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-8 gap-y-2.5 text-[1.15rem]">
          {SHORTCUTS.map(([keys, does]) => (
            <div key={keys} className="contents">
              <dt className="font-semibold">{keys}</dt>
              <dd>{does}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
