"use client";

import { AnimatedNumber } from "@/components/ui/animated-number";
import { Accent, Headline, Lead } from "@/features/recorrido/components/stage-ui";
import { percent, type ClubFigures } from "@/features/recorrido/lib/figures";
import { formatPrice } from "@/lib/format";

function Figure({
  value,
  suffix = "",
  title,
  detail,
}: {
  value: number;
  suffix?: string;
  title: string;
  detail: string;
}) {
  return (
    <li className="border-chalk/20 flex flex-col gap-3 border-t-2 pt-6">
      <p className="font-display text-ball text-[10.5rem] leading-[0.78] font-black tracking-[-0.02em] tabular-nums">
        <AnimatedNumber value={value} />
        <span className="text-[6rem]">{suffix}</span>
      </p>
      <p className="mt-3 text-[1.7rem] leading-tight font-semibold text-balance">{title}</p>
      <p className="text-fog text-[1.2rem] leading-snug">{detail}</p>
    </li>
  );
}

/** Act 6: three numbers of the demo club, as the Reportes screen computes them. */
export function ActValue({ figures }: { figures: ClubFigures | null }) {
  return (
    <div className="flex h-full flex-col justify-center gap-12">
      <Headline className="text-[4rem]">
        El dueño decide <Accent>con sus propios números.</Accent>
      </Headline>
      {figures ? (
        <>
          <ul className="grid grid-cols-3 gap-12">
            <Figure
              value={percent(figures.automatic.count, figures.automatic.total)}
              suffix="%"
              title="de las reservas, sin carga del personal"
              detail={`${figures.automatic.count} de ${figures.automatic.total} confirmadas en 14 días, por WhatsApp o turno fijo`}
            />
            <Figure
              value={percent(figures.occupancy.occupied, figures.occupancy.offered)}
              suffix="%"
              title="de ocupación de las canchas"
              detail={`${figures.occupancy.occupied} de ${figures.occupancy.offered} turnos en ${figures.occupancy.weeks} semanas`}
            />
            <Figure
              value={figures.resold.recovered}
              title="fechas de fijos vendidas de nuevo"
              detail={`de ${figures.resold.released} liberadas en 8 semanas: ${formatPrice(figures.resold.recoveredCents).replace(/\s/, "")} recuperados`}
            />
          </ul>
          <p className="text-fog text-[1.1rem]">
            Datos del club de demostración «Distrito Pádel», leídos del sistema el{" "}
            {new Date(figures.readAt).toLocaleString("es-AR", {
              day: "2-digit",
              month: "2-digit",
              hour: "2-digit",
              minute: "2-digit",
              hour12: false,
            })}
            .
          </p>
        </>
      ) : (
        <Lead className="text-[1.6rem]">
          No se pudieron leer los números del club. Están en la pantalla Reportes del panel.
        </Lead>
      )}
    </div>
  );
}
