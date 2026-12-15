"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  CalendarClock,
  Check,
  Copy,
  FileCheck2,
  Hourglass,
  IdCard,
  Loader2,
  Lock,
  NotebookPen,
  Phone,
  RotateCcw,
  ShoppingBasket,
  Trash2,
  User,
  Wallet,
  X,
} from "lucide-react";
import { HistoryButton } from "@/features/auditoria/components/history-dialog";
import { AddProductsDialog } from "@/features/productos/components/add-products-dialog";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { formatPrice, formatPriceExact, formatTimeRange } from "@/lib/format";
import { paidDepositCents } from "@/lib/booking-account";
import { waLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { ApiError } from "@/lib/api/api-error";
import { slotsService } from "@/services/slots.service";
import { buildSlotDateTimes, type ScheduleBand } from "@/features/agenda/lib/schedule";
import {
  useCreateBooking,
  useCancelBooking,
  useConfirmPayment,
  useRejectPayment,
} from "@/features/reservas/hooks/use-bookings";
import { useCreateSlot, useUpdateSlot, useDeleteSlot } from "@/features/turnos/hooks/use-slots";
import { useTransferConfig } from "@/features/configuracion/hooks/use-transfer-config";
import { FixedAttendanceBlock } from "@/features/agenda/components/fixed-attendance";
import { StatusWhy } from "@/features/help/components/status-why";
import type { Slot } from "@/types/api/turnos";
import type { Booking } from "@/types/api/bookings";

// ── Shared bits ───────────────────────────────────────────────────────────────

function initials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("") || "?"
  );
}

/** Minutes-granular countdown for a pending payment window. */
function timeLeft(iso: string | null): { label: string; expired: boolean } | null {
  if (!iso) return null;
  const diff = new Date(iso).getTime() - Date.now();
  if (diff <= 0) return { label: "Venció", expired: true };
  const mins = Math.ceil(diff / 60_000);
  if (mins < 60) return { label: `Vence en ${mins} min`, expired: false };
  return { label: `Vence en ${Math.ceil(mins / 60)} h`, expired: false };
}

/** Card header: a colored avatar/icon disc + title + subtitle. Gives each popover a clear identity. */
function CardHeader({
  disc,
  tone,
  title,
  subtitle,
  badge,
  meta,
}: {
  disc: React.ReactNode;
  tone: "brand" | "amber" | "muted" | "emerald";
  title: string;
  subtitle: React.ReactNode;
  badge?: React.ReactNode;
  /** Right-aligned slot (e.g. a price chip). */
  meta?: React.ReactNode;
}) {
  const toneClass = {
    brand: "bg-brand/15 text-blue-800 dark:text-brand",
    amber: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
    muted: "bg-muted text-muted-foreground",
    emerald: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  }[tone];

  return (
    <header className="flex items-start gap-2.5">
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
          toneClass,
        )}
      >
        {disc}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <p className="font-heading truncate text-sm font-semibold">{title}</p>
          {badge}
        </div>
        <p className="text-muted-foreground truncate text-xs">{subtitle}</p>
      </div>
      {meta}
    </header>
  );
}

/** Small "copy to clipboard" button with a transient check state. */
function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("No se pudo copiar");
    }
  }
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={handleCopy}
      className="text-muted-foreground hover:text-foreground h-7 gap-1.5 px-2 text-xs"
    >
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      {copied ? "Copiado" : label}
    </Button>
  );
}

