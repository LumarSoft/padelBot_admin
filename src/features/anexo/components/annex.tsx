"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { GraduationCap, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { LANDING_FONT_VARIABLES } from "@/features/landing/lib/fonts";
import { FigureZoom } from "@/features/anexo/components/annex-figure";
import { AnnexIndex } from "@/features/anexo/components/annex-index";
import { ConceptSheet } from "@/features/anexo/components/concept-sheet";
import { goToConcept, useAnnexLocation } from "@/features/anexo/hooks/use-annex-location";
import {
  ENTRIES,
  coveredPieces,
  entryFor,
  figuresOf,
  neighbour,
  type Entry,
} from "@/features/anexo/lib/concepts";

function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
  );
}

/**
 * The visual annex: the theory the document applies, one concept per sheet, with the document's
 * own figures. Full screen and outside the panel's frame, like the guided tour. Nothing is
 * fetched: the text and the figures ship with the page.
 */
export function Annex() {
  const entry = entryFor(useAnnexLocation());
  const [query, setQuery] = useState("");
  const [indexOpen, setIndexOpen] = useState(false);
  const [zoom, setZoom] = useState<number | null>(null);
  const [review, setReview] = useState(false);
  // What the review mode has uncovered, tied to its concept: another concept starts covered.
  const [uncovered, setUncovered] = useState<{ id: string; keys: string[] }>({ id: "", keys: [] });
  const mainRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const { concept } = entry;
  const shown = uncovered.id === concept.id ? uncovered.keys : [];
  const firstFigure = figuresOf(concept)[0];

  function open(target: Entry) {
    goToConcept(target.concept.id);
    setIndexOpen(false);
    setZoom(null);
    mainRef.current?.scrollTo({ top: 0 });
  }

  function reveal(key: string) {
    setUncovered({ id: concept.id, keys: [...shown, key] });
  }

  // The current concept stays in sight in the index while the arrows walk the annex.
  useEffect(() => {
    document
      .querySelector('[data-annex-item][aria-current="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [concept.id]);

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const typing = isTyping(event.target);

    if (event.key === "Escape") {
      if (zoom !== null) setZoom(null);
      else if (indexOpen) setIndexOpen(false);
      else if (typing) {
        setQuery("");
        (event.target as HTMLElement).blur();
      }
      return;
    }
    if (typing) return;
    if (zoom !== null) {
      if (event.key === "z" || event.key === "Z") setZoom(null);
      return;
    }

    switch (event.key) {
      case "ArrowRight":
        event.preventDefault();
        open(neighbour(entry.index, 1));
        break;
      case "ArrowLeft":
        event.preventDefault();
        open(neighbour(entry.index, -1));
        break;
      case " ": {
        // On a button the space bar is that button's own click.
        if (!review || (event.target instanceof HTMLElement && event.target.closest("button, a"))) return;
        event.preventDefault();
        const next = coveredPieces(concept).find((key) => !shown.includes(key));
        if (next) reveal(next);
        else open(neighbour(entry.index, 1));
        break;
      }
      case "/":
        event.preventDefault();
        setIndexOpen(true);
        searchRef.current?.focus();
        break;
      case "r":
      case "R":
        setReview((on) => !on);
        break;
      case "z":
      case "Z":
        if (firstFigure !== undefined) setZoom(firstFigure);
        break;
    }
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKey(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  return (
    <div className={cn(LANDING_FONT_VARIABLES, "bg-ink text-chalk fixed inset-0 flex overflow-hidden")}>
      {indexOpen && (
        <button
          type="button"
          aria-label="Cerrar el índice"
          onClick={() => setIndexOpen(false)}
          className="bg-ink/70 fixed inset-0 z-30 lg:hidden"
        />
      )}
      <aside
        className={cn(
          "bg-ink-raised border-chalk/10 z-40 w-[21rem] max-w-[88vw] shrink-0 border-r transition-transform duration-200",
          "max-lg:fixed max-lg:inset-y-0 max-lg:left-0",
          !indexOpen && "max-lg:invisible max-lg:-translate-x-full",
        )}
      >
        <AnnexIndex
          current={entry}
          query={query}
          onQuery={setQuery}
          onOpen={open}
          onClose={() => setIndexOpen(false)}
          searchRef={searchRef}
        />
      </aside>

      <div ref={mainRef} className="bg-night-dots min-w-0 flex-1 overflow-y-auto">
        <div className="bg-ink/85 border-chalk/10 sticky top-0 z-20 flex items-center gap-3 border-b px-5 py-3 backdrop-blur sm:px-8 lg:px-12">
          <button
            type="button"
            onClick={() => setIndexOpen(true)}
            className="ring-chalk/20 hover:bg-chalk/8 focus-visible:ring-ball flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm ring-1 focus-visible:ring-2 focus-visible:outline-none lg:hidden"
          >
            <Menu className="size-4" aria-hidden />
            Índice
          </button>
          <p className="text-fog min-w-0 flex-1 truncate text-sm">
            <span className="text-chalk font-medium tabular-nums">
              {entry.index + 1} / {ENTRIES.length}
            </span>
            <span className="ml-3 max-sm:hidden">{entry.section.title}</span>
          </p>
          <button
            type="button"
            aria-pressed={review}
            onClick={() => setReview((on) => !on)}
            title="Tapa las respuestas hasta pedirlas (R)"
            className={cn(
              "focus-visible:ring-ball flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium ring-1 transition focus-visible:ring-2 focus-visible:outline-none",
              review ? "bg-ball text-ink ring-ball" : "text-chalk ring-chalk/25 hover:bg-chalk/8",
            )}
          >
            <GraduationCap className="size-4" aria-hidden />
            Modo repaso
          </button>
        </div>

        <ConceptSheet
          key={concept.id}
          entry={entry}
          review={review}
          shown={shown}
          onReveal={reveal}
          onZoom={setZoom}
          onOpen={open}
        />
      </div>

      {zoom !== null && <FigureZoom n={zoom} onClose={() => setZoom(null)} />}
    </div>
  );
}
