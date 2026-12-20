"use client";

import type { RefObject } from "react";
import Link from "next/link";
import { ArrowLeft, ImageIcon, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ENTRIES, SECTIONS, figuresOf, search, type Entry } from "@/features/anexo/lib/concepts";

function Item({
  entry,
  active,
  withSection,
  onOpen,
}: {
  entry: Entry;
  active: boolean;
  withSection?: boolean;
  onOpen: (entry: Entry) => void;
}) {
  return (
    <li>
      <button
        type="button"
        data-annex-item
        aria-current={active ? "true" : undefined}
        onClick={() => onOpen(entry)}
        className={cn(
          "focus-visible:ring-ball flex w-full items-start gap-2 rounded-lg px-3 py-2 text-left text-[0.95rem] leading-snug transition focus-visible:ring-2 focus-visible:outline-none",
          active ? "bg-ball text-ink font-semibold" : "text-chalk/80 hover:bg-chalk/8 hover:text-chalk",
        )}
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span>{entry.concept.title}</span>
          {withSection && (
            <span className={cn("text-xs", active ? "text-ink/70" : "text-fog")}>{entry.section.title}</span>
          )}
        </span>
        {figuresOf(entry.concept).length > 0 && (
          <ImageIcon
            className={cn("mt-0.5 size-3.5 shrink-0", active ? "text-ink/60" : "text-fog/60")}
            aria-label="Tiene figura"
          />
        )}
      </button>
    </li>
  );
}

/** The annex's table of contents, with a search over titles, definitions, tables and answers. */
export function AnnexIndex({
  current,
  query,
  onQuery,
  onOpen,
  onClose,
  searchRef,
}: {
  current: Entry;
  query: string;
  onQuery: (query: string) => void;
  onOpen: (entry: Entry) => void;
  /** Closes the drawer on a small screen. */
  onClose: () => void;
  searchRef: RefObject<HTMLInputElement | null>;
}) {
  const filtering = query.trim() !== "";
  const results = filtering ? search(query) : [];

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-4">
        <div>
          <p className="font-display text-chalk text-[1.9rem] leading-none font-extrabold uppercase">
            Anexo <span className="text-ball">visual</span>
          </p>
          <p className="text-fog mt-1.5 text-sm leading-snug">
            e-Predios · {ENTRIES.length} conceptos aplicados en el trabajo
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar el índice"
          className="text-fog hover:text-chalk focus-visible:ring-ball -mr-1 rounded-lg p-1.5 focus-visible:ring-2 focus-visible:outline-none lg:hidden"
        >
          <X className="size-5" aria-hidden />
        </button>
      </div>

      <div className="px-4 pb-3">
        <label className="bg-ink ring-chalk/15 focus-within:ring-ball flex items-center gap-2 rounded-xl px-3 py-2.5 ring-1">
          <Search className="text-fog size-4 shrink-0" aria-hidden />
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Buscar un concepto"
            aria-label="Buscar un concepto"
            className="text-chalk placeholder:text-fog/70 w-full min-w-0 bg-transparent text-[0.95rem] outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {filtering ? (
            <button
              type="button"
              onClick={() => onQuery("")}
              aria-label="Borrar la búsqueda"
              className="text-fog hover:text-chalk"
            >
              <X className="size-4" aria-hidden />
            </button>
          ) : (
            <kbd className="text-fog/80 border-chalk/20 hidden rounded border px-1.5 text-xs lg:block">/</kbd>
          )}
        </label>
      </div>

      <nav aria-label="Índice del anexo" className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        {filtering ? (
          results.length > 0 ? (
            <ul className="flex flex-col gap-0.5">
              {results.map((entry) => (
                <Item
                  key={entry.concept.id}
                  entry={entry}
                  active={entry.concept.id === current.concept.id}
                  withSection
                  onOpen={onOpen}
                />
              ))}
            </ul>
          ) : (
            <p className="text-fog px-3 py-4 text-sm">Ningún concepto contiene «{query.trim()}».</p>
          )
        ) : (
          SECTIONS.map((section) => (
            <section key={section.id} className="mb-4">
              <h2 className="text-fog px-3 pt-2 pb-1.5 text-xs font-semibold tracking-[0.14em] uppercase">
                {section.title}
              </h2>
              <ul className="flex flex-col gap-0.5">
                {ENTRIES.filter((entry) => entry.section === section).map((entry) => (
                  <Item
                    key={entry.concept.id}
                    entry={entry}
                    active={entry.concept.id === current.concept.id}
                    onOpen={onOpen}
                  />
                ))}
              </ul>
            </section>
          ))
        )}
      </nav>

      <div className="border-chalk/10 flex flex-col gap-3 border-t px-5 py-4">
        <p className="text-fog hidden text-xs leading-relaxed lg:block">
          <kbd className="text-chalk">←</kbd> <kbd className="text-chalk">→</kbd> cambia de concepto ·{" "}
          <kbd className="text-chalk">Z</kbd> amplía la figura · <kbd className="text-chalk">R</kbd> modo repaso ·{" "}
          <kbd className="text-chalk">/</kbd> busca
        </p>
        <Link
          href="/panel"
          className="text-fog hover:text-chalk focus-visible:ring-ball flex items-center gap-2 self-start rounded text-sm focus-visible:ring-2 focus-visible:outline-none"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Volver al panel
        </Link>
      </div>
    </div>
  );
}
