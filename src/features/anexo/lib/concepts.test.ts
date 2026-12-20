import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ENTRIES, SECTIONS, entryFor, figuresOf, fold, neighbour, runs, search } from "./concepts.ts";
import { FIGURES, figureSrc } from "./figures.ts";

const PUBLIC = fileURLToPath(new URL("../../../../public", import.meta.url));

test("every concept has its own id, safe for a URL", () => {
  const ids = ENTRIES.map((entry) => entry.concept.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  const sections = SECTIONS.map((section) => section.id);
  assert.equal(new Set(sections).size, sections.length);
});

test("every concept says what it is and where the document develops it", () => {
  for (const { concept } of ENTRIES) {
    assert.ok(concept.title.trim(), concept.id);
    assert.ok(concept.what.trim().length > 40, `${concept.id}: no definition`);
    assert.ok(concept.ref.trim(), `${concept.id}: no reference`);
  }
});

test("a figure a concept shows is listed and its file exists", () => {
  for (const { concept } of ENTRIES) {
    for (const n of figuresOf(concept)) {
      assert.ok(FIGURES[n], `${concept.id}: figure ${n} is not listed`);
      assert.ok(existsSync(PUBLIC + figureSrc(n)), `${concept.id}: ${figureSrc(n)} is missing`);
    }
  }
});

test("no figure is shipped without a concept that shows it, and none twice", () => {
  const shown = ENTRIES.flatMap(({ concept }) => figuresOf(concept));
  assert.equal(new Set(shown).size, shown.length);
  const listed = Object.keys(FIGURES).map(Number);
  assert.deepEqual([...shown].sort((a, b) => a - b), listed.sort((a, b) => a - b));
  const files = readdirSync(PUBLIC + "/anexo").sort();
  assert.deepEqual(files, listed.map((n) => figureSrc(n).replace("/anexo/", "")).sort());
});

test("a table has as many cells in every row as in its head", () => {
  for (const { concept } of ENTRIES) {
    if (!concept.table) continue;
    for (const row of concept.table.rows) {
      assert.equal(row.length, concept.table.head.length, `${concept.id}: ${row[0]}`);
    }
  }
});

test("emphasis marks come in pairs", () => {
  for (const { concept } of ENTRIES) {
    const table = concept.table ? [concept.table.head, ...concept.table.rows].flat() : [];
    const questions = (concept.questions ?? []).flatMap((item) => [item.q, item.a]);
    for (const text of [concept.what, concept.read, concept.here, concept.so, ...table, ...questions]) {
      if (!text) continue;
      assert.equal((text.match(/\*\*/g) ?? []).length % 2, 0, `${concept.id}: ${text.slice(0, 40)}`);
    }
  }
});

test("the text keeps the document's voice: nobody is addressed and nobody speaks", () => {
  const banned = /\b(vos|tu proyecto|mi proyecto|nosotros|nuestro|nuestra|fundador|CEO|gerente general)\b/i;
  for (const { concept } of ENTRIES) {
    const table = concept.table ? concept.table.rows.flat() : [];
    const answers = (concept.questions ?? []).map((item) => item.a);
    for (const text of [concept.what, concept.read, concept.here, concept.so, ...table, ...answers]) {
      if (!text || text.includes("«")) continue; // quoted words are examples of what not to say
      assert.doesNotMatch(text, banned, concept.id);
    }
  }
});

test("runs splits emphasis and drops empty pieces", () => {
  assert.deepEqual(runs("a **b** c"), [
    { text: "a ", strong: false },
    { text: "b", strong: true },
    { text: " c", strong: false },
  ]);
  assert.deepEqual(runs("**b**"), [{ text: "b", strong: true }]);
  assert.deepEqual(runs("plain"), [{ text: "plain", strong: false }]);
});

test("entryFor falls back to the first concept", () => {
  assert.equal(entryFor("cultura-del-negocio").concept.title, "Cultura del negocio");
  assert.equal(entryFor("no-existe"), ENTRIES[0]);
  assert.equal(entryFor(""), ENTRIES[0]);
  assert.equal(entryFor(null), ENTRIES[0]);
});

test("neighbour stops at both ends", () => {
  assert.equal(neighbour(0, -1), ENTRIES[0]);
  assert.equal(neighbour(0, 1), ENTRIES[1]);
  assert.equal(neighbour(ENTRIES.length - 1, 1), ENTRIES[ENTRIES.length - 1]);
});

test("search ignores accents and case, needs every word and puts titles first", () => {
  assert.equal(fold("Señá"), "sena");
  assert.equal(search("").length, ENTRIES.length);
  assert.equal(search("CULTURA negocio")[0].concept.id, "cultura-del-negocio");
  assert.equal(search("sena")[0].concept.id, "validacion-de-la-sena");
  assert.ok(search("yip").some((entry) => entry.concept.id === "matriz-de-yip"));
  assert.deepEqual(search("palabra-que-no-figura"), []);
});
