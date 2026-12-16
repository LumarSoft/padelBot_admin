"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Accent, Headline } from "@/features/recorrido/components/stage-ui";
import { useBeats } from "@/features/recorrido/components/tour-context";
import { TEST_RUN } from "@/features/recorrido/lib/story";

const DOORS = [
  { name: "WhatsApp", who: "El jugador", tech: "Asistente conversacional" },
  { name: "Panel web", who: "Dueño y encargado", tech: "Next.js 16" },
  { name: "App móvil", who: "El mostrador", tech: "React Native" },
];

const LAYERS = ["Presentación", "Aplicación: las reglas", "Eventos e integraciones", "Persistencia"];

const SERVICES = ["WhatsApp Business (Meta)", "MercadoPago de cada club", "Modelo de lenguaje", "Notificaciones push"];

function Flow({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 80 20" aria-hidden className={cn("w-full transition-opacity duration-500", on ? "opacity-100" : "opacity-0")}>
      <path d="M2 10 H70" className="stroke-ball tour-flow" strokeWidth="3" fill="none" />
      <path d="M66 3 L77 10 L66 17 Z" className="fill-ball" />
    </svg>
  );
}

function Column({ title, on, children }: { title: string; on: boolean; children: ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-4 transition-opacity duration-500", on ? "opacity-100" : "opacity-0")}>
      <p className="text-fog text-center text-[1.2rem]">{title}</p>
      {children}
    </div>
  );
}

function Architecture() {
  const beats = useBeats([250, 700, 700, 700]);
  return (
    <div className="flex h-full flex-col justify-center gap-10">
      <Headline>
        Tres puertas de entrada.
        <br />
        <Accent>Una sola API decide las reglas.</Accent>
      </Headline>
      <div className="grid grid-cols-[1fr_5.5rem_1.25fr_5.5rem_1fr] items-center gap-4">
        <Column title="Por dónde se entra" on={beats > 0}>
          {DOORS.map((door) => (
            <div key={door.name} className="bg-ink-raised ring-chalk/15 rounded-2xl px-5 py-4 ring-1">
              <p className="text-[1.5rem] leading-tight font-semibold">{door.name}</p>
              <p className="text-fog text-[1.1rem] leading-snug">
                {door.who} · {door.tech}
              </p>
            </div>
          ))}
        </Column>
        <Flow on={beats > 1} />
        <Column title="API REST · NestJS 11" on={beats > 1}>
          <div className="bg-ball rounded-3xl p-3.5">
            <ul className="flex flex-col gap-2.5">
              {LAYERS.map((layer, index) => (
                <li
                  key={layer}
                  className={cn(
                    "rounded-xl px-5 py-[1.05rem] text-center text-[1.3rem] font-semibold",
                    index === 1 ? "bg-ink text-ball" : "text-ink bg-white/45",
                  )}
                >
                  {layer}
                </li>
              ))}
            </ul>
          </div>
        </Column>
        <Flow on={beats > 2} />
        <div className="flex flex-col gap-6">
          <Column title="Dónde se guarda" on={beats > 2}>
            <div className="bg-court rounded-2xl px-5 py-5 text-center">
              <p className="text-[1.7rem] leading-tight font-semibold">MySQL 8</p>
              <p className="text-[1.1rem]">impide vender dos veces un turno</p>
            </div>
          </Column>
          <Column title="Con quién habla" on={beats > 3}>
            <ul className="ring-chalk/15 bg-ink-raised flex flex-col gap-1.5 rounded-2xl px-5 py-4 text-[1.15rem] ring-1">
              {SERVICES.map((service) => (
                <li key={service}>{service}</li>
              ))}
            </ul>
          </Column>
        </div>
      </div>
    </div>
  );
}

/** Where each table sits, in a 100 × 60 plane. */
const TABLES = [
  { id: "Club", gloss: "club", x: 9.8, y: 30, iteration: 1 },
  { id: "Court", gloss: "cancha", x: 36.6, y: 30, iteration: 1 },
  { id: "Slot", gloss: "turno", x: 63.4, y: 30, iteration: 1 },
  { id: "Booking", gloss: "reserva", x: 90.2, y: 30, iteration: 1 },
  { id: "Player", gloss: "jugador", x: 36.6, y: 8, iteration: 1 },
  { id: "PaymentReceipt", gloss: "comprobante", x: 90.2, y: 8, iteration: 1 },
  { id: "RecurringBooking", gloss: "turno fijo", x: 63.4, y: 52, iteration: 2 },
  { id: "WaitlistEntry", gloss: "lista de espera", x: 9.8, y: 52, iteration: 2 },
  { id: "AuditLog", gloss: "auditoría", x: 36.6, y: 52, iteration: 2 },
] as const;

/** The foreign keys between them, routed by hand so no line crosses a box. */
const LINKS: readonly { path: string; iteration: 1 | 2 }[] = [
  { path: "M9.8 30 H36.6", iteration: 1 },
  { path: "M36.6 30 H63.4", iteration: 1 },
  { path: "M63.4 30 H90.2", iteration: 1 },
  { path: "M9.8 30 V8 H36.6", iteration: 1 },
  { path: "M36.6 8 H76.8 V26.5 H90.2", iteration: 1 },
  { path: "M90.2 30 V8", iteration: 1 },
  { path: "M36.6 30 V38.5 H63.4 V52", iteration: 2 },
  { path: "M63.4 52 H90.2 V30", iteration: 2 },
  { path: "M9.8 30 V52", iteration: 2 },
  { path: "M9.8 43.5 H36.6 V52", iteration: 2 },
];

