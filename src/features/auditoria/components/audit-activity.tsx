"use client";

import { Fragment, useState } from "react";
import { AlertCircle, ChevronDown, ChevronLeft, ChevronRight, Download, Loader2, Search, SearchX } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { downloadCsv } from "@/lib/csv";
import { cn } from "@/lib/utils";
import { auditService } from "@/services/audit.service";
import { useAuditList, useAuditSummary } from "@/features/auditoria/hooks/use-audit";
import { EntryDetail, entryOrigin } from "@/features/auditoria/components/entry-detail";
import {
  ACTION_LABELS,
  ENTITY_LABELS,
  formatAuditMoment,
  readableChanges,
} from "@/features/auditoria/lib/labels";
import type { AuditEntry, AuditFilters } from "@/types/api/audit";

const PAGE_SIZE = 25;
/** The CSV stops here: a spreadsheet longer than this is not something anyone reads. */
const CSV_MAX_ROWS = 2000;

const ENTITIES = ["Booking", "RecurringBooking", "WaitlistEntry"];
const ACTIONS = ["CREATE", "UPDATE", "STATUS_CHANGE", "DELETE"];
const SESSION_ACTIONS = [
  "LOGIN",
  "LOGOUT",
  "LOGIN_FAILED",
  "PASSWORD_CHANGED",
  "PASSWORD_RESET_REQUESTED",
  "PASSWORD_RESET_COMPLETED",
];

