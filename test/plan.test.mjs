import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const P = require("../lib.js");

const subjects = [
  { name: "Physics", chapters: 8, weight: 3 },
  { name: "Chemistry", chapters: 6, weight: 2 },
  { name: "Maths", chapters: 10, weight: 3 },
];

test("the load of a subject is weight times chapters", () => {
  assert.equal(P.load({ chapters: 8, weight: 3 }), 24);
  assert.equal(P.load({ chapters: 5 }), 5, "a missing weight counts as one");
  assert.equal(P.load({}), 1, "missing values do not crash it");
});

test("the plan covers every day and every hour", () => {
  const r = P.plan(subjects, 20, 3, 0.2);
  assert.equal(r.ok, true);
  assert.equal(r.studyDays, 16);
  assert.equal(r.revisionDays, 4);
  assert.equal(r.days.length, 16);
  assert.equal(r.revision.length, 4);
  assert.equal(r.totalHours, 48);
  const laid = r.days.reduce((a, d) => a + d.total, 0);
  assert.ok(Math.abs(laid - 48) < 1e-6, `the days hold ${laid} hours, not 48`);
  r.days.forEach((d) => assert.ok(d.total <= 3 + 1e-9, `day ${d.day} is over the daily budget`));
});

test("the hours are shared in proportion to the load", () => {
  const r = P.plan(subjects, 20, 3, 0.2);
  const total = r.summary.reduce((a, s) => a + s.hours, 0);
  assert.equal(total, 48, "the shares add up to every hour");
  const byName = Object.fromEntries(r.summary.map((s) => [s.name, s]));
  assert.ok(byName["Maths"].hours > byName["Chemistry"].hours, "the heavier subject gets more hours");
  assert.ok(byName["Physics"].hours >= byName["Chemistry"].hours);
});

test("a subject never takes the whole day when another subject still has work", () => {
  const r = P.plan(subjects, 20, 3, 0.2);
  for (const d of r.days) {
    if (d.blocks.length > 1) {
      const names = d.blocks.map((b) => b.subject);
      assert.equal(new Set(names).size, names.length, `day ${d.day} repeats a subject back to back`);
    }
  }
});

test("the revision days are kept free of new material", () => {
  const r = P.plan(subjects, 10, 2, 0.3);
  assert.equal(r.revisionDays, 3);
  assert.equal(r.days.length, 7);
  assert.deepEqual(r.revision.map((x) => x.day), [8, 9, 10]);
});

test("one subject and one day still works", () => {
  const r = P.plan([{ name: "Physics", chapters: 4, weight: 2 }], 1, 2, 0);
  assert.equal(r.ok, true);
  assert.equal(r.studyDays, 1);
  assert.equal(r.days[0].blocks.length, 1);
  assert.equal(r.days[0].blocks[0].hours, 2);
});

test("bad plans are refused with a reason", () => {
  assert.equal(P.plan([], 10, 2).ok, false);
  assert.equal(P.plan(subjects, 0, 2).ok, false);
  assert.equal(P.plan(subjects, 10, 0).ok, false);
  assert.equal(P.plan(subjects, 10, 20).ok, false, "more than 16 hours a day is not a plan");
  assert.match(P.plan([{ name: "A" }, { name: "A" }], 10, 2).reason, /both called A/);
  assert.equal(P.plan([{ name: "" }], 10, 2).ok, false);
  assert.equal(P.plan(subjects, 10, 2, 0.95).ok, false);
  assert.equal(P.plan(subjects, 1, 2, 0.5).ok, false, "no study days left after revision");
});