function WhatsAppLink({ phone }: { phone: string }) {
  return (
    <a
      href={waLink(phone)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-[#25D366] px-3 text-xs font-medium text-white transition-opacity hover:opacity-90"
    >
      <WhatsAppIcon className="size-3.5" />
      WhatsApp
    </a>
  );
}

function RoleBadge({ booking, isBot }: { booking: Booking; isBot: boolean }) {
  if (booking.recurringBookingId) {
    return (
      <span className="bg-brand/10 text-brand rounded px-1.5 py-0.5 text-[10px] font-medium">Fijo</span>
    );
  }
  return (
    <span className="bg-muted text-muted-foreground rounded px-1.5 py-0.5 text-[10px] font-medium">
      {isBot ? "Vía bot" : "Panel"}
    </span>
  );
}

// ── Reserve / free cell ───────────────────────────────────────────────────────

interface ReserveCellProps {
  slot?: Slot;
  courtId: string;
  courtName: string;
  /** Court default price, used when the slot does not exist yet. */
  priceCents: number;
  dayKey: string;
  band: ScheduleBand;
  /** True when this band was just freed by a cancellation. */
  freed?: boolean;
  /** The cancellation was a fijo saying they don't come: only this date is free. */
  fijoDeclined?: boolean;
  onDone: () => void;
}

/**
 * Body for a free cell — whether the slot already exists (AVAILABLE), was just freed by a
 * cancellation, or has to be materialized on the fly at the court's price. Reserve with
 * name + optional phone, or block the slot.
 */
export function ReserveCellForm({
  slot,
  courtId,
  courtName,
  priceCents,
  dayKey,
  band,
  freed = false,
  fijoDeclined = false,
  onDone,
}: ReserveCellProps) {
  const [playerName, setPlayerName] = useState("");
  const [playerPhone, setPlayerPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [creatingSlot, setCreatingSlot] = useState(false);

  const createBooking = useCreateBooking();
  const updateSlot = useUpdateSlot();
  const createSlot = useCreateSlot();

  const effectivePrice = slot?.priceCents ?? priceCents;
  const busy = creatingSlot || createBooking.isPending || updateSlot.isPending || createSlot.isPending;

  async function ensureSlotId(): Promise<string | null> {
    if (slot) return slot.id;
    const { startsAt, endsAt } = buildSlotDateTimes(dayKey, band);
    try {
      setCreatingSlot(true);
      const created = await slotsService.create({ courtId, startsAt, endsAt, priceCents });
      return created.id;
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "No se pudo crear el turno");
      return null;
    } finally {
      setCreatingSlot(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!playerName.trim()) return;
    const slotId = await ensureSlotId();
    if (!slotId) return;
    createBooking.mutate(
      {
        slotId,
        playerName: playerName.trim(),
        playerPhone: playerPhone.trim() || undefined,
        notes: notes.trim() || undefined,
      },
      { onSuccess: onDone },
    );
  }

  function handleBlock() {
    if (slot) {
      updateSlot.mutate({ id: slot.id, body: { status: "BLOCKED" } }, { onSuccess: onDone });
      return;
    }
    const { startsAt, endsAt } = buildSlotDateTimes(dayKey, band);
    createSlot.mutate(
      { courtId, startsAt, endsAt, priceCents, status: "BLOCKED" },
      { onSuccess: onDone },
    );
  }

  const timeText = slot ? formatTimeRange(slot.startsAt, slot.endsAt) : `${band.start} – ${band.end}`;
  const reserving = creatingSlot || createBooking.isPending;

  return (
    <form onSubmit={handleSubmit} className="stagger-children flex flex-col gap-3" data-help="reserva-form">
      <CardHeader
        tone={freed ? "emerald" : "brand"}
        disc={freed ? <RotateCcw className="size-4" /> : <CalendarClock className="size-4" />}
        title={courtName}
        subtitle={timeText}
        badge={
          freed ? (
            <>
              <span className="shrink-0 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
                {fijoDeclined ? "Fijo no viene" : "Liberado"}
              </span>
              <StatusWhy entry={fijoDeclined ? "fijo-no-viene-estado" : "liberado"} />
            </>
          ) : undefined
        }
        meta={
          <span className="bg-brand/10 text-brand ring-brand/15 shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ring-1">
            {formatPrice(effectivePrice)}
          </span>
        }
      />

      {freed && (
        <p className="text-muted-foreground -mt-1 text-xs">
          {fijoDeclined
            ? "El fijo avisó que no viene: la cancha quedó libre solo esta fecha."
            : "Se canceló una reserva en esta franja. Ya está libre para reasignar."}
        </p>
      )}

      <div className="flex flex-col gap-2">
        <Label htmlFor="cell-name">Jugador</Label>
        <div className="relative">
          <User className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
          <Input
            id="cell-name"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="Juan Pérez"
            maxLength={100}
            autoFocus
            autoComplete="off"
            disabled={busy}
            className="pl-8"
          />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="cell-phone">
          Teléfono <span className="text-muted-foreground font-normal">(opcional)</span>
        </Label>
        <div className="relative">
          <Phone className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
          <Input
            id="cell-phone"
            value={playerPhone}
            onChange={(e) => setPlayerPhone(e.target.value)}
            placeholder="+54911…"
            maxLength={20}
            inputMode="tel"
            disabled={busy}
            className="pl-8"
          />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="cell-notes">
          Notas <span className="text-muted-foreground font-normal">(opcional)</span>
        </Label>
        <div className="relative">
          <NotebookPen className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
          <Input
            id="cell-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Observaciones…"
            maxLength={500}
            disabled={busy}
            className="pl-8"
          />
        </div>
      </div>

      {/* The CTA "lights up" in brand color the moment a name is typed. */}
      <Button
        type="submit"
        variant="brand"
        disabled={busy || !playerName.trim()}
        className="w-full"
        data-help="reserva-confirmar"
      >
        {reserving ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Reservando…
          </>
        ) : (
          <>Reservar · {formatPrice(effectivePrice)}</>
        )}
      </Button>

      <div className="border-border/60 bg-muted/30 -mx-3 -mb-3 rounded-b-xl border-t px-3 py-1.5">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={busy}
          onClick={handleBlock}
          className="text-muted-foreground hover:text-foreground w-full"
        >
          <Lock className="size-3.5" />
          Bloquear turno
        </Button>
      </div>
    </form>
  );
}

// ── Booked cell ───────────────────────────────────────────────────────────────

/** Body shown when clicking a BOOKED cell: contact + manage the reservation. */
export function BookingActions({
  booking,
  isBot,
  isPast,
  onReschedule,
  onDone,
}: {
  booking: Booking;
  isBot: boolean;
  isPast: boolean;
  onReschedule: () => void;
  onDone: () => void;
}) {
  const cancelBooking = useCancelBooking();
  const confirm = useConfirm();
  const [accountOpen, setAccountOpen] = useState(false);
  const totalItems = booking.bookingProducts.reduce((s, p) => s + p.quantity, 0);
  const isSettled = booking.settledAt != null;
  const depositPaid = paidDepositCents(booking);

  async function handleCancel() {
    const ok = await confirm({
      title: `¿Cancelar la reserva de ${booking.playerName}?`,
      description: `${booking.slot.court.name} · ${formatTimeRange(booking.slot.startsAt, booking.slot.endsAt)}. El turno queda libre para reasignar${depositPaid > 0 ? ` y la seña de ${formatPrice(depositPaid)} vuelve como crédito del jugador si cancelás a tiempo` : ""}.`,
      confirmLabel: "Cancelar la reserva",
      cancelLabel: "No, volver",
      tone: "destructive",
    });
    if (ok) cancelBooking.mutate(booking.id, { onSuccess: onDone });
  }

  const copyText = booking.playerPhone
    ? `${booking.playerName} · ${booking.playerPhone}`
    : booking.playerName;

  return (
    <>
      <div className="flex flex-col gap-3">
        <CardHeader
          tone="brand"
          disc={initials(booking.playerName)}
          title={booking.playerName}
          subtitle={
            <>
              {booking.slot.court.name} · {formatTimeRange(booking.slot.startsAt, booking.slot.endsAt)}
            </>
          }
          badge={<RoleBadge booking={booking} isBot={isBot} />}
        />

        <div className="bg-muted/40 flex flex-col gap-1 rounded-lg px-2.5 py-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Precio</span>
            <span className="font-medium">{formatPrice(booking.slot.priceCents)}</span>
          </div>
          {/* La plata que ya entró: sin esto el mostrador vuelve a cobrar la seña. */}
          {depositPaid > 0 && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Seña paga</span>
                <span className="flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                  <Check className="size-3" />
                  {formatPrice(depositPaid)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Resta de la cancha</span>
                <span className="font-semibold tabular-nums">
                  {formatPrice(Math.max(0, booking.slot.priceCents - depositPaid))}
                </span>
              </div>
            </>
          )}
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Teléfono</span>
            <span className="font-medium">{booking.playerPhone || "—"}</span>
          </div>
          {booking.playerDni && (
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">DNI</span>
              <span className="font-medium">{booking.playerDni}</span>
            </div>
          )}
        </div>

        {booking.notes && (
          <p className="text-muted-foreground text-xs italic">&ldquo;{booking.notes}&rdquo;</p>
        )}

        {!isPast && !isSettled && <FixedAttendanceBlock booking={booking} onDone={onDone} />}

        {isSettled ? (
          <p className="flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
            <Check className="size-3.5" />
            Turno finalizado — cuenta completa
          </p>
        ) : (
          isPast && (
            <p className="text-muted-foreground text-[11px]">Este turno ya pasó.</p>
          )
        )}

        <div className="flex items-center gap-2">
          {booking.playerPhone && <WhatsAppLink phone={booking.playerPhone} />}
          <CopyButton value={copyText} label="Copiar datos" />
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setAccountOpen(true)}
          data-help="turno-cuenta"
          className={cn(
            "w-full justify-start gap-2",
            isSettled &&
              "border-emerald-500/40 text-emerald-700 hover:text-emerald-700 dark:text-emerald-400",
          )}
        >
          <ShoppingBasket className="size-3.5" />
          {isSettled
            ? "Cuenta completa ✓"
            : totalItems > 0
              ? `Cuenta del turno (${totalItems})`
              : "Cuenta del turno"}
        </Button>

        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onReschedule}
            className="flex-1"
            data-help="turno-reprogramar"
          >
            Reprogramar
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleCancel}
            disabled={cancelBooking.isPending}
            data-help="turno-cancelar"
            className="text-muted-foreground hover:text-destructive flex-1"
          >
            {cancelBooking.isPending ? "Cancelando…" : "Cancelar"}
          </Button>
        </div>
        <HistoryButton
          entity="Booking"
          entityId={booking.id}
          title={`la reserva de ${booking.playerName}`}
          className="text-muted-foreground -mt-1 w-full"
        />
      </div>

      <AddProductsDialog
        bookingId={booking.id}
        playerName={booking.playerName}
        courtPriceCents={booking.slot.priceCents}
        currentProducts={booking.bookingProducts}
        open={accountOpen}
        onOpenChange={setAccountOpen}
      />
    </>
  );
}

