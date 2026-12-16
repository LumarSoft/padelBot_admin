"use client";

import { ArrowUpRight } from "lucide-react";
import { Accent, Headline } from "@/features/recorrido/components/stage-ui";

/** The real screens, in the order they are shown. Each one opens in its own tab. */
export const LIVE_SCREENS = [
  { href: "/panel/agenda", name: "Agenda", shows: "El día del club, cancha por cancha" },
  { href: "/panel/conversaciones", name: "WhatsApp", shows: "Lo que el bot conversó con cada jugador" },
  { href: "/panel/configuracion?tab=fijos", name: "Turnos fijos", shows: "Las series semanales" },
  { href: "/panel/reportes", name: "Reportes", shows: "Ocupación, ingresos y recupero" },
  { href: "/panel/auditoria", name: "Auditoría", shows: "Quién, cuándo y qué valor había antes" },
] as const;

export function openLiveScreen(index: number): void {
  const screen = LIVE_SCREENS[index];
  if (screen) window.open(screen.href, "_blank", "noopener");
}

/** Act 7: out of the simulation and into the panel. The tour stays open behind. */
export function ActLive() {
  return (
    <div className="grid h-full grid-cols-[1fr_1.5fr] items-center gap-16">
      <Headline className="text-[6rem]">
        Ahora, <Accent>en vivo.</Accent>
      </Headline>
      <ol className="flex flex-col">
        {LIVE_SCREENS.map((screen, index) => (
          <li key={screen.href} className="border-chalk/20 border-b-2 first:border-t-2">
            <a
              href={screen.href}
              target="_blank"
              rel="noopener"
              className="group focus-visible:ring-ball flex items-center gap-6 rounded-lg px-2 py-[1.15rem] outline-none focus-visible:ring-4"
            >
              <span className="font-display text-ball w-9 text-[2.6rem] leading-none font-extrabold">
                {index + 1}
              </span>
              <span className="flex-1 leading-tight">
                <span className="block text-[1.75rem] font-semibold">{screen.name}</span>
                <span className="text-fog block text-[1.2rem]">{screen.shows}</span>
              </span>
              <ArrowUpRight
                aria-hidden
                className="text-fog group-hover:text-ball size-8 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}
