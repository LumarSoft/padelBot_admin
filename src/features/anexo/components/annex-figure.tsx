"use client";

import { Maximize2, X } from "lucide-react";
import { FIGURES, figureSrc } from "@/features/anexo/lib/figures";

/** A figure of the document on its own white sheet; a click opens it full screen. */
export function AnnexFigure({ n, onZoom }: { n: number; onZoom: (n: number) => void }) {
  const figure = FIGURES[n];
  return (
    <figure className="flex flex-col gap-2.5">
      <button
        type="button"
        onClick={() => onZoom(n)}
        aria-label={`Ampliar la figura ${n}`}
        className="group focus-visible:ring-ball relative cursor-zoom-in overflow-hidden rounded-2xl bg-white p-2 shadow-[0_18px_50px_-24px_rgb(0_0_0/0.7)] focus-visible:ring-2 focus-visible:outline-none sm:p-3"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={figureSrc(n)}
          width={figure.width}
          height={figure.height}
          alt={`Figura ${n}. ${figure.caption}`}
          decoding="async"
          className="h-auto w-full rounded-lg"
        />
        <span className="bg-ink/85 text-chalk absolute right-3 bottom-3 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
          <Maximize2 className="size-3.5" aria-hidden />
          Ampliar
        </span>
      </button>
      <figcaption className="text-fog text-sm leading-snug">
        <span className="text-chalk font-semibold">Figura {n}.</span> {figure.caption}.{" "}
        <span className="whitespace-nowrap">Documento, pág. {figure.page}.</span>
      </figcaption>
    </figure>
  );
}

/** The figure alone, as large as the window allows. */
export function FigureZoom({ n, onClose }: { n: number; onClose: () => void }) {
  const figure = FIGURES[n];
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Figura ${n}. ${figure.caption}`}
      onClick={onClose}
      className="bg-ink/92 animate-scale-in fixed inset-0 z-50 flex cursor-zoom-out flex-col items-center justify-center gap-3 p-3 backdrop-blur-sm sm:p-6"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={figureSrc(n)}
        width={figure.width}
        height={figure.height}
        alt={`Figura ${n}. ${figure.caption}`}
        className="max-h-[calc(100dvh-6rem)] w-auto max-w-full rounded-xl bg-white object-contain p-2 sm:p-3"
      />
      <p className="text-fog max-w-[60rem] text-center text-sm">
        <span className="text-chalk font-semibold">Figura {n}.</span> {figure.caption}. Documento, pág.{" "}
        {figure.page}.
      </p>
      <button
        type="button"
        autoFocus
        onClick={onClose}
        aria-label="Cerrar la figura"
        className="bg-ink-raised text-chalk ring-chalk/20 hover:bg-chalk/10 focus-visible:ring-ball absolute top-3 right-3 flex size-10 items-center justify-center rounded-full ring-1 focus-visible:ring-2 focus-visible:outline-none"
      >
        <X className="size-5" aria-hidden />
      </button>
    </div>
  );
}