// ── Pending-payment cell ──────────────────────────────────────────────────────

/** Body shown when clicking a PENDING_PAYMENT hold: confirm the payment or release the slot. */
export function PendingActions({ booking, onDone }: { booking: Booking; onDone: () => void }) {
  const confirmPayment = useConfirmPayment();
  const rejectPayment = useRejectPayment();
  const confirm = useConfirm();
  const { data: config } = useTransferConfig();
  const [accountOpen, setAccountOpen] = useState(false);
  const busy = confirmPayment.isPending || rejectPayment.isPending;
  const totalItems = booking.bookingProducts.reduce((s, p) => s + p.quantity, 0);

  const countdown = timeLeft(booking.paymentExpiresAt);
  const amount = booking.transferAmountCents ?? booking.depositCents;
  // In RECEIPT mode the player must send a receipt photo before the admin can confirm.
  // Admin-created bookings (bookedByUserId !== null) are always confirmable — no player receipt needed.
  const receiptMode = config?.paymentVerificationMode === "RECEIPT";
  const isAdminBooking = booking.bookedByUserId !== null;
  const canConfirm = !receiptMode || booking.hasReceipt || isAdminBooking;

  async function handleReject() {
    const ok = await confirm({
      title: `¿Liberar el turno de ${booking.playerName}?`,
      description:
        "El pago queda rechazado y la franja vuelve a estar disponible para otro jugador.",
      confirmLabel: "Liberar el turno",
      cancelLabel: "No, volver",
      tone: "destructive",
    });
    if (ok) rejectPayment.mutate(booking.id, { onSuccess: onDone });
  }

  return (
    <>
    <div className="flex flex-col gap-3">
      <CardHeader
        tone="amber"
        disc={<Hourglass className="size-4" />}
        title={booking.playerName}
        subtitle={
          <>
            {booking.slot.court.name} · {formatTimeRange(booking.slot.startsAt, booking.slot.endsAt)}
          </>
        }
        badge={
          <>
            {/* Same words as the agenda cell: a receipt to review reads "Revisar pago". */}
            <span className="shrink-0 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-400">
              {booking.hasReceipt ? "Revisar pago" : "Esperando pago"}
            </span>
            <StatusWhy entry={booking.hasReceipt ? "revisar-pago" : "esperando-pago"} />
          </>
        }
      />

      {/* Payment details row */}
      <div className="bg-muted/40 flex flex-col gap-1 rounded-lg px-2.5 py-2 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground flex items-center gap-1">
            <Wallet className="size-3" />A transferir
          </span>
          <span className="font-semibold tabular-nums">{formatPriceExact(amount)}</span>
        </div>
        {countdown && (
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Vencimiento</span>
            <span
              className={cn(
                "font-medium tabular-nums",
                countdown.expired
                  ? "text-destructive"
                  : "text-amber-700 dark:text-amber-400",
              )}
            >
              {countdown.label}
            </span>
          </div>
        )}
        {booking.playerDni && (
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground flex items-center gap-1">
              <IdCard className="size-3" />
              DNI
            </span>
            <span className="font-medium">{booking.playerDni}</span>
          </div>
        )}
      </div>

      {/* Receipt / awaiting-receipt notice */}
      {booking.hasReceipt ? (
        <p className="flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-xs font-medium text-amber-700 dark:text-amber-400">
          <FileCheck2 className="size-3.5 shrink-0" />
          El jugador envió un comprobante — revisá antes de confirmar.
        </p>
      ) : receiptMode && !isAdminBooking ? (
        <p className="text-muted-foreground flex items-center gap-1.5 rounded-lg border border-dashed px-2.5 py-1.5 text-xs">
          <Hourglass className="size-3.5 shrink-0" />
          Esperando que el jugador envíe el comprobante.
        </p>
      ) : null}

      {/* WhatsApp CTA */}
      {booking.playerPhone && <WhatsAppLink phone={booking.playerPhone} />}

      {/* Account button */}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setAccountOpen(true)}
        className="w-full justify-start gap-2"
        data-help="turno-cuenta"
      >
        <ShoppingBasket className="size-3.5" />
        {totalItems > 0 ? `Cuenta del turno (${totalItems})` : "Cuenta del turno"}
      </Button>

      {/* Primary action row */}
      <div className="flex gap-2">
        <button
          type="button"
          disabled={busy}
          title={canConfirm ? undefined : "Falta el comprobante del jugador"}
          onClick={() => canConfirm && confirmPayment.mutate(booking.id, { onSuccess: onDone })}
          className={cn(
            "inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-[0.8rem] font-medium text-white transition-all duration-200",
            "bg-emerald-600 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.15),0_1px_3px_rgba(0,0,0,0.2)]",
            "hover:bg-emerald-500 active:scale-[0.97] active:bg-emerald-700",
            "focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-emerald-500/50",
            !canConfirm && "cursor-not-allowed opacity-40",
            busy && "pointer-events-none opacity-60",
          )}
        >
          {confirmPayment.isPending ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Check className="size-3.5" />
          )}
          {confirmPayment.isPending ? "Confirmando…" : "Confirmar pago"}
        </button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={busy}
          onClick={handleReject}
          className="text-muted-foreground hover:text-destructive"
        >
          <X className="size-3.5" />
          Liberar
        </Button>
      </div>

      {/* Hint when receipt is required and missing */}
      {!canConfirm && (
        <p className="text-muted-foreground -mt-1 text-center text-[10px]">
          El jugador aún no envió el comprobante de pago.
        </p>
      )}
      <HistoryButton
        entity="Booking"
        entityId={booking.id}
        title={`la reserva de ${booking.playerName}`}
        className="text-muted-foreground -mt-1 w-full"
      />
    </div>

    <AddProductsDialog
      bookingId={booking.id}
      playerName={booking.playerName}
      courtPriceCents={booking.slot.priceCents}
      currentProducts={booking.bookingProducts}
      open={accountOpen}
      onOpenChange={setAccountOpen}
    />
    </>
  );
}

