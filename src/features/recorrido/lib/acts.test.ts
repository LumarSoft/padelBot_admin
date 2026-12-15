import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ACTS,
  DUEL,
  START,
  TOTAL_SECONDS,
  formatClock,
  isDuel,
  isLate,
  plannedEnd,
  restoreState,
  tourReducer,
  type TourState,
} from "./acts.ts";

const next = (state: TourState) => tourReducer(state, { type: "next" });
const prev = (state: TourState) => tourReducer(state, { type: "prev" });

test("the script lasts fifteen minutes in seven acts", () => {
  assert.equal(ACTS.length, 7);
  assert.equal(TOTAL_SECONDS, 15 * 60);
});

test("going forward visits every step once and stops at the end", () => {
  let state = START;
  const seen = new Set([`${state.act}.${state.step}`]);
  for (let i = 0; i < 100; i += 1) {
    state = next(state);
    seen.add(`${state.act}.${state.step}`);
  }
  assert.equal(seen.size, ACTS.reduce((sum, act) => sum + act.steps, 0));
  assert.equal(state.act, ACTS.length - 1);
  assert.equal(next(state), state);
});

test("going back undoes the way there and stops at the beginning", () => {
  let state = START;
  for (let i = 0; i < 100; i += 1) state = next(state);
  for (let i = 0; i < 100; i += 1) state = prev(state);
  assert.deepEqual({ act: state.act, step: state.step }, { act: 0, step: 0 });
  assert.equal(prev(state), state);
});

test("going back never replays a step", () => {
  assert.equal(prev({ act: 3, step: 0, winner: null, forward: true }).forward, false);
  assert.equal(next({ act: 3, step: 0, winner: null, forward: false }).forward, true);
});

test("jumping lands on the first step of the act; an act that does not exist changes nothing", () => {
  const there = tourReducer(START, { type: "go", act: 4 });
  assert.deepEqual([there.act, there.step], [4, 0]);
  assert.equal(tourReducer(there, { type: "go", act: 9 }), there);
});

test("in the duel either player can win, and a slide remote alone gets through it", () => {
  const duel: TourState = { ...DUEL, winner: null, forward: true };
  assert.equal(isDuel(duel), true);
  assert.equal(tourReducer(duel, { type: "winner", player: 2 }).winner, 2);
  const decided = next(duel);
  assert.deepEqual([decided.act, decided.step, decided.winner], [DUEL.act, DUEL.step, 1]);
  assert.equal(next(decided).act, DUEL.act + 1);
  assert.equal(prev(decided).winner, null);
});

test("1 and 2 do nothing outside the duel", () => {
  assert.equal(tourReducer(START, { type: "winner", player: 2 }), START);
});

test("the timer warns only past thirty seconds of delay", () => {
  assert.equal(plannedEnd(0), 60);
  assert.equal(isLate(90, 0), false);
  assert.equal(isLate(91, 0), true);
  assert.equal(isLate(91, 1), false);
  assert.equal(formatClock(905), "15:05");
});

test("a reload comes back to the same step, and a bad position starts over", () => {
  assert.deepEqual(restoreState({ act: 3, step: 4 }), { act: 3, step: 4, winner: null, forward: false });
  for (const bad of [null, "x", { act: 9, step: 0 }, { act: 0, step: 7 }, { act: 1, step: 0.5 }]) {
    assert.equal(restoreState(bad), START);
  }
});
