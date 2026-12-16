"use client";

import { useEffect, useState } from "react";
import { Check, Database, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { BoardCell } from "@/features/recorrido/components/board";
import { Chat, PhoneFrame } from "@/features/recorrido/components/phone";
import {
  Accent,
  Headline,
  IterationTitle,
  Lead,
  Panel,
} from "@/features/recorrido/components/stage-ui";
import { StateLine, type BookingStage } from "@/features/recorrido/components/state-line";
import { useBeats } from "@/features/recorrido/components/tour-context";
import { formatClock, type Player } from "@/features/recorrido/lib/acts";
import {
  DUEL_LOST,
  DUEL_SUMMARY,
  DUEL_WON,
  type CellState,
  type ChatMessage,
} from "@/features/recorrido/lib/story";

const HOLD_SECONDS = 30 * 60;

/** The 30 minutes, in real seconds: it is a clock, not an animation. */
function HoldClock({ expired = false }: { expired?: boolean }) {
  const [left, setLeft] = useState(HOLD_SECONDS);

  useEffect(() => {
    if (expired) return;
    const timer = setInterval(() => setLeft((value) => Math.max(0, value - 1)), 1000);
    return () => clearInterval(timer);
  }, [expired]);

  const seconds = expired ? 0 : left;
  const radius = 46;
  const length = 2 * Math.PI * radius;

  return (
    <div className="relative size-[17rem] shrink-0">
      <svg viewBox="0 0 100 100" aria-hidden className="size-full -rotate-90">
        <circle cx="50" cy="50" r={radius} fill="none" strokeWidth="6" className="stroke-chalk/12" />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={length}
          strokeDashoffset={expired ? 0 : length * (1 - seconds / HOLD_SECONDS)}
          className={cn(expired ? "stroke-marker" : "stroke-ball", "transition-[stroke-dashoffset] duration-1000")}
        />
      </svg>
      <p className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="font-display text-[5rem] font-extrabold tabular-nums">{formatClock(seconds)}</span>
        <span className="text-fog mt-1 text-[1.15rem]">{expired ? "se terminó" : "para pagar"}</span>
      </p>
    </div>
  );
}

function Term({ value, label, accent = false }: { value: string; label: string; accent?: boolean }) {
  return (
    <span className="flex flex-col items-center gap-2">
      <span
        className={cn(
          "font-display text-[4.7rem] leading-[0.85] font-extrabold whitespace-nowrap tabular-nums",
          accent && "text-ball",
        )}
      >
        {value}
      </span>
      <span className="text-fog text-[1.2rem]">{label}</span>
    </span>
  );
}

function Hold() {
  const beats = useBeats([350, 500, 600]);
  return (
    <div className="flex items-center gap-14">
      <HoldClock />
      <div className="flex flex-col gap-8">
        <Headline>
          El turno queda retenido.
          <br />
          <Accent>Treinta minutos para pagar.</Accent>
        </Headline>
        <div className="flex items-start gap-6">
          {beats > 0 && <span className="animate-fade-up"><Term value="$42.000" label="precio del turno" /></span>}
          {beats > 1 && (
            <span className="animate-fade-up flex items-start gap-6">
              <span className="font-display text-fog text-[4rem] leading-[0.95]">×</span>
              <Term value="25 %" label="seña del club" />
            </span>
          )}
          {beats > 2 && (
            <span className="animate-fade-up flex items-start gap-6">
              <span className="font-display text-fog text-[4rem] leading-[0.95]">=</span>
              <Term value="$10.500" label="a transferir" accent />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/** A booking waiting for its money: the cents are what tells it apart. */
function DepositCard({
  court,
  who,
  cents,
  state = "pending",
}: {
  court: string;
  who: string;
  cents: string;
  state?: CellState;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-5 rounded-2xl px-6 py-5 ring-2 transition-colors duration-500",
        state === "confirmed" ? "bg-turf text-ink ring-turf" : "bg-ink-raised ring-ball/70",
      )}
    >
      <span className="leading-tight">
        <span className="block text-[1.5rem] font-semibold">{who}</span>
        <span className={cn("block text-[1.15rem] whitespace-nowrap", state === "confirmed" ? "text-ink" : "text-fog")}>
          {court} · 21:30
        </span>
      </span>
      <span className="font-display ml-auto text-[3.1rem] leading-none font-extrabold tabular-nums">
        $10.500,
        <span className={state === "confirmed" ? "text-ink" : "text-ball"}>{cents}</span>
      </span>
      {state === "confirmed" && <Check aria-hidden className="size-9 shrink-0" strokeWidth={3} />}
    </div>
  );
}

function Cents() {
  const beats = useBeats([350, 700]);
  return (
    <div className="grid grid-cols-[1fr_1.15fr] items-center gap-14">
      <div className="flex flex-col gap-5">
        <Headline>
          Dos señas iguales. <Accent>Los centavos dicen de quién es cada una.</Accent>
        </Headline>
        <Lead>Si el importe ya está en uso, el sistema asigna otro.</Lead>
      </div>
      <div className="flex flex-col gap-4">
        {beats > 0 && (
          <div className="animate-fade-up">
            <DepositCard who="Marce" court="Cancha 1" cents="00" />
          </div>
        )}
        {beats > 1 && (
          <div className="animate-fade-up">
            <DepositCard who="Nico" court="Cancha 2" cents="01" />
          </div>
        )}
      </div>
    </div>
  );
}

const MOVEMENTS = [
  { amount: "$18.200,00", note: "Otro cobro: no es una seña", match: false },
  { amount: "$10.500,01", note: "Es la seña de Nico", match: true },
  { amount: "$10.500,00", note: "Es la seña de Marce", match: true },
];
const RECONCILE_BEATS = [900, 900, 1100];

function Reconcile({ beats }: { beats: number }) {
  return (
    <div className="flex flex-col gap-6">
      <Headline>
        Cada 20 segundos mira la cuenta del club
        <br />
        <Accent>y confirma solo.</Accent>
      </Headline>
      <div className="grid grid-cols-[13rem_1fr_1.15fr] items-center gap-8">
        <div className="relative size-[13rem]">
          <svg viewBox="0 0 100 100" aria-hidden className="size-full">
            <circle cx="50" cy="50" r="46" fill="none" strokeWidth="5" className="stroke-chalk/12" />
            <g className="tour-sweep">
              <path
                d="M50 4 A46 46 0 0 1 96 50"
                fill="none"
                strokeWidth="5"
                strokeLinecap="round"
                className="stroke-ball"
              />
            </g>
          </svg>
          <p className="absolute inset-0 flex flex-col items-center justify-center leading-none">
            <span className="font-display text-[4.4rem] font-extrabold">20 s</span>
            <span className="text-fog mt-1 text-[1.1rem]">cada consulta</span>
          </p>
        </div>

        <Panel className="h-[15rem] p-5">
          <p className="text-fog pb-3 text-[1.1rem]">MercadoPago del club · entradas</p>
          <ul className="flex flex-col gap-2.5">
            {MOVEMENTS.slice(0, beats).map((movement) => (
              <li
                key={movement.amount}
                className="animate-fade-up flex items-center justify-between gap-3 text-[1.15rem]"
              >
                <span className="font-mono text-[1.3rem] font-semibold tabular-nums">
                  {movement.amount}
                </span>
                <span className={movement.match ? "text-turf font-semibold" : "text-fog"}>
                  {movement.note}
                </span>
              </li>
            ))}
          </ul>
        </Panel>

        <div className="flex flex-col gap-4">
          <DepositCard who="Marce" court="Cancha 1" cents="00" state={beats > 2 ? "confirmed" : "pending"} />
          <DepositCard who="Nico" court="Cancha 2" cents="01" state={beats > 1 ? "confirmed" : "pending"} />
        </div>
      </div>
    </div>
  );
}

function Expired({ beats }: { beats: number }) {
  return (
    <div className="flex items-center gap-16">
      <HoldClock expired />
      <div className="flex flex-col gap-8">
        <Headline>
          Si no paga a tiempo,
          <br />
          <Accent>el turno vuelve a la venta.</Accent>
        </Headline>
        <div className="flex items-center gap-7">
          <BoardCell
            cell={beats > 0 ? { state: "free" } : { state: "pending", who: "Marce" }}
            className="h-[6rem] w-[17rem]"
          />
          <Lead className="max-w-[24rem]">
            Se cancela la reserva, la banda queda libre y otro jugador la puede tomar.
          </Lead>
        </div>
      </div>
    </div>
  );
}

function DuelPhone({
  player,
  who,
  messages,
  typing,
  decided,
}: {
  player: Player;
  who: string;
  messages: readonly ChatMessage[];
  typing: boolean;
  decided: "won" | "lost" | null;
}) {
  return (
    <div className="flex flex-col gap-3">
      <p className="flex items-center justify-center gap-3 text-[1.4rem] font-semibold">
        <kbd
          className={cn(
            "font-display flex size-10 items-center justify-center rounded-lg text-[1.7rem] font-extrabold",
            decided === "won" ? "bg-ball text-ink" : "ring-chalk/40 ring-2",
          )}
        >
          {player}
        </kbd>
        {who}
        {decided === "lost" && <span className="text-fog text-[1.15rem] font-normal">llega después</span>}
      </p>
      <PhoneFrame className="h-[29.5rem]" title="Distrito Pádel" subtitle={`El teléfono de ${who}`}>
        <Chat messages={messages} typing={typing} />
      </PhoneFrame>
    </div>
  );
}

const DUEL_BEATS = [150, 450, 700, 500, 900, 1000];
const NO_BEATS: number[] = [];

function QueryRow({ who, won }: { who: string; won: boolean }) {
  return (
    <p
      className={cn(
        "animate-fade-up flex items-center justify-between gap-4 rounded-xl px-5 py-3.5 text-[1.25rem]",
        won ? "bg-turf text-ink" : "bg-marker/25 ring-marker text-chalk ring-2",
      )}
    >
      <span className="font-semibold">{who}</span>
      <span className="flex items-center gap-2 font-mono font-semibold">
        {won ? "1 fila" : "0 filas"}
        {won ? <Check aria-hidden className="size-6" strokeWidth={3} /> : <X aria-hidden className="size-6" strokeWidth={3} />}
      </span>
    </p>
  );
}

/** Two players one tap away from the same court. The presenter picks who taps first. */
function Duel({ winner }: { winner: Player | null }) {
  const beats = useBeats(winner === null ? NO_BEATS : DUEL_BEATS);
  // Beats: both "dale" → row 1 → row 2 → the winner's answer → the loser's, and their way out.
  const won = [DUEL_SUMMARY, ...DUEL_WON.slice(0, beats > 2 ? 2 : beats > 0 ? 1 : 0)];
  const lost = [
    DUEL_SUMMARY,
    ...DUEL_LOST.slice(0, beats > 5 ? 4 : beats > 4 ? 3 : beats > 3 ? 2 : beats > 0 ? 1 : 0),
  ];
  const idle = [DUEL_SUMMARY];
  const decided = winner !== null;
  const typing = decided && beats > 0 && beats < 3;

  const chatOf = (player: Player) => (!decided ? idle : winner === player ? won : lost);
  const resultOf = (player: Player) =>
    decided && beats > 1 ? (winner === player ? ("won" as const) : ("lost" as const)) : null;
  const typingOf = (player: Player) =>
    typing || (decided && winner !== player && (beats === 3 || beats === 5));
  const names: Record<Player, string> = { 1: "Marce", 2: "Sofi" };
  const second: Player = winner === 1 ? 2 : 1;

  return (
    <div className="grid h-full grid-cols-[21rem_1fr_21rem] items-center gap-9">
      <DuelPhone player={1} who="Marce" messages={chatOf(1)} typing={typingOf(1)} decided={resultOf(1)} />
      <div className="flex flex-col items-center gap-6 text-center">
        <Headline className="text-[3.2rem]">
          Dos jugadores, un turno. <Accent>Decide la base de datos.</Accent>
        </Headline>
        <BoardCell
          cell={
            winner !== null && beats > 1
              ? { state: "pending", who: names[winner] }
              : { state: "free" }
          }
          className="h-[5.5rem] w-full"
        />
        <Panel className="flex w-full flex-col gap-3 p-5 text-left">
          <p className="text-fog flex items-center gap-2.5 text-[1.15rem]">
            <Database aria-hidden className="size-5" />
            «Tomar, solo si sigue libre»
          </p>
          <div className="flex h-[8.5rem] flex-col gap-3">
            {winner !== null && beats > 1 && <QueryRow who={names[winner]} won />}
            {winner !== null && beats > 2 && <QueryRow who={names[second]} won={false} />}
            {winner === null && (
              <p className="text-fog m-auto text-[1.25rem]">¿Quién confirma primero: 1 o 2?</p>
            )}
          </div>
        </Panel>
      </div>
      <DuelPhone player={2} who="Sofi" messages={chatOf(2)} typing={typingOf(2)} decided={resultOf(2)} />
    </div>
  );
}

const STEP_BEATS: Record<number, number[]> = { 3: RECONCILE_BEATS, 4: [900] };

/** Act 3, iteration 1: the booking with its seña, one state at a time. */
export function ActBooking({ step, winner }: { step: number; winner: Player | null }) {
  const beats = useBeats(STEP_BEATS[step] ?? NO_BEATS);

  if (step === 0) {
    return (
      <IterationTitle
        number={1}
        name={
          <>
            Reserva <Accent>con seña</Accent>
          </>
        }
        requirements={[{ code: "RF-01", name: "Reserva con cobro y conciliación de la seña" }]}
      >
        La misma reserva de recién, en cámara lenta.
      </IterationTitle>
    );
  }
  if (step === 5) return <Duel winner={winner} />;

  let stage: BookingStage = "pending";
  if (step === 3 && beats === RECONCILE_BEATS.length) stage = "confirmed";
  if (step === 4 && beats > 0) stage = "free";

  return (
    <div className="flex h-full flex-col pt-3">
      <StateLine stage={stage} returning={step === 4} />
      <div className="flex min-h-0 flex-1 flex-col justify-center">
        {step === 1 && <Hold />}
        {step === 2 && <Cents />}
        {step === 3 && <Reconcile beats={beats} />}
        {step === 4 && <Expired beats={beats} />}
      </div>
    </div>
  );
}