function DataModel() {
  const beats = useBeats([250, 900, 900]);
  const visible = (iteration: 1 | 2) => beats >= iteration;
  return (
    <div className="flex h-full flex-col justify-center gap-7">
      <div className="flex items-end justify-between gap-10">
        <Headline>
          La segunda iteración <Accent>se apoya en la primera.</Accent>
        </Headline>
        <ul className="flex shrink-0 gap-6 pb-1 text-[1.15rem]">
          <li className="flex items-center gap-2.5">
            <span className="bg-chalk size-4 rounded" /> Iteración 1
          </li>
          <li className="flex items-center gap-2.5">
            <span className="bg-ball size-4 rounded" /> Iteración 2
          </li>
        </ul>
      </div>
      <div className="relative h-[24rem]">
        <svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden className="absolute inset-0 size-full">
          {LINKS.map((link) => (
            <path
              key={link.path}
              d={link.path}
              fill="none"
              vectorEffect="non-scaling-stroke"
              strokeWidth="2.5"
              className={cn(
                "transition-opacity duration-500",
                link.iteration === 1 ? "stroke-chalk/55" : "stroke-ball/80",
                visible(link.iteration) ? "opacity-100" : "opacity-0",
              )}
            />
          ))}
        </svg>
        {TABLES.map((table) => (
          <div
            key={table.id}
            style={{ left: `${table.x}%`, top: `${(table.y / 60) * 100}%` }}
            className={cn(
              "absolute w-[14.2rem] -translate-x-1/2 -translate-y-1/2 rounded-xl px-3 py-3 text-center leading-tight transition-opacity duration-500",
              table.iteration === 1 ? "bg-chalk text-ink" : "bg-ball text-ink",
              visible(table.iteration) ? "opacity-100" : "opacity-0",
            )}
          >
            <p className="text-[1.5rem] font-semibold first-letter:uppercase">{table.gloss}</p>
            <p className="font-mono text-[1rem]">{table.id}</p>
          </div>
        ))}
      </div>
      <p
        className={cn(
          "text-fog text-[1.3rem] transition-opacity duration-500",
          beats > 2 ? "opacity-100" : "opacity-0",
        )}
      >
        Cancha y horario de inicio son <strong className="text-chalk font-semibold">clave única</strong>: el mismo
        turno no puede existir dos veces. Son 9 de las 23 tablas del alcance.
      </p>
    </div>
  );
}

const DOT_COLUMNS = 37;

function Tests() {
  const groups = [
    { count: TEST_RUN.core, color: "bg-ball", label: "protegen la reserva y la seña" },
    { count: TEST_RUN.second, color: "bg-[oklch(0.7_0.14_250)]", label: "turno fijo, espera y auditoría" },
    {
      count: TEST_RUN.total - TEST_RUN.core - TEST_RUN.second,
      color: "bg-turf",
      label: "el resto del sistema",
    },
  ];
  const colorAt = (index: number) => {
    if (index < groups[0].count) return groups[0].color;
    return index < groups[0].count + groups[1].count ? groups[1].color : groups[2].color;
  };

  return (
    <div className="grid h-full grid-cols-[24rem_1fr] items-center gap-14">
      <div className="flex flex-col gap-6">
        <p className="font-display text-ball text-[13rem] leading-[0.75] font-black tabular-nums">
          {TEST_RUN.total}
        </p>
        <Headline className="text-[3.2rem]">pruebas automáticas, ninguna falla.</Headline>
        <ul className="flex flex-col gap-2.5 text-[1.2rem]">
          {groups.map((group) => (
            <li key={group.label} className="flex items-center gap-3">
              <span className={cn("size-4 shrink-0 rounded-full", group.color)} />
              <span>
                <strong className="font-semibold tabular-nums">{group.count}</strong> {group.label}
              </span>
            </li>
          ))}
        </ul>
        <p className="text-fog text-[1.1rem]">
          {TEST_RUN.suites} suites · corrida del {TEST_RUN.date}
        </p>
      </div>
      <div
        role="img"
        aria-label={`${TEST_RUN.total} puntos, uno por prueba aprobada`}
        className="grid gap-[0.42rem]"
        style={{ gridTemplateColumns: `repeat(${DOT_COLUMNS}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: TEST_RUN.total }, (_, index) => (
          <span
            key={index}
            className={cn("tour-dot aspect-square rounded-full", colorAt(index))}
            style={{ animationDelay: `${Math.round(index * 2.2)}ms` }}
          />
        ))}
      </div>
    </div>
  );
}

/** Act 5: how it is built, in three pictures that read from the back of the room. */
export function ActInside({ step }: { step: number }) {
  if (step === 0) return <Architecture />;
  return step === 1 ? <DataModel /> : <Tests />;
}
