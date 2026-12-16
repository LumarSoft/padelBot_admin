"use client";

import { ArrowRight, Check, Repeat } from "lucide-react";
import { cn } from "@/lib/utils";
import { Chat, PhoneFrame } from "@/features/recorrido/components/phone";
import { Accent, Headline, IterationTitle, Lead } from "@/features/recorrido/components/stage-ui";
import { useBeats } from "@/features/recorrido/components/tour-context";
import {
  FIRST_YES,
  FIXED,
  LATE_YES,
  TRACE,
  WAITING,
  offerText,
  type ChatMessage,
} from "@/features/recorrido/lib/story";

type DateState = "empty" | "fixed" | "free" | "offered" | "pending" | "sold";

const DATE_STYLE: Record<DateState, string> = {
  empty: "ring-chalk/15 text-chalk/40 ring-2 ring-inset",
  fixed: "bg-court text-chalk",
  free: "border-2 border-dashed border-chalk/60 text-chalk",
  offered: "border-2 border-ball text-ball tour-ask",
  pending: "bg-ball text-ink",
  sold: "bg-turf text-ink",
};

const DATE_WORD: Record<DateState, string> = {
  empty: "",
  fixed: "Martín",
  free: "Libre",
  offered: "Ofrecido",
  pending: "Sofi · seña",
  sold: "Sofi",
};

