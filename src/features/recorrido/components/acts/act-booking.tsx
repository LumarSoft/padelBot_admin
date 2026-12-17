"use client";

import { useEffect, useState, type ReactNode } from "react";
import { BellRing, Check, Database, ScanText, X } from "lucide-react";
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

/** A booking waiting for its money, with whatever tells who is expected to pay it. */
function DepositCard({
  court,
  who,
  proof,
  confirmed,
}: {
  court: string;
  who: string;
  /** How its transfer was recognized; shown once it is confirmed. */
  proof: string;
  confirmed: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-5 rounded-2xl px-6 py-5 ring-2 transition-colors duration-500",
        confirmed ? "bg-turf text-ink ring-turf" : "bg-ink-raised ring-ball/70",
      )}
    >
      <span className="leading-tight">
        <span className="block text-[1.5rem] font-semibold">
          {who} · {court}
        </span>
        <span className={cn("block text-[1.15rem]", confirmed ? "text-ink" : "text-fog")}>
          {confirmed ? proof : "Esperando la seña"}
        </span>
      </span>
      {confirmed && <Check aria-hidden className="size-9 shrink-0" strokeWidth={3} />}
    </div>
  );
}

/** What MercadoPago tells about a movement of the club's account. */
function Movement({ who, data, match }: { who: string; data: string; match: boolean }) {
  return (
    <li className="animate-fade-up flex items-center justify-between gap-4">
      <span className="leading-tight">
        <span className="block text-[1.3rem] font-semibold">{who}</span>
        <span
          className={cn(
            "block text-[1.15rem] transition-colors duration-500",
            match ? "text-turf font-semibold" : "text-fog",
          )}
        >
          {data}
        </span>
      </span>
      <span className="font-display text-[2.4rem] leading-none font-extrabold tabular-nums">$10.500</span>
    </li>
  );
}

function Channel({
  number,
  title,
  children,
  icon,
}: {
  number: 1 | 2;
  title: string;
  children: ReactNode;
  icon: ReactNode;
}) {
  return (
    <li className="bg-ink-raised ring-chalk/12 flex items-center gap-5 rounded-2xl px-5 py-4 ring-1">
      <span className="text-ball flex size-[4.2rem] shrink-0 items-center justify-center">{icon}</span>
      <span className="leading-snug">
        <span className="block text-[1.45rem] font-semibold">
          {number}. {title}
        </span>
        <span className="text-fog block text-[1.15rem]">{children}</span>
      </span>
    </li>
  );
}

const ARRIVAL_BEATS = [900, 1300, 1100];

/**
 * How the system finds out: MercadoPago's webhook first, then its own query. Plain transfers
 * raise no webhook, so they show up in the query; the DNI says whose seña it is.
 */
function Arrival({ beats }: { beats: number }) {
  const confirmed = beats > 2;
  return (
    <div className="flex flex-col gap-7">
      <Headline>
        ¿Llegó la seña? <Accent>Lo averigua solo, por dos vías.</Accent>
      </Headline>
      <div className="grid grid-cols-[1.12fr_1fr] items-stretch gap-8">
        <ol className="flex flex-col gap-4">
          <Channel
            number={1}
            title="MercadoPago avisa"
            icon={<BellRing aria-hidden className="size-11" strokeWidth={2} />}
          >
            Webhook: se valida la firma y se pide el detalle del pago.
          </Channel>
          {beats > 0 && (
            <div className="animate-fade-up contents">
              <Channel
                number={2}
                title="El sistema consulta la cuenta"
                icon={
                  <span className="relative flex size-full items-center justify-center">
                    <svg viewBox="0 0 100 100" aria-hidden className="absolute inset-0 size-full">
                      <circle cx="50" cy="50" r="45" fill="none" strokeWidth="7" className="stroke-chalk/12" />
                      <g className="tour-sweep">
                        <path
                          d="M50 5 A45 45 0 0 1 95 50"
                          fill="none"
                          strokeWidth="7"
                          strokeLinecap="round"
                          className="stroke-ball"
                        />
                      </g>
                    </svg>
                    <span className="font-display text-chalk text-[1.5rem] font-extrabold">20 s</span>
                  </span>
                }
              >
                Cada 20 segundos. Encuentra las transferencias que no generan aviso.
              </Channel>
            </div>
          )}
        </ol>

        <div className="flex flex-col gap-4">
          <Panel className="flex-1 px-6 py-5">
            <p className="text-fog pb-3 text-[1.1rem]">MercadoPago del club · entradas</p>
            <ul>
              {beats > 1 && <Movement who="Marce" data="DNI terminado en 412" match={confirmed} />}
            </ul>
          </Panel>
          <DepositCard
            who="Marce"
            court="Cancha 1"
            proof="El DNI es el de la reserva"
            confirmed={confirmed}
          />
        </div>
      </div>
    </div>
  );
}

