"use client";

import { AlertCircle, Download, Loader2 } from "lucide-react";
import { HBars, TimeChart } from "@/components/charts/charts";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { downloadCsv } from "@/lib/csv";
import { useAuditSummary } from "@/features/auditoria/hooks/use-audit";
import type { AuditCount, AuditSummary } from "@/types/api/audit";

const shortDay = (dateKey: string): string => dateKey.slice(5).split("-").reverse().join("/");
const count = (value: number): string => Math.round(value).toLocaleString("es-AR");

function share(summary: AuditSummary, matches: (row: AuditCount) => boolean): number {
  return summary.byUser.filter(matches).reduce((sum, row) => sum + row.count, 0);
}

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

function download(summary: AuditSummary) {
  downloadCsv(`auditoria_resumen_${summary.from}_${summary.to}.csv`, ["agrupado_por", "valor", "movimientos"], [
    ...summary.byAction.map((row) => ["accion", row.label, row.count]),
    ...summary.byUser.map((row) => ["quien", row.label, row.count]),
    ...summary.byDay.map((row) => ["dia", row.key, row.count]),
  ]);
}

/** What was done in the period, by whom and on which days. */
export function AuditReport({ from, to }: { from: string; to: string }) {
  const query = useAuditSummary(from, to);
  const summary = query.data;

  if (query.isLoading) {
    return (
      <p className="text-muted-foreground flex items-center gap-2 py-16 text-sm">
        <Loader2 className="size-4 animate-spin" />
        Armando el reporte…
      </p>
    );
  }
  if (!summary) {
    return (
      <p className="text-destructive flex items-center gap-2 py-16 text-sm">
        <AlertCircle className="size-4 shrink-0" />
        No pudimos armar el reporte.
        <Button variant="outline" size="sm" onClick={() => void query.refetch()}>
          Reintentar
        </Button>
      </p>
    );
  }

  const people = share(summary, (row) => /\((dueño|personal)\)$/.test(row.key));
  const peoplePct = summary.total > 0 ? Math.round((people / summary.total) * 100) : 0;
  const busiest = summary.byDay.reduce((max, day) => (day.count > max.count ? day : max), summary.byDay[0]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-muted-foreground text-sm">Qué se hizo, quién lo hizo y en qué días.</p>
        <Button variant="outline" size="sm" onClick={() => download(summary)} disabled={summary.total === 0}>
          <Download className="size-4" />
          CSV
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Tile
          label="Movimientos"
          value={count(summary.total)}
          sub={busiest && busiest.count > 0 ? `El día con más: ${shortDay(busiest.key)} (${count(busiest.count)})` : "Sin movimientos"}
        />
        <Tile label="Hechos por personas" value={`${peoplePct}%`} sub={`${count(people)} del dueño o el personal`} />
        <Tile
          label="Ingresos al sistema"
          value={count(summary.sessions.logins)}
          sub={`${count(summary.sessions.logouts)} con cierre de sesión`}
        />
        <Tile label="Intentos fallidos" value={count(summary.sessions.failed)} sub="Ingresos rechazados" />
      </div>

      <Card>
        <CardContent className="p-5">
          <h3 className="mb-4 font-medium">Movimientos por día</h3>
          <TimeChart
            labels={summary.byDay.map((day) => shortDay(day.key))}
            columns={[
              {
                key: "events",
                label: "Movimientos",
                color: "var(--viz-1)",
                values: summary.byDay.map((day) => day.count),
              },
            ]}
            format={count}
            xLabelEvery={Math.max(1, Math.ceil(summary.byDay.length / 10))}
            ariaLabel={`Movimientos por día entre el ${shortDay(summary.from)} y el ${shortDay(summary.to)}`}
          />
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardContent className="p-5">
            <h3 className="mb-4 font-medium">Qué se hizo</h3>
            <HBars
              items={summary.byAction.map((row) => ({ key: row.key, label: row.label, value: row.count }))}
              format={count}
              color="var(--viz-1)"
              ariaLabel="Movimientos por tipo de acción"
            />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <h3 className="mb-4 font-medium">Quién lo hizo</h3>
            <HBars
              items={summary.byUser.map((row) => ({ key: row.key, label: row.label, value: row.count }))}
              format={count}
              color="var(--viz-1)"
              ariaLabel="Movimientos por persona o proceso"
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
