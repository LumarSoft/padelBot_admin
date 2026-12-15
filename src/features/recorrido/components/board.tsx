import { cn } from "@/lib/utils";
import {
  BANDS,
  COURTS,
  cellKey,
  type Board as BoardState,
  type Cell,
  type CellState,
} from "@/features/recorrido/lib/story";

/** One look per state, everywhere in the tour. Color never travels alone: it has its word. */
const CELL_STYLE: Record<CellState, string> = {
  taken: "bg-chalk/8 text-fog",
  closed: "text-chalk/55",
  free: "border-2 border-dashed border-chalk/45 text-chalk",
  offered: "border-2 border-ball text-ball",
  asked: "border-2 border-ball text-ball tour-ask",
  lost: "bg-marker/20 border-2 border-marker text-[oklch(0.84_0.1_28)]",
  pending: "bg-ball text-ink",
  confirmed: "bg-turf text-ink",
};

const CELL_WORD: Record<CellState, string> = {
  taken: "",
  closed: "Cerrada",
  free: "Libre",
  offered: "Libre",
  asked: "Lo piden",
  lost: "Sin vender",
  pending: "Espera la seña",
  confirmed: "Confirmada",
};

export function BoardCell({ cell, className }: { cell: Cell; className?: string }) {
  const word = CELL_WORD[cell.state];
  return (
    <div
      key={`${cell.state}${cell.who ?? ""}`}
      className={cn(
        "flex flex-col items-center justify-center rounded-xl px-2 text-center leading-tight",
        cell.state !== "taken" && cell.state !== "closed" && "tour-pop",
        CELL_STYLE[cell.state],
        className,
      )}
    >
      {cell.who && <span className="text-[1.15rem] font-semibold">{cell.who}</span>}
      {word && (
        <span className={cn(cell.who ? "text-[0.95rem] font-medium" : "text-[1.15rem] font-semibold")}>
          {word}
        </span>
      )}
    </div>
  );
}

/** The club's day: courts across, hours down. The same object through the whole tour. */
export function Board({ board, day }: { board: BoardState; day: string }) {
  return (
    <div className="bg-ink-raised ring-chalk/12 rounded-2xl p-5 ring-1">
      <div className="grid grid-cols-[4.5rem_repeat(4,1fr)] gap-2">
        <p className="text-fog self-end pb-1 text-[1rem] leading-tight">{day}</p>
        {COURTS.map((court) => (
          <p key={court.id} className="pb-1 text-center leading-tight">
            <span className="block text-[1.15rem] font-semibold">{court.name}</span>
            <span className="text-fog block text-[0.95rem]">{court.kind}</span>
          </p>
        ))}
        {BANDS.map((band) => (
          <div key={band} className="contents">
            <p className="flex items-center font-mono text-[1.15rem] font-semibold tabular-nums">{band}</p>
            {COURTS.map((court) => (
              <BoardCell
                key={court.id}
                cell={board[cellKey(court.id, band)]}
                className="h-[4.3rem]"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