function ReceiptRow({ label, value, read }: { label: string; value: string; read: boolean }) {
  return (
    <p
      className={cn(
        "mt-1 flex items-baseline justify-between gap-3 rounded-md px-2 py-1 transition-colors duration-500",
        read && "bg-ball",
      )}
    >
      <span className="text-[0.95rem] text-[#54656f]">{label}</span>
      <span className="text-[1.1rem] font-semibold whitespace-nowrap">{value}</span>
    </p>
  );
}

const RECEIPT_BEATS = [900, 1300, 1200];
const OPERATION = "1184027750";

/** Someone else paid: the receipt photo, read by the model, says which movement is the one. */
function Receipt({ beats }: { beats: number }) {
  const read = beats > 0;
  const confirmed = beats > 2;
  return (
    <div className="flex flex-col gap-7">
      <Headline>
        ¿Pagó otra persona? <Accent>La IA lee el comprobante.</Accent>
      </Headline>
      <div className="grid grid-cols-[19rem_1fr_1.12fr] items-center gap-8">
        <div className="rotate-[-1.5deg] rounded-xl bg-white px-4 py-4 text-[#111b21] shadow-[0_1.5rem_3rem_-1rem_rgb(0_0_0/0.8)]">
          <p className="px-2 text-[0.95rem] text-[#54656f]">La foto que manda Nico</p>
          <p className="px-2 pb-2 text-[1.35rem] font-semibold">Transferencia enviada</p>
          <ReceiptRow label="Importe" value="$10.500" read={read} />
          <ReceiptRow label="De" value="Ana" read={false} />
          <ReceiptRow label="DNI" value="termina en 907" read={read} />
          <ReceiptRow label="Operación" value={OPERATION} read={read} />
        </div>

        <div className="flex flex-col gap-4">
          <p className="flex items-center gap-3 text-[1.45rem] font-semibold">
            <ScanText aria-hidden className="text-ball size-9 shrink-0" strokeWidth={2} />
            Lee quién pagó y el número de operación
          </p>
          <Lead className="text-[1.25rem]">
            Con eso busca el movimiento en MercadoPago. La foto sola nunca confirma: tiene que
            estar la plata.
          </Lead>
          <Lead className="text-[1.25rem]">Si nada coincide, lo revisa el club.</Lead>
        </div>

        <div className="flex flex-col gap-4">
          <Panel className="h-[8.6rem] px-6 py-5">
            <p className="text-fog pb-3 text-[1.1rem]">MercadoPago del club · entradas</p>
            <ul>
              {beats > 1 && (
                <Movement who="Ana" data={`Operación ${OPERATION}`} match={confirmed} />
              )}
            </ul>
          </Panel>
          <DepositCard
            who="Nico"
            court="Cancha 2"
            proof="Es la misma operación"
            confirmed={confirmed}
          />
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

const STEP_BEATS: Record<number, number[]> = { 2: ARRIVAL_BEATS, 3: RECEIPT_BEATS, 4: [900] };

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
  if ((step === 2 || step === 3) && beats === STEP_BEATS[step].length) stage = "confirmed";
  if (step === 4 && beats > 0) stage = "free";

  return (
    <div className="flex h-full flex-col pt-3">
      <StateLine stage={stage} returning={step === 4} />
      <div className="flex min-h-0 flex-1 flex-col justify-center">
        {step === 1 && <Hold />}
        {step === 2 && <Arrival beats={beats} />}
        {step === 3 && <Receipt beats={beats} />}
        {step === 4 && <Expired beats={beats} />}
      </div>
    </div>
  );
}
