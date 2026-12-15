import { cn } from "@/lib/utils";

export type BookingStage = "free" | "pending" | "confirmed";

const STAGES: { id: BookingStage; label: string; active: string }[] = [
  { id: "free", label: "Disponible", active: "bg-chalk text-ink" },
  { id: "pending", label: "Esperando la seña", active: "bg-ball text-ink" },
  { id: "confirmed", label: "Confirmada", active: "bg-turf text-ink" },
];

const MOVES = ["el jugador confirma", "llega la seña exacta"];

/** The booking's life, always in the same place while iteration 1 is told. */
export function StateLine({
  stage,
  returning = false,
}: {
  stage: BookingStage;
  /** Lights the way back: the 30 minutes ran out. */
  returning?: boolean;
}) {
  const current = STAGES.findIndex((item) => item.id === stage);

  return (
    <div className="relative pb-9">
      <ol className="grid grid-cols-[15rem_1fr_15rem_1fr_15rem] items-center">
        {STAGES.map((item, index) => (
          <li key={item.id} className="contents">
            {index > 0 && (
              <span className="relative flex flex-col items-center px-3">
                <span
                  className={cn(
                    "pb-1.5 text-[1.05rem] transition-colors duration-500",
                    index <= current ? "text-chalk" : "text-fog/80",
                  )}
                >
                  {MOVES[index - 1]}
                </span>
                <span className="bg-chalk/20 relative h-[3px] w-full overflow-hidden rounded-full">
                  <span
                    className={cn(
                      "absolute inset-0 origin-left rounded-full transition-transform duration-700 ease-fluid",
                      index === 1 ? "bg-ball" : "bg-turf",
                      index <= current ? "scale-x-100" : "scale-x-0",
                    )}
                  />
                </span>
                <span aria-hidden className="h-[1.6rem]" />
              </span>
            )}
            <span
              aria-current={index === current ? "step" : undefined}
              className={cn(
                "rounded-full py-3 text-center text-[1.3rem] font-semibold transition-colors duration-500",
                index === current ? item.active : "ring-chalk/25 text-fog ring-2 ring-inset",
              )}
            >
              {item.label}
            </span>
          </li>
        ))}
      </ol>
      {/* The way back, from «Esperando la seña» to «Disponible». */}
      <div
        className={cn(
          "absolute bottom-0 left-[7.5rem] flex h-8 w-[calc(50%-7.5rem)] items-end justify-center rounded-b-2xl border-x-2 border-b-2 transition-colors duration-500",
          returning ? "border-marker text-[oklch(0.84_0.1_28)]" : "border-chalk/15 text-fog/80",
        )}
      >
        <span className="bg-ink translate-y-1/2 px-3 text-[1.05rem] font-medium">
          30 minutos sin pagar
        </span>
      </div>
    </div>
  );
}
