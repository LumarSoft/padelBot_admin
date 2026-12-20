import { FINANZAS } from "./content-finanzas.ts";
import { MARKETING, MERCADO } from "./content-mercado.ts";
import { NEGOCIO, SINTESIS } from "./content-negocio.ts";
import { REPASO } from "./content-repaso.ts";
import { TECNOLOGIA } from "./content-tecnologia.ts";
import type { Concept, Section } from "./types.ts";

/** The annex in reading order: the document's own order, a summary first and a review last. */
export const SECTIONS: readonly Section[] = [
  SINTESIS,
  NEGOCIO,
  MERCADO,
  MARKETING,
  FINANZAS,
  TECNOLOGIA,
  REPASO,
];

/** A concept with its place in the annex. */
export interface Entry {
  concept: Concept;
  section: Section;
  /** Position in the whole annex, from 0. */
  index: number;
}

export const ENTRIES: readonly Entry[] = SECTIONS.flatMap((section) =>
  section.concepts.map((concept) => ({ concept, section })),
).map((entry, index) => ({ ...entry, index }));

/** Where `#id` points, or the first concept when the id is unknown or missing. */
export function entryFor(id: string | null | undefined): Entry {
  return ENTRIES.find((entry) => entry.concept.id === id) ?? ENTRIES[0];
}

/** The concept `step` places away, stopping at both ends. */
export function neighbour(index: number, step: number): Entry {
  return ENTRIES[Math.min(ENTRIES.length - 1, Math.max(0, index + step))];
}

/** The figures a concept shows, in order. */
export function figuresOf(concept: Concept): number[] {
  return [concept.figure, concept.alsoFigure].filter((n): n is number => n !== undefined);
}

/** Lower case and without accents: "Señá" matches "sena". */
export function fold(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

function haystack({ concept, section }: Entry): string {
  const table = concept.table ? [concept.table.head, ...concept.table.rows].flat() : [];
  const questions = (concept.questions ?? []).flatMap((item) => [item.q, item.a]);
  return fold(
    [
      concept.title,
      concept.source,
      concept.ref,
      section.title,
      concept.what,
      concept.read,
      concept.here,
      concept.so,
      ...table,
      ...questions,
    ]
      .filter(Boolean)
      .join(" "),
  );
}

const HAYSTACKS: readonly string[] = ENTRIES.map(haystack);

/**
 * The concepts that contain every word of the query, the ones that have it in the title first.
 * An empty query matches them all.
 */
export function search(query: string): Entry[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [...ENTRIES];
  const found = ENTRIES.filter((entry) => words.every((word) => HAYSTACKS[entry.index].includes(word)));
  const inTitle = (entry: Entry) => words.every((word) => fold(entry.concept.title).includes(word));
  return [...found.filter(inTitle), ...found.filter((entry) => !inTitle(entry))];
}

/** A piece of text and whether it is emphasised. */
export interface Run {
  text: string;
  strong: boolean;
}

/** Splits `plain **strong** plain` into its runs. */
export function runs(text: string): Run[] {
  return text
    .split("**")
    .map((piece, i) => ({ text: piece, strong: i % 2 === 1 }))
    .filter((run) => run.text !== "");
}

/** What the review mode covers until asked for, in the order it is uncovered. */
export function coveredPieces(concept: Concept): string[] {
  return [
    concept.here ? "here" : null,
    concept.so ? "so" : null,
    concept.table ? "table" : null,
    ...(concept.questions ?? []).map((_, i) => `q${i}`),
  ].filter((key): key is string => key !== null);
}
