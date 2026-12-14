import { ArrowRight, Check } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { lumarsoftWhatsApp } from "@/lib/contact";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  CONDITIONS,
  INCLUDED,
  PLANS,
  TRIAL_LABEL,
  USD_ARS_RATE,
  USD_ARS_RATE_SOURCE,
  formatCount,
  type Plan,
} from "../lib/plans";
import { Container, DisplayTitle, Eyebrow, LandingButton } from "./landing-ui";

function CheckDot({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "bg-ball/15 text-ball flex size-4 shrink-0 items-center justify-center rounded-full",
        className,
      )}
    >
      <Check className="size-2.5" strokeWidth={3.5} />
    </span>
  );
}

function PlanCard({ plan }: { plan: Plan }) {
  return (
    <article className="reveal border-chalk/10 relative flex w-[85%] max-w-sm shrink-0 snap-start flex-col gap-5 rounded-3xl border bg-[linear-gradient(180deg,var(--color-ink-raised),var(--color-ink))] p-6 sm:w-[55%] sm:p-7 lg:w-auto lg:max-w-none">
      <header className="flex flex-col gap-1.5">
        <h3 className="font-display text-3xl leading-none font-black uppercase">
          {plan.name}
        </h3>
        <p className="text-chalk/60 text-sm">{plan.courtsLabel}</p>
      </header>

      <div className="flex flex-col gap-1.5">
        <p className="flex items-baseline gap-1">
          <span className="text-chalk/60 text-xl font-semibold">USD</span>
          <span className="font-display text-6xl leading-none font-black tracking-tight tabular-nums">
            {formatCount(plan.priceUsd)}
          </span>
          <span className="text-chalk/50 ml-1 text-sm">/mes por sede</span>
        </p>
        <p className="text-chalk/55 text-sm">
          Equivale a {formatPrice(plan.priceArsCents)} por mes
        </p>
      </div>

      <p className="border-chalk/10 bg-chalk/[0.03] rounded-2xl border px-4 py-3 text-sm">
        <span className="font-semibold">Todas las funciones</span>{" "}
        <span className="text-chalk/50 text-xs">
          · iguales en los tres planes
        </span>
      </p>

      <LandingButton
        // The signup keeps the card they picked and the ops alert shows it.
        href={`/register?plan=${plan.key}`}
        variant="ball"
        className="mt-auto w-full py-3"
      >
        Probar {TRIAL_LABEL}
        <ArrowRight className="size-4" />
      </LandingButton>
    </article>
  );
}

/** The functions every plan includes: the offer has no per-plan modules, so it is one list. */
function IncludedFeatures() {
  return (
    <div className="border-chalk/10 rounded-3xl border p-6 sm:p-8">
      <h3 className="font-display text-2xl leading-none font-black uppercase sm:text-3xl">
        Incluido en los tres planes
      </h3>
      <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {INCLUDED.map((group) => (
          <div key={group.title} className="flex flex-col gap-3">
            <p className="text-ball font-mono text-[11px] font-semibold tracking-[0.18em] uppercase">
              {group.title}
            </p>
            <ul className="flex flex-col gap-2.5 text-sm">
              {group.items.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckDot className="mt-0.5" />
                  <span className="text-chalk/80">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Plans and prices, as the business plan sells them: a monthly fee per venue tiered only by
 * courts, in dollars with its peso equivalent, the same functions in every plan and the
 * commercial conditions said once above the cards. Each card goes straight to the trial.
 * Prices live in `../lib/plans`.
 */
export function Pricing() {
  return (
    <section
      id="precios"
      className="bg-ink text-chalk relative isolate scroll-mt-20 overflow-clip py-24 lg:py-28"
    >
      <div
        aria-hidden
        className="bg-night-dots absolute inset-0 -z-10 opacity-25"
      />
      <div
        aria-hidden
        className="absolute top-72 left-1/2 -z-10 h-[36rem] w-[56rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklch,var(--color-court)_40%,transparent),transparent)]"
      />

      <Container className="flex flex-col gap-12 lg:gap-16">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
          <Eyebrow className="text-ball">Planes y precios</Eyebrow>
          <DisplayTitle className="text-[clamp(2.5rem,6vw,4.5rem)] leading-[0.88]">
            Un abono por sede, según tus canchas.
          </DisplayTitle>
          <ul className="text-fog flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
            {CONDITIONS.map((condition) => (
              <li key={condition} className="flex items-center gap-2">
                <CheckDot />
                {condition}
              </li>
            ))}
          </ul>
        </div>

        {/* Phones swipe through the cards instead of scrolling past three tall ones. */}
        <div className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pt-4 pb-2 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
          {PLANS.map((plan) => (
            <PlanCard key={plan.key} plan={plan} />
          ))}
        </div>

        <IncludedFeatures />

        <p className="text-fog -mt-4 flex flex-col items-center gap-2 text-center text-sm text-pretty sm:flex-row sm:justify-center sm:gap-3">
          Abono mensual por sede en dólares; el equivalente en pesos usa ARS{" "}
          {formatCount(USD_ARS_RATE)} por dólar ({USD_ARS_RATE_SOURCE}).
          <a
            href={lumarsoftWhatsApp("hire")}
            target="_blank"
            rel="noopener noreferrer"
            className="text-chalk decoration-chalk/30 hover:decoration-ball inline-flex items-center gap-1.5 font-medium underline underline-offset-4 transition-colors"
          >
            <WhatsAppIcon className="text-turf size-4" />
            ¿Varias sedes? Cada una contrata su plan
          </a>
        </p>
      </Container>
    </section>
  );
}
