import { test } from "node:test";
import assert from "node:assert/strict";
import { parseSavedFigures, percent, toFigures } from "./figures.ts";
import type { FixedSlotsReport, OccupancyReport, OverviewStats } from "@/types/api/stats";

const overview = { reservasBot: 90, reservasPanel: 30 } as OverviewStats;
const occupancy = {
  weeks: 4,
  cells: [
    { weekday: 1, bandStart: "20:00", offered: 16, occupied: 12 },
    { weekday: 2, bandStart: "21:30", offered: 16, occupied: 8 },
  ],
} as OccupancyReport;
const fixedSlots = {
  totals: { released: 12, recovered: 9, recoveredCents: 37_800_000 },
} as FixedSlotsReport;

test("the three figures come straight from the reports", () => {
  const figures = toFigures(overview, occupancy, fixedSlots, new Date("2026-12-22T12:00:00Z"));
  assert.deepEqual(figures.automatic, { count: 90, total: 120 });
  assert.deepEqual(figures.occupancy, { occupied: 20, offered: 32, weeks: 4 });
  assert.deepEqual(figures.resold, { recovered: 9, released: 12, recoveredCents: 37_800_000 });
  assert.equal(percent(20, 32), 63);
  assert.equal(percent(1, 0), 0);
});

test("saved figures come back; anything broken is ignored", () => {
  const figures = toFigures(overview, occupancy, fixedSlots, new Date());
  assert.deepEqual(parseSavedFigures(JSON.stringify(figures)), figures);
  for (const bad of [null, "", "{", "{}", JSON.stringify({ ...figures, readAt: "ayer" })]) {
    assert.equal(parseSavedFigures(bad), null);
  }
});
