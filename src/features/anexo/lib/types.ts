/**
 * The visual annex (`/anexo`): the theory the business plan and the technology plan apply,
 * one concept per screen. Text may mark emphasis with `**double asterisks**`.
 */

export interface AnnexTable {
  head: readonly string[];
  rows: readonly (readonly string[])[];
}

export interface AnnexQuestion {
  q: string;
  a: string;
}

export interface Concept {
  /** In the URL (`/anexo#cultura-del-negocio`): never reuse or rename one lightly. */
  id: string;
  title: string;
  /** Author and work, as the document cites them. */
  source?: string;
  /** Where the delivered document develops it. */
  ref: string;
  /** Number of the figure in the document (see `figures.ts`). */
  figure?: number;
  /** A second figure of the same concept, shown under the first. */
  alsoFigure?: number;
  /** What the concept is. */
  what: string;
  /** How its figure, matrix or formula is read. */
  read?: string;
  /** Where e-Predios stands and why. */
  here?: string;
  /** The decision that follows. */
  so?: string;
  table?: AnnexTable;
  questions?: readonly AnnexQuestion[];
}

export interface Section {
  id: string;
  title: string;
  /** Points and pages of the document it covers. */
  note: string;
  concepts: readonly Concept[];
}