function Filter({
  label,
  value,
  options,
  onChange,
  className,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <div className="flex w-full flex-col gap-1.5 sm:w-auto">
      <span className="text-muted-foreground text-xs font-medium">{label}</span>
      <Select value={value} onValueChange={(v) => onChange(v ?? "")}>
        <SelectTrigger className={cn("w-full sm:w-44", className)} aria-label={label}>
          <SelectValue>
            {(v) => options.find((option) => option.value === v)?.label ?? "Todos"}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="">Todos</SelectItem>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

/**
 * The log itself, newest first. `sessions` narrows it to who came in and out (and who tried);
 * those rows change no data, so they don't open.
 */
export function AuditActivity({ from, to, sessions = false }: { from: string; to: string; sessions?: boolean }) {
  const [entity, setEntity] = useState("");
  const [action, setAction] = useState("");
  const [actor, setActor] = useState("");
  const [typed, setTyped] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  // A new period starts again from its first page.
  const [period, setPeriod] = useState(`${from}|${to}`);
  if (period !== `${from}|${to}`) {
    setPeriod(`${from}|${to}`);
    setPage(1);
  }

  const filters: AuditFilters = {
    entity: sessions ? "Session" : entity,
    action,
    actor,
    search,
    from,
    to,
  };
  const query = useAuditList({ ...filters, page, pageSize: PAGE_SIZE });
  // Who shows up in the period, for the «Quién» filter.
  const people = useAuditSummary(from, to).data?.byUser ?? [];
  const data = query.data;
  const entries = data?.entries ?? [];
  const actions = sessions ? SESSION_ACTIONS : ACTIONS;

  function change(apply: () => void) {
    apply();
    setPage(1);
    setOpenId(null);
  }

  async function exportCsv() {
    setExporting(true);
    try {
      const rows: AuditEntry[] = [];
      for (let next = 1; rows.length < CSV_MAX_ROWS; next += 1) {
        const chunk = await auditService.list({ ...filters, page: next, pageSize: 100 });
        rows.push(...chunk.entries);
        if (next >= chunk.pages) break;
      }
      downloadCsv(
        `auditoria_${sessions ? "sesiones_" : ""}${from}_${to}.csv`,
        ["fecha", "quien", "desde", "elemento", "accion", "detalle", "cambios"],
        rows.map((entry) => [
          formatAuditMoment(entry.createdAt),
          entry.actorLabel,
          entryOrigin(entry),
          ENTITY_LABELS[entry.entity] ?? entry.entity,
          ACTION_LABELS[entry.action] ?? entry.action,
          entry.summary,
          readableChanges(entry.changes)
            .map((c) => `${c.label}: ${c.from} → ${c.to}`)
            .join(" | "),
        ]),
      );
    } catch {
      toast.error("No pudimos armar el archivo. Probá de nuevo.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3" data-help="auditoria-filtros">
        {!sessions && (
          <Filter
            label="Elemento"
            value={entity}
            options={ENTITIES.map((value) => ({ value, label: ENTITY_LABELS[value] }))}
            onChange={(v) => change(() => setEntity(v))}
          />
        )}
        <Filter
          label="Qué pasó"
          value={action}
          options={actions.map((value) => ({ value, label: ACTION_LABELS[value] }))}
          onChange={(v) => change(() => setAction(v))}
        />
        <Filter
          label="Quién"
          value={actor}
          options={people.map((person) => ({ value: person.key, label: person.label }))}
          onChange={(v) => change(() => setActor(v))}
          className="sm:w-56"
        />
        <form
          className="flex min-w-52 flex-1 flex-col gap-1.5"
          onSubmit={(event) => {
            event.preventDefault();
            change(() => setSearch(typed.trim()));
          }}
        >
          <label htmlFor={`audit-search-${sessions}`} className="text-muted-foreground text-xs font-medium">
            Buscar
          </label>
          <div className="relative">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
            <Input
              id={`audit-search-${sessions}`}
              value={typed}
              maxLength={80}
              onChange={(event) => {
                setTyped(event.target.value);
                if (event.target.value === "") change(() => setSearch(""));
              }}
              placeholder={sessions ? "Nombre o email, y Enter" : "Nombre del jugador, y Enter"}
              className="pl-8"
            />
          </div>
        </form>
        <Button variant="outline" size="sm" onClick={() => void exportCsv()} disabled={exporting || !data?.total}>
          {exporting ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
          CSV
        </Button>
      </div>

      {query.isLoading ? (
        <p className="text-muted-foreground flex items-center gap-2 py-16 text-sm">
          <Loader2 className="size-4 animate-spin" />
          Buscando movimientos…
        </p>
      ) : query.isError ? (
        <p className="text-destructive flex items-center gap-2 py-16 text-sm">
          <AlertCircle className="size-4 shrink-0" />
          No pudimos traer la auditoría.
          <Button variant="outline" size="sm" onClick={() => void query.refetch()}>
            Reintentar
          </Button>
        </p>
      ) : entries.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="Sin movimientos"
          description="No hay movimientos con esos filtros en este período."
        />
      ) : (
        <>
          <div className={cn("relative overflow-x-auto rounded-xl border transition-opacity", query.isPlaceholderData && "opacity-60")}>
            <table className="w-full text-sm" data-help="auditoria-lista">
              <thead className="bg-muted/50 text-muted-foreground text-xs">
                <tr>
                  <th scope="col" className="hidden px-3 py-2 text-left font-medium sm:table-cell">Cuándo</th>
                  <th scope="col" className="hidden px-3 py-2 text-left font-medium sm:table-cell">Quién</th>
                  <th scope="col" className="px-3 py-2 text-left font-medium">Qué pasó</th>
                  <th scope="col" className="hidden px-3 py-2 text-left font-medium lg:table-cell">Desde</th>
                  <th scope="col" className="w-10 px-3 py-2">
                    <span className="sr-only">Detalle</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => {
                  const open = openId === entry.id;
                  return (
                    <Fragment key={entry.id}>
                      <tr
                        className={cn("hover:bg-muted/20 border-t align-top transition-colors", !sessions && "cursor-pointer")}
                        onClick={sessions ? undefined : () => setOpenId(open ? null : entry.id)}
                      >
                        <td className="text-muted-foreground hidden px-3 py-2.5 text-xs whitespace-nowrap tabular-nums sm:table-cell">
                          {formatAuditMoment(entry.createdAt)}
                        </td>
                        <td className="hidden px-3 py-2.5 whitespace-nowrap sm:table-cell">{entry.actorLabel}</td>
                        <td className="px-3 py-2.5 sm:min-w-64">
                          {/* On a phone the who and the when travel with the what: no sideways scroll. */}
                          <p className="text-muted-foreground mb-0.5 text-xs sm:hidden">
                            {entry.actorLabel} · {formatAuditMoment(entry.createdAt)}
                          </p>
                          <p className="leading-snug">{entry.summary}</p>
                          <p
                            className={cn(
                              "mt-0.5 text-xs",
                              entry.action === "LOGIN_FAILED" ? "text-destructive" : "text-muted-foreground",
                            )}
                          >
                            {ENTITY_LABELS[entry.entity] ?? entry.entity} · {ACTION_LABELS[entry.action] ?? entry.action}
                          </p>
                        </td>
                        <td className="text-muted-foreground hidden px-3 py-2.5 text-xs whitespace-nowrap lg:table-cell">
                          {entryOrigin(entry)}
                        </td>
                        <td className="px-2 py-1.5">
                          {!sessions && (
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-expanded={open}
                              aria-label={open ? "Ocultar el detalle" : "Ver qué cambió"}
                              onClick={(event) => {
                                event.stopPropagation();
                                setOpenId(open ? null : entry.id);
                              }}
                            >
                              <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
                            </Button>
                          )}
                        </td>
                      </tr>
                      {open && (
                        <tr className="bg-muted/20">
                          <td colSpan={5} className="px-3 pt-1 pb-4 sm:pl-8">
                            <div className="max-w-2xl">
                              <EntryDetail entry={entry} />
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-muted-foreground text-xs tabular-nums">
              {data?.total.toLocaleString("es-AR")} {data?.total === 1 ? "movimiento" : "movimientos"} · página{" "}
              {data?.page} de {data?.pages}
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                <ChevronLeft className="size-4" />
                Anterior
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= (data?.pages ?? 1)}
                onClick={() => setPage(page + 1)}
              >
                Siguiente
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
