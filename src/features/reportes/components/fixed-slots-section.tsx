"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, Download, Loader2 } from "lucide-react";
import { Legend, TimeChart } from "@/components/charts/charts";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { downloadCsv } from "@/lib/csv";
import { formatPrice } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";
import { statsService } from "@/services/stats.service";
import { DateRangePicker } from "@/features/reportes/components/date-range-picker";
import { formatShortDate, lastDays, type DateRange } from "@/features/reportes/lib/date-range";
import type { FixedSlotsReport } from "@/types/api/stats";

const WEEKDAYS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

/** Fixed order and color: what the fijo used, what was sold again, what stayed empty. */
const SERIES = [
  { key: "kept" as const, label: "Jugadas por el fijo", color: "var(--viz-1)" },
  { key: "recovered" as const, label: "Liberadas y vendidas de nuevo", color: "var(--viz-3)" },
  { key: "lost" as const, label: "Liberadas sin vender", color: "var(--viz-2)" },
];

const dates = (value: number): string => `${value} ${value === 1 ? "fecha" : "fechas"}`;
const pct = (part: number, whole: number): number => (whole > 0 ? Math.round((part / whole) * 100) : 0);

function Tile({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-muted-foreground text-xs">{label}</p>
        <p className="mt-1.5 text-2xl font-semibold">{value}</p>
        <p className="text-muted-foreground mt-1 text-xs">{sub}</p>
      </CardContent>
    </Card>
  );
}

function download(report: FixedSlotsReport) {
  downloadCsv(
    `turnos_fijos_${report.fromDateKey}_${report.toDateKey}.csv`,
    ["titular", "dia", "horario", "cancha", "fechas", "jugadas", "liberadas", "vendidas_de_nuevo", "sin_vender_ars"],
    report.series.map((row) => [
      row.playerName,
      WEEKDAYS[row.weekday],
      row.bandStart,
      row.courtName,
      row.generated,
      row.kept,
      row.released,
      row.recovered,
      (row.lostCents / 100).toFixed(2),
    ]),
  );
}

/**
 * Turnos fijos y recupero: how many dates the fijos played, how many they gave back, and how
 * many of those courts were sold again instead of staying empty — with the waitlist's share.
 */
export function FixedSlotsSection() {
  const [range, setRange] = useState<DateRange>(() => lastDays(56));
  const query = useQuery({
    queryKey: queryKeys.stats.fixedSlots(range.from, range.to),
    queryFn: () => statsService.getFixedSlots(range.from, range.to),
  });
  const report = query.data;
  const totals = report?.totals;

  return (
    <section className="flex flex-col gap-5" data-help="reportes-fijos">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">Turnos fijos y recupero</h2>
          <p className="text-muted-foreground text-sm">
            Las fechas que los fijos jugaron, las que liberaron y cuántas de esas se volvieron a vender.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <DateRangePicker range={range} onChange={setRange} />
          <Button
            variant="outline"
            size="sm"
            disabled={!report || report.series.length === 0}
            onClick={() => report && download(report)}
          >
            <Download className="size-4" />
            CSV
          </Button>
        </div>
      </div>

      {query.isLoading ? (
        <p className="text-muted-foreground flex items-center gap-2 py-10 text-sm">
          <Loader2 className="size-4 animate-spin" />
          Calculando turnos fijos…
        </p>
      ) : !report || !totals ? (
        <p className="text-destructive flex items-center gap-2 py-10 text-sm">
          <AlertCircle className="size-4 shrink-0" />
          No pudimos calcular los turnos fijos.
          <Button variant="outline" size="sm" onClick={() => void query.refetch()}>
            Reintentar
          </Button>
        </p>
      ) : totals.generated === 0 ? (
        <p className="text-muted-foreground flex items-center gap-2 rounded-xl border border-dashed p-6 text-sm">
          <AlertCircle className="size-4 shrink-0" />
          No hay fechas de turnos fijos en este período.
        </p>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Tile
              label="Fechas de turnos fijos"
              value={String(totals.generated)}
              sub={`${totals.kept} jugadas o por jugar · ${totals.noShows} con ausencia`}
            />
            <Tile
              label="Fechas liberadas"
              value={String(totals.released)}
              sub={`${pct(totals.released, totals.generated)}% del total`}
            />
            <Tile
              label="Vendidas de nuevo"
              value={`${pct(totals.recovered, totals.released)}%`}
              sub={`${totals.recovered} de ${totals.released} · ${totals.recoveredByWaitlist} por la lista de espera`}
            />
            <Tile
              label="Precio recuperado"
              value={formatPrice(totals.recoveredCents)}
              sub={`${formatPrice(totals.lostCents)} quedaron sin vender`}
            />
          </div>

          <Card>
            <CardContent className="p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-medium">Fechas por semana</h3>
                <Legend items={SERIES.map(({ label, color }) => ({ label, color }))} />
              </div>
              <TimeChart
                labels={report.weeks.map((week) => formatShortDate(week.weekKey))}
                columns={SERIES.map(({ key, label, color }) => ({
                  key,
                  label,
                  color,
                  values: report.weeks.map((week) => week[key]),
                }))}
                format={dates}
                axisFormat={(value) => String(value)}
                xLabelEvery={Math.max(1, Math.ceil(report.weeks.length / 12))}
                ariaLabel="Fechas de turnos fijos por semana: jugadas, vendidas de nuevo y sin vender"
              />
            </CardContent>
          </Card>

          <div
            className="focus-visible:ring-ring/50 relative overflow-x-auto rounded-xl border outline-none focus-visible:ring-[3px]"
            role="region"
            aria-label="Detalle por turno fijo"
            tabIndex={0}
          >
            <table className="w-full text-sm">
              <caption className="sr-only">Detalle por turno fijo</caption>
              <thead className="bg-muted/50 text-muted-foreground text-xs">
                <tr>
                  <th scope="col" className="px-3 py-2 text-left font-medium">Titular</th>
                  <th scope="col" className="px-3 py-2 text-left font-medium">Turno</th>
                  <th scope="col" className="px-3 py-2 text-right font-medium">Fechas</th>
                  <th scope="col" className="px-3 py-2 text-right font-medium">Liberadas</th>
                  <th scope="col" className="px-3 py-2 text-right font-medium">Vendidas de nuevo</th>
                  <th scope="col" className="px-3 py-2 text-right font-medium">Sin vender</th>
                </tr>
              </thead>
              <tbody>
                {report.series.map((row) => (
                  <tr key={row.recurringBookingId} className="hover:bg-muted/20 border-t transition-colors">
                    <td className="px-3 py-2 font-medium">{row.playerName}</td>
                    <td className="text-muted-foreground px-3 py-2 whitespace-nowrap">
                      {WEEKDAYS[row.weekday]} {row.bandStart} · {row.courtName}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">{row.generated}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{row.released || "—"}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{row.recovered || "—"}</td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      {row.lostCents > 0 ? formatPrice(row.lostCents) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
