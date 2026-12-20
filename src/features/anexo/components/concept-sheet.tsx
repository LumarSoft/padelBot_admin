"use client";

import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight, Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import { AnnexFigure } from "@/features/anexo/components/annex-figure";
import { Rich } from "@/features/anexo/components/rich";
import { ENTRIES, figuresOf, neighbour, type Entry } from "@/features/anexo/lib/concepts";
import type { AnnexTable } from "@/features/anexo/lib/types";

/** What the review mode asks before uncovering each piece. */
const PROMPTS: Record<string, string> = {
  here: "¿Dónde queda e-Predios y por qué?",
  so: "¿Qué conclusión sale de ahí?",
  table: "¿Qué dice la tabla?",
};

function Label({ children, accent }: { children: ReactNode; accent?: boolean }) {
  return (
    <p
      className={cn(
        "text-xs font-semibold tracking-[0.16em] uppercase",
        accent ? "text-ball" : "text-fog",
      )}
    >
      {children}
    </p>
  );
}

function Block({
  label,
  text,
  lead,
  accent,
}: {
  label: string;
  text: string;
  lead?: boolean;
  accent?: boolean;
}) {
  return (
    <section
      className={cn(
        "flex flex-col gap-2",
        accent && "bg-ink-raised ring-ball/35 rounded-2xl p-5 ring-1",
      )}
    >
      <Label accent={accent}>{label}</Label>
      <p
        className={cn(
          "text-chalk/85 text-pretty",
          lead ? "text-[1.2rem] leading-[1.55] sm:text-[1.3rem]" : "text-[1.05rem] leading-relaxed",
        )}
      >
        <Rich text={text} />
      </p>
    </section>
  );
}

/** In review mode, a piece stays behind its question until it is asked for. */
function Covered({
  hidden,
  label,
  prompt,
  onReveal,
  children,
}: {
  hidden: boolean;
  label: string;
  prompt: string;
  onReveal: () => void;
  children: ReactNode;
}) {
  if (!hidden) return <>{children}</>;
  return (
    <button
      type="button"
      onClick={onReveal}
      className="border-chalk/25 hover:border-ball/70 hover:bg-chalk/5 focus-visible:ring-ball flex w-full flex-col gap-2 rounded-2xl border border-dashed p-5 text-left transition focus-visible:ring-2 focus-visible:outline-none"
    >
      <Label>{label}</Label>
      <span className="text-chalk text-[1.05rem]">{prompt}</span>
      <span className="text-ball flex items-center gap-1.5 text-sm font-medium">
        <Eye className="size-4" aria-hidden />
        Mostrar
      </span>
    </button>
  );
}

