"use client";

import { useMemo, useState } from "react";
import { CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { todayKey } from "@/features/agenda/lib/schedule";
import { formatShortDate, lastMonths, type DateRange } from "@/features/reportes/lib/date-range";

type RangeMode = "month" | "custom";

export function DateRangePicker({
  range,
  onChange,
}: {
  range: DateRange;
  onChange: (r: DateRange) => void;
}) {
  const [mode, setMode] = useState<RangeMode>("month");
  const [open, setOpen] = useState(false);
  const months = useMemo(() => lastMonths(12), []);

  const label = useMemo(() => {
    const from = new Date(range.from + "T12:00:00");
    const to = new Date(range.to + "T12:00:00");
    const sameMonth =
      from.getMonth() === to.getMonth() && from.getFullYear() === to.getFullYear();
    if (sameMonth) {
      return from.toLocaleDateString("es-AR", { month: "long", year: "numeric" })
        .replace(/^./, (c) => c.toUpperCase());
    }
    return `${formatShortDate(range.from)} — ${formatShortDate(range.to)}`;
  }, [range]);

  function selectMonth(m: { from: string; to: string }) {
    onChange({ from: m.from, to: m.to });
    setOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        className={cn(
          "inline-flex h-8 items-center gap-2 rounded-lg border px-3 text-sm transition-all duration-200",
          "border-border/80 bg-card/60 backdrop-blur-sm",
          "hover:border-border hover:bg-card/80",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
          open && "border-brand/40 ring-2 ring-brand/15",
        )}
      >
        <CalendarDays className="text-muted-foreground size-3.5" />
        <span className="font-medium">{label}</span>
      </PopoverTrigger>

      <PopoverContent className="w-80 p-0" align="end">
        {/* Mode tabs */}
        <div className="border-b p-1 flex gap-1">
          {(["month", "custom"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={cn(
                "flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                mode === m
                  ? "bg-foreground/10 text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {m === "month" ? "Por mes" : "Rango personalizado"}
            </button>
          ))}
        </div>

        {mode === "month" ? (
          <div className="p-2">
            <div className="grid grid-cols-2 gap-1">
              {months.map((m) => {
                const active = m.from === range.from && m.to === range.to;
                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => selectMonth(m)}
                    className={cn(
                      "rounded-lg px-3 py-2 text-left text-xs transition-colors",
                      active
                        ? "bg-brand/15 text-blue-800 dark:text-brand font-semibold"
                        : "hover:bg-muted/60 text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3 p-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-muted-foreground">Desde</label>
              <input
                type="date"
                value={range.from}
                max={range.to}
                onChange={(e) => onChange({ ...range, from: e.target.value })}
                className={cn(
                  "h-8 w-full rounded-lg border px-2.5 text-sm outline-none",
                  "bg-card/60 border-border/80",
                  "focus:border-brand/40 focus:ring-2 focus:ring-brand/15",
                  "transition-all duration-200",
                )}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-muted-foreground">Hasta</label>
              <input
                type="date"
                value={range.to}
                min={range.from}
                max={todayKey()}
                onChange={(e) => onChange({ ...range, to: e.target.value })}
                className={cn(
                  "h-8 w-full rounded-lg border px-2.5 text-sm outline-none",
                  "bg-card/60 border-border/80",
                  "focus:border-brand/40 focus:ring-2 focus:ring-brand/15",
                  "transition-all duration-200",
                )}
              />
            </div>
            <Button
              size="sm"
              className="w-full"
              onClick={() => setOpen(false)}
            >
              Aplicar
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
