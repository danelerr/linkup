import assert from "node:assert/strict";
import test from "node:test";
import {
  calendarMonth,
  closingLabel,
  dateParts,
  daysBetween,
  formatDayMonth,
  formatLongDate,
  relativePast,
  timeLeftText,
  todayIso,
} from "../lib/dates";

const today = "2026-09-25";

test("the catalog date changes at midnight in Bolivia", () => {
  assert.equal(todayIso(new Date("2026-11-19T03:59:59Z")), "2026-11-18");
  assert.equal(todayIso(new Date("2026-11-19T04:00:00Z")), "2026-11-19");
});

test("closing dates read as urgency, not as raw dates", () => {
  assert.equal(closingLabel(undefined, today), null);
  assert.deepEqual(closingLabel("2026-09-25", today), {
    text: "Cierra hoy",
    urgent: true,
    closed: false,
  });
  assert.equal(closingLabel("2026-09-26", today)?.text, "Cierra mañana");
  assert.deepEqual(closingLabel("2026-09-28", today), {
    text: "Cierra en 3 días",
    urgent: true,
    closed: false,
  });
  assert.equal(closingLabel("2026-10-01", today)?.urgent, false);
  assert.equal(closingLabel("2026-10-18", today)?.text, "Cierra el 18 oct");
  assert.equal(closingLabel("2026-09-18", today)?.closed, true);
});

test("relative past dates switch to an absolute date after a month", () => {
  assert.equal(relativePast("2026-09-25T10:00:00.000Z", today), "hoy");
  assert.equal(relativePast("2026-09-24", today), "ayer");
  assert.equal(relativePast("2026-09-20", today), "hace 5 días");
  assert.equal(relativePast("2026-09-11", today), "hace 2 semanas");
  assert.match(relativePast("2026-07-01", today), /^el 1 jul 2026$/);
});

test("calendar math ignores time of day and shows the year only when it changes", () => {
  assert.equal(daysBetween("2026-09-25T23:59:00Z", "2026-09-26T00:01:00Z"), 1);
  assert.equal(formatDayMonth("2026-12-31", today), "31 dic");
  assert.equal(formatDayMonth("2027-01-05", today), "5 ene 2027");
});

test("the calendar leaf and the time left come from the date alone", () => {
  assert.deepEqual(dateParts("2027-01-10"), {
    day: 10,
    month: "enero",
    weekday: "domingo",
    year: 2027,
  });
  assert.equal(formatLongDate("2027-01-10"), "domingo 10 de enero de 2027");
  assert.equal(timeLeftText("2026-09-24", today), "Ya cerró");
  assert.equal(timeLeftText("2026-09-25", today), "Cierra hoy");
  assert.equal(timeLeftText("2026-09-26", today), "Queda 1 día");
  assert.equal(timeLeftText("2026-10-05", today), "Quedan 10 días");
});

test("a month is laid out in weeks that start on Monday", () => {
  const january = calendarMonth("2027-01");
  assert.equal(january.name, "enero");
  assert.equal(january.year, 2027);
  // 1 January 2027 is a Friday; the 31st, a Sunday.
  assert.deepEqual(january.weeks[0].slice(3), [
    null,
    "2027-01-01",
    "2027-01-02",
    "2027-01-03",
  ]);
  assert.equal(january.weeks.at(-1)?.at(-1), "2027-01-31");
  assert.equal(january.weeks.length, 5);
  // Starts on Monday and fits exactly in four weeks.
  assert.equal(calendarMonth("2027-02").weeks.length, 4);
  // Leap years, and any date of the month works as its key.
  assert.ok(calendarMonth("2028-02-10").weeks.flat().includes("2028-02-29"));
  for (const week of calendarMonth("2026-08").weeks) assert.equal(week.length, 7);
});
