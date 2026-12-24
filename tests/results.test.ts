import assert from "node:assert/strict";
import { test } from "node:test";
import { parseMonth, shiftMonth } from "../lib/results";

test("results open on a valid month that is not in the future", () => {
  const today = "2026-12-24";
  assert.equal(parseMonth("2026-11", today), "2026-11");
  for (const value of ["2027-01", "2026-13", "ayer", ["2026-11"], undefined])
    assert.equal(parseMonth(value, today), "2026-12");
});

test("months move across the end of a year", () => {
  assert.equal(shiftMonth("2026-12", 1), "2027-01");
  assert.equal(shiftMonth("2027-01", -1), "2026-12");
});
