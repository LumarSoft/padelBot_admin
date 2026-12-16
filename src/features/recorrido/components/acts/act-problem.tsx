"use client";

import { cn } from "@/lib/utils";
import { Board } from "@/features/recorrido/components/board";
import { Initial, PhoneFrame } from "@/features/recorrido/components/phone";
import { Accent, Headline, Lead } from "@/features/recorrido/components/stage-ui";
import { useBeats } from "@/features/recorrido/components/tour-context";
import {
  BASE_BOARD,
  GAVE_UP,
  UNANSWERED,
  cellKey,
  type Board as BoardState,
} from "@/features/recorrido/lib/story";

/** Every message waits a moment on the board before its court goes unsold. */
const BEATS = UNANSWERED.flatMap((_, index) => [index === 0 ? 500 : 700, 900]);

function Opening() {
  return (
    <div className="relative flex h-full flex-col items-center justify-center text-center">
      <p
        aria-hidden
        className="font-display from-chalk to-chalk/45 animate-fade-up bg-linear-to-b bg-clip-text text-[23rem] leading-[0.8] font-black tracking-[-0.03em] text-transparent tabular-nums"
      >
        21:30
      </p>
      <Headline className="mt-9 text-[3.6rem]">
        Martes. <Accent>El mostrador ya cerró.</Accent>
      </Headline>
      <Lead className="mt-4 text-[1.6rem]">Los jugadores, no: escriben por WhatsApp.</Lead>
    </div>
  );
}

/** Act 1: nobody answers, and the 21:30 band of tomorrow goes unsold. */
export function ActProblem({ step }: { step: number }) {
  const beats = useBeats(step === 1 ? BEATS : step === 2 ? [300] : []);
  if (step === 0) return <Opening />;

  const arrived = step === 1 ? Math.ceil(beats / 2) : UNANSWERED.length;
  const lost = step === 1 ? Math.floor(beats / 2) : UNANSWERED.length;
  const ended = step === 2 && beats > 0;

  const board: BoardState = { ...BASE_BOARD };
  UNANSWERED.slice(0, arrived).forEach((message, index) => {
    board[cellKey(message.court, "21:30")] = { state: index < lost ? "lost" : "asked" };
  });
  const chats = UNANSWERED.slice(0, arrived).map((message) =>
    ended && message.who === GAVE_UP.who ? GAVE_UP : message,
  );

  return (
    <div className="grid h-full grid-cols-[23rem_1fr] items-center gap-12">
      <PhoneFrame
        className="h-[33rem]"
        title="WhatsApp del club"
        subtitle={arrived === 0 ? "Martes, 21:30" : `${arrived} sin responder`}
      >
        <ul className="flex-1 bg-white">
          {chats.map((chat) => (
            <li
              key={`${chat.who}${chat.at}`}
              className={cn(
                "animate-fade-up flex items-center gap-3 border-b border-black/8 px-4 py-4",
                chat === GAVE_UP && "bg-[#fdebe8]",
              )}
            >
              <Initial name={chat.who} className="size-12 text-[1.2rem]" />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between">
                  <span className="text-[1.15rem] font-semibold">{chat.who}</span>
                  <span className="text-[0.95rem] font-medium text-[#00705a]">{chat.at}</span>
                </span>
                <span className="block text-[1.05rem] leading-snug text-[#3b4a54]">{chat.text}</span>
              </span>
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#00705a] text-[0.9rem] font-semibold text-white">
                {chat === GAVE_UP ? 2 : 1}
              </span>
            </li>
          ))}
        </ul>
      </PhoneFrame>

      <div className="flex flex-col gap-7">
        <Headline>
          {step === 1 ? (
            <>
              Cada mensaje sin respuesta <Accent>es un turno sin vender.</Accent>
            </>
          ) : (
            <>
              Cuatro pedidos, cero ventas. <Accent>Y había lugar.</Accent>
            </>
          )}
        </Headline>
        <Board board={board} day="mié 23/12" />
      </div>
    </div>
  );
}