/** The eight Thursdays of the series: the thread of the whole act. */
function Thursdays({ shown, released }: { shown: number; released: DateState }) {
  return (
    <div className="flex items-stretch gap-4">
      <p className="flex w-[12.5rem] shrink-0 flex-col justify-center leading-tight">
        <span className="flex items-center gap-2 text-[1.2rem] font-semibold">
          <Repeat aria-hidden className="text-ball size-5" /> Jueves 20:00
        </span>
        <span className="text-fog text-[1.05rem]">Cancha 2 · 8 semanas</span>
      </p>
      <ol className="grid flex-1 grid-cols-8 gap-2.5">
        {FIXED.dates.map((date, index) => {
          const state: DateState =
            index === FIXED.released && released !== "fixed"
              ? released
              : index < shown
                ? "fixed"
                : "empty";
          return (
            <li
              key={`${date}${state}`}
              className={cn(
                "flex h-[4.9rem] flex-col items-center justify-center rounded-xl leading-tight",
                state !== "empty" && "tour-pop",
                DATE_STYLE[state],
              )}
            >
              <span className="font-mono text-[1.2rem] font-semibold tabular-nums">{date}</span>
              <span className="text-[1rem] font-medium">{DATE_WORD[state]}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

const SERIES_BEATS = [450, 170, 170, 170, 170, 170, 170, 170];

function Series() {
  return (
    <div className="grid grid-cols-[1.25fr_1fr] items-center gap-16">
      <Headline className="text-[4.2rem]">
        Se carga una vez.
        <br />
        <Accent>Las fechas se reservan solas.</Accent>
      </Headline>
      <div className="bg-court/35 ring-chalk/15 rounded-2xl p-7 ring-1">
        <p className="text-fog text-[1.15rem]">Turno fijo</p>
        <p className="mt-1 text-[2rem] leading-tight font-semibold">{FIXED.who}</p>
        <p className="mt-2 text-[1.3rem] leading-snug">
          Todos los jueves, {FIXED.band}
          <br />
          {FIXED.court}
        </p>
      </div>
    </div>
  );
}

function Release({ beats }: { beats: number }) {
  return (
    <div className="grid grid-cols-[1.25fr_1fr] items-center gap-16">
      <Headline className="text-[4.2rem]">
        Esta semana no viene.
        <br />
        <Accent>Se libera esa fecha y la serie sigue.</Accent>
      </Headline>
      <ul className="flex flex-col gap-4 text-[1.35rem] leading-snug">
        <li className="bg-ink-raised ring-chalk/12 rounded-2xl px-6 py-5 ring-1">
          El encargado cancela <strong className="font-semibold">el 14/01</strong> desde la agenda.
        </li>
        {beats > 1 && (
          <li className="animate-fade-up bg-ink-raised ring-chalk/12 rounded-2xl px-6 py-5 ring-1">
            Las otras <strong className="font-semibold">siete fechas</strong> siguen a nombre de Martín.
          </li>
        )}
      </ul>
    </div>
  );
}

/** The three phones of the waitlist: the same offer lands on all of them at once. */
function Waitlist({
  headline,
  chats,
  typing,
  winner,
}: {
  headline: React.ReactNode;
  chats: readonly (readonly ChatMessage[])[];
  typing: readonly boolean[];
  winner: number | null;
}) {
  return (
    <div className="grid grid-cols-[15.5rem_repeat(3,1fr)] items-center gap-6">
      <Headline className="text-[3rem]">{headline}</Headline>
      {WAITING.map((who, index) => (
        <PhoneFrame
          key={who}
          className={cn(
            "h-[26.5rem] transition-opacity duration-500",
            winner !== null && winner !== index && "opacity-80",
            winner === index && "ring-turf ring-4",
          )}
          title="Distrito Pádel"
          subtitle={`El teléfono de ${who}`}
        >
          <Chat messages={chats[index]} typing={typing[index]} className="text-[1.02rem]" />
        </PhoneFrame>
      ))}
    </div>
  );
}

function Trace() {
  const beats = useBeats([300, 450, 450, 450, 450]);
  return (
    <div className="flex h-full flex-col justify-center gap-7">
      <Headline>
        Queda escrito <Accent>quién hizo cada paso y qué valor había antes.</Accent>
      </Headline>
      <ol className="flex h-[25rem] flex-col gap-3">
        {TRACE.slice(0, beats).map((row) => (
          <li
            key={row.what}
            className="animate-fade-up bg-ink-raised ring-chalk/12 grid h-[4.3rem] grid-cols-[18rem_1fr_24rem] items-center gap-6 rounded-xl px-6 ring-1"
          >
            <span className="leading-tight">
              <span className="block text-[1.2rem] font-semibold">{row.actor}</span>
              <span className="text-fog block text-[1rem]">{row.channel}</span>
            </span>
            <span className="text-[1.25rem] leading-tight">{row.what}</span>
            {row.from ? (
              <span className="flex items-center justify-end gap-3 text-[1.15rem]">
                <span className="text-fog line-through decoration-2">{row.from}</span>
                <ArrowRight aria-label="pasa a" className="text-ball size-5 shrink-0" />
                <span className="font-semibold">{row.to}</span>
              </span>
            ) : (
              <span className="text-fog text-right text-[1.15rem]">Alta</span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

const CLAIM_BEATS = [400, 500, 900, 700, 1200];
const STEP_BEATS: Record<number, number[]> = {
  1: SERIES_BEATS,
  2: [700, 600],
  3: [600],
  4: CLAIM_BEATS,
};
const NO_BEATS: number[] = [];

/** Act 4, iteration 2: a cancelled date of a fijo is offered, sold again and traced. */
export function ActRecovery({ step }: { step: number }) {
  const beats = useBeats(STEP_BEATS[step] ?? NO_BEATS);

  if (step === 0) {
    return (
      <IterationTitle
        number={2}
        name={
          <>
            El turno que <Accent>no se pierde</Accent>
          </>
        }
        requirements={[
          { code: "RF-07", name: "Turnos fijos" },
          { code: "RF-08", name: "Lista de espera" },
          { code: "RF-12", name: "Auditoría" },
        ]}
      >
        Se apoya en la primera: lo que se libera se vuelve a vender con el mismo circuito de seña.
      </IterationTitle>
    );
  }
  if (step === 5) return <Trace />;

  let released: DateState = "fixed";
  if (step === 2 && beats > 0) released = "free";
  if (step === 3) released = beats > 0 ? "offered" : "free";
  if (step === 4) released = beats > 4 ? "sold" : beats > 2 ? "pending" : "offered";

  const offers = WAITING.map((who) => [offerText(who)]);
  // Beats of the claim: Sofi's "sí" → Lauta's → her seña → his refusal → she paid.
  const claimed = [
    [...offers[0], ...FIRST_YES.slice(0, beats > 4 ? 3 : beats > 2 ? 2 : beats > 0 ? 1 : 0)],
    [...offers[1], ...LATE_YES.slice(0, beats > 3 ? 2 : beats > 1 ? 1 : 0)],
    offers[2],
  ];

  return (
    <div className="flex h-full flex-col gap-7 pt-3">
      <Thursdays shown={step === 1 ? beats : FIXED.dates.length} released={released} />
      <div className="flex min-h-0 flex-1 flex-col justify-center">
        {step === 1 && <Series />}
        {step === 2 && <Release beats={beats} />}
        {step === 3 && (
          <Waitlist
            headline={
              <>
                Tres esperaban ese día. <Accent>El aviso les llega a todos.</Accent>
              </>
            }
            chats={beats > 0 ? offers : [[], [], []]}
            typing={[false, false, false]}
            winner={null}
          />
        )}
        {step === 4 && (
          <Waitlist
            headline={
              <>
                Quien contesta primero <Accent>lo toma y lo paga.</Accent>
              </>
            }
            chats={claimed}
            typing={[beats === 1 || beats === 2, beats === 2 || beats === 3, false]}
            winner={beats > 2 ? 0 : null}
          />
        )}
      </div>
      {step === 4 && beats > 4 ? (
        <Lead className="animate-fade-up text-chalk flex items-center gap-3 pb-1">
          <Check aria-hidden className="text-turf size-7" strokeWidth={3} />
          De turno caído a turno vendido, sin que el club llame a nadie.
        </Lead>
      ) : (
        (step === 3 || step === 4) && <span aria-hidden className="h-[2.1rem]" />
      )}
    </div>
  );
}