// ── Blocked cell ──────────────────────────────────────────────────────────────

/** Body shown when clicking a BLOCKED cell: free it or delete it. */
export function BlockedActions({ slot, onDone }: { slot: Slot; onDone: () => void }) {
  const updateSlot = useUpdateSlot();
  const deleteSlot = useDeleteSlot();
  const busy = updateSlot.isPending || deleteSlot.isPending;

  return (
    <div className="flex flex-col gap-3">
      <CardHeader
        tone="muted"
        disc={<Lock className="size-4" />}
        title={slot.court.name}
        subtitle={formatTimeRange(slot.startsAt, slot.endsAt)}
        badge={
          <>
            <span className="bg-muted text-muted-foreground shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium">
              {slot.competition ? (slot.competition.kind === "PENA" ? "Peña" : "Torneo") : "Bloqueado"}
            </span>
            <StatusWhy entry="turno-bloqueado" />
          </>
        }
      />
      {slot.competition && (
        <Link
          href={`${slot.competition.kind === "PENA" ? "/panel/penas" : "/panel/torneos"}/${slot.competition.id}`}
          onClick={onDone}
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "w-full")}
        >
          Ver {slot.competition.name}
        </Link>
      )}
      <Button
        type="button"
        size="sm"
        disabled={busy}
        onClick={() =>
          updateSlot.mutate({ id: slot.id, body: { status: "AVAILABLE" } }, { onSuccess: onDone })
        }
        className="w-full"
      >
        Liberar turno
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={busy}
        onClick={() => deleteSlot.mutate(slot.id, { onSuccess: onDone })}
        className="text-muted-foreground hover:text-destructive"
      >
        <Trash2 className="size-3.5" />
        Eliminar turno
      </Button>
    </div>
  );
}
