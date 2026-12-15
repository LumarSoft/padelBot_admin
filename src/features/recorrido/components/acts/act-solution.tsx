"use client";

import { Board } from "@/features/recorrido/components/board";
import { Chat, PhoneFrame } from "@/features/recorrido/components/phone";
import { Accent, Headline } from "@/features/recorrido/components/stage-ui";
import { useBeats } from "@/features/recorrido/components/tour-context";
import {
  BASE_BOARD,
  BOOKING_CHAT,
  COURTS,
  cellKey,
  type Board as BoardState,
} from "@/features/recorrido/lib/story";

const DELAYS = BOOKING_CHAT.map((messages) =>
  messages.map((message) => (message.from === "player" ? 450 : 950)),
);

const MARCE = cellKey("c1", "21:30");

const HEADLINES = [
  <>
    La misma noche. <Accent>Ahora contesta el bot.</Accent>
  </>,
  <>
    Ofrece <Accent>solo lo que está libre,</Accent> con su precio.
  </>,
  <>
    Retiene el turno <Accent>y pide la seña.</Accent>
  </>,
  <>
    Reserva cobrada. <Accent>Nadie del club tocó el teléfono.</Accent>
  </>,
];

/** Act 2: the same question of act 1, with the bot answering and the board reacting. */
export function ActSolution({ step }: { step: number }) {
  const beats = useBeats(DELAYS[step]);
  const current = BOOKING_CHAT[step];
  const messages = [...BOOKING_CHAT.slice(0, step).flat(), ...current.slice(0, beats)];
  const typing = current[beats]?.from === "bot";

  const done = beats === current.length;

  // The board changes with the bot's message, not with the presenter's key.
  const board: BoardState = { ...BASE_BOARD };
  if ((step === 1 && done) || (step === 2 && beats === 0)) {
    COURTS.forEach((court) => (board[cellKey(court.id, "21:30")] = { state: "offered" }));
  } else if (step === 2) {
    board[MARCE] = done ? { state: "pending", who: "Marce" } : { state: "asked" };
  } else if (step === 3) {
    board[MARCE] = { state: done ? "confirmed" : "pending", who: "Marce" };
  }

  return (
    <div className="grid h-full grid-cols-[23rem_1fr] items-center gap-12">
      <PhoneFrame className="h-[35.5rem]" title="Distrito Pádel" subtitle="El teléfono de Marce">
        <Chat messages={messages} typing={typing} />
      </PhoneFrame>
      <div className="flex flex-col gap-7">
        <Headline>{HEADLINES[step]}</Headline>
        <Board board={board} day="mié 23/12" />
      </div>
    </div>
  );
}
