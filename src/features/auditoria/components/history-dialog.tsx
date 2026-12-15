"use client";

import { useState } from "react";
import { AlertCircle, History, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import { useAuditTimeline } from "@/features/auditoria/hooks/use-audit";
import { EntryDetail, entryOrigin } from "@/features/auditoria/components/entry-detail";
import { ACTION_LABELS, formatAuditMoment } from "@/features/auditoria/lib/labels";
import type { AuditEntity } from "@/types/api/audit";

/**
 * The life of one element, from its original state to the current one: who did each thing,
 * when, from where, and the value there was before.
 */
export function HistoryDialog({
  entity,
  entityId,
  title,
  open,
  onOpenChange,
}: {
  entity: AuditEntity;
  entityId: string;
  title: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const query = useAuditTimeline(entity, entityId, open);
  const entries = query.data?.entries ?? [];
  // The log started after some bookings existed: their first entry isn't their birth.
  const startsLate = entries.length > 0 && entries[0].action !== "CREATE";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Historial {/^el /.test(title) ? `d${title}` : `de ${title}`}</DialogTitle>
          <DialogDescription>
            Del estado original al actual: quién hizo cada cambio, cuándo y qué valor había antes.
          </DialogDescription>
        </DialogHeader>

        {query.isLoading ? (
          <p className="text-muted-foreground flex items-center gap-2 py-8 text-sm">
            <Loader2 className="size-4 animate-spin" />
            Buscando el historial…
          </p>
        ) : query.isError ? (
          <p className="text-destructive flex items-center gap-2 py-8 text-sm">
            <AlertCircle className="size-4 shrink-0" />
            No pudimos traer el historial. Cerrá y volvé a abrirlo.
          </p>
        ) : entries.length === 0 ? (
          <p className="text-muted-foreground py-8 text-sm">
            No hay movimientos registrados: se creó antes de que existiera la auditoría.
          </p>
        ) : (
          <>
            {startsLate && (
              <p className="text-muted-foreground text-xs">
                Se creó antes de que existiera la auditoría: el historial empieza en el primer cambio
                registrado.
              </p>
            )}
            <ol className="flex flex-col">
              {entries.map((entry, index) => (
                <li key={entry.id} className="relative flex gap-3 pb-5 last:pb-0">
                  {index < entries.length - 1 && (
                    <span className="bg-border absolute top-4 bottom-0 left-[5px] w-px" aria-hidden />
                  )}
                  <span
                    aria-hidden
                    className={cn(
                      "mt-1 size-[11px] shrink-0 rounded-full border-2",
                      index === entries.length - 1 ? "border-brand bg-brand" : "border-brand bg-card",
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-snug font-medium">{entry.summary}</p>
                    <p className="text-muted-foreground mt-0.5 text-xs">
                      {ACTION_LABELS[entry.action] ?? entry.action} · {entry.actorLabel} ·{" "}
                      {formatAuditMoment(entry.createdAt)} · {entryOrigin(entry)}
                    </p>
                    <div className="bg-muted/40 mt-2 rounded-lg px-3 py-2">
                      <EntryDetail entry={entry} />
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

/** "Historial" — the owner's shortcut to the audit of what they are looking at. */
export function HistoryButton({
  entity,
  entityId,
  title,
  className,
  size = "sm",
}: {
  entity: AuditEntity;
  entityId: string;
  title: string;
  className?: string;
  size?: "sm" | "default";
}) {
  const role = useAuthStore((state) => state.user?.role);
  const [open, setOpen] = useState(false);
  // The API refuses the audit to the staff; don't offer them a button that fails.
  if (role !== "owner") return null;

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size={size}
        onClick={() => setOpen(true)}
        className={className}
        data-help="ver-historial"
      >
        <History className="size-3.5" />
        Historial
      </Button>
      <HistoryDialog entity={entity} entityId={entityId} title={title} open={open} onOpenChange={setOpen} />
    </>
  );
}