function Table({ table }: { table: AnnexTable }) {
  return (
    <div className="ring-chalk/12 overflow-x-auto rounded-2xl ring-1">
      <table className="w-full min-w-[34rem] border-collapse text-left text-[0.98rem]">
        <thead>
          <tr className="bg-ink-raised">
            {table.head.map((cell, i) => (
              <th
                key={i}
                scope="col"
                className="text-fog px-4 py-3 text-xs font-semibold tracking-[0.12em] uppercase"
              >
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, r) => (
            <tr key={r} className="border-chalk/10 border-t align-top">
              {row.map((cell, c) =>
                c === 0 ? (
                  <th key={c} scope="row" className="text-chalk px-4 py-3 font-medium">
                    <Rich text={cell} />
                  </th>
                ) : (
                  <td key={c} className="text-chalk/80 px-4 py-3 leading-relaxed">
                    <Rich text={cell} />
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StepButton({ entry, direction, onOpen }: { entry: Entry; direction: -1 | 1; onOpen: (entry: Entry) => void }) {
  const target = neighbour(entry.index, direction);
  if (target === entry) return <span />;
  const next = direction === 1;
  return (
    <button
      type="button"
      onClick={() => onOpen(target)}
      className={cn(
        "ring-chalk/12 hover:bg-chalk/5 hover:ring-chalk/30 focus-visible:ring-ball flex min-w-0 items-center gap-3 rounded-2xl px-4 py-3 ring-1 transition focus-visible:ring-2 focus-visible:outline-none",
        next ? "justify-end text-right" : "text-left",
      )}
    >
      {!next && <ChevronLeft className="text-fog size-5 shrink-0" aria-hidden />}
      <span className="flex min-w-0 flex-col">
        <span className="text-fog text-xs tracking-[0.12em] uppercase">{next ? "Siguiente" : "Anterior"}</span>
        <span className="text-chalk truncate font-medium">{target.concept.title}</span>
      </span>
      {next && <ChevronRight className="text-fog size-5 shrink-0" aria-hidden />}
    </button>
  );
}

/** One concept: what it is, how its figure is read, where e-Predios stands and what follows. */
export function ConceptSheet({
  entry,
  review,
  shown,
  onReveal,
  onZoom,
  onOpen,
}: {
  entry: Entry;
  review: boolean;
  /** The pieces already uncovered in review mode. */
  shown: readonly string[];
  onReveal: (key: string) => void;
  onZoom: (n: number) => void;
  onOpen: (entry: Entry) => void;
}) {
  const { concept, section } = entry;
  const figures = figuresOf(concept);
  const hidden = (key: string) => review && !shown.includes(key);

  return (
    <article className="animate-fade-up mx-auto flex w-full max-w-[82rem] flex-col gap-9 px-5 pt-7 pb-16 sm:px-8 lg:px-12">
      <header className="flex flex-col gap-3">
        <p className="text-ball text-sm font-semibold tracking-[0.14em] uppercase">{section.title}</p>
        <h1 className="font-display text-chalk text-[2.9rem] leading-[0.95] font-extrabold text-balance uppercase sm:text-[4rem]">
          {concept.title}
        </h1>
        <p className="text-fog text-sm">
          {concept.source && <>{concept.source} · </>}
          {concept.ref}
        </p>
      </header>

      <div
        className={cn(
          "grid gap-8",
          figures.length > 0
            ? "xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] xl:items-start"
            : "max-w-[58rem]",
        )}
      >
        {figures.length > 0 && (
          <div className="flex flex-col gap-6">
            {figures.map((n) => (
              <AnnexFigure key={n} n={n} onZoom={onZoom} />
            ))}
          </div>
        )}
        <div className="flex flex-col gap-6">
          <Block label="Qué es" text={concept.what} lead />
          {concept.read && <Block label="Cómo se lee" text={concept.read} />}
          {concept.here && (
            <Covered
              hidden={hidden("here")}
              label="En e-Predios"
              prompt={PROMPTS.here}
              onReveal={() => onReveal("here")}
            >
              <Block label="En e-Predios" text={concept.here} accent />
            </Covered>
          )}
          {concept.so && (
            <Covered
              hidden={hidden("so")}
              label="Conclusión"
              prompt={PROMPTS.so}
              onReveal={() => onReveal("so")}
            >
              <Block label="Conclusión" text={concept.so} />
            </Covered>
          )}
        </div>
      </div>

      {concept.table && (
        <Covered
          hidden={hidden("table")}
          label="Tabla"
          prompt={`${PROMPTS.table} (${concept.table.head.join(" · ")})`}
          onReveal={() => onReveal("table")}
        >
          <Table table={concept.table} />
        </Covered>
      )}

      {concept.questions && concept.questions.length > 0 && (
        <section className="flex flex-col gap-4">
          <Label>Preguntas y respuestas</Label>
          <ul className="grid gap-3 lg:grid-cols-2">
            {concept.questions.map((item, i) => (
              <li key={i} className="bg-ink-raised ring-chalk/10 flex flex-col gap-2 rounded-2xl p-5 ring-1">
                <p className="text-chalk text-[1.05rem] leading-snug font-semibold">{item.q}</p>
                {hidden(`q${i}`) ? (
                  <button
                    type="button"
                    onClick={() => onReveal(`q${i}`)}
                    className="text-ball focus-visible:ring-ball flex items-center gap-1.5 self-start rounded text-sm font-medium focus-visible:ring-2 focus-visible:outline-none"
                  >
                    <Eye className="size-4" aria-hidden />
                    Ver la respuesta
                  </button>
                ) : (
                  <p className="text-chalk/80 leading-relaxed text-pretty">
                    <Rich text={item.a} />
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav aria-label="Concepto anterior y siguiente" className="grid grid-cols-2 gap-3 pt-2">
        <StepButton entry={entry} direction={-1} onOpen={onOpen} />
        <StepButton entry={entry} direction={1} onOpen={onOpen} />
      </nav>
      <p className="text-fog/70 text-center text-xs">
        {entry.index + 1} de {ENTRIES.length} · e-Predios, Trabajo Final de Ingeniería · las páginas son las del documento
        entregado
      </p>
    </article>
  );
}
