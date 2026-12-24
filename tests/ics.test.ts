import assert from "node:assert/strict";
import test from "node:test";
import { closingEvent } from "../lib/ics";

const event = (change: Partial<Parameters<typeof closingEvent>[0]> = {}) =>
  closingEvent(
    {
      slug: "beca",
      title: "Beca de prueba",
      summary: "Un año de estudios.",
      closesAt: "2026-12-31",
      ...change,
    },
    "Fundación Semilla",
    "https://linkup.example/oportunidades/beca",
    new Date("2026-12-22T15:04:05.678Z"),
  );
const unfolded = (text: string) => text.replaceAll("\r\n ", "").split("\r\n");

test("the closing date is one whole day in any calendar", () => {
  const lines = unfolded(event());
  assert.equal(lines[0], "BEGIN:VCALENDAR");
  assert.ok(lines.includes("DTSTAMP:20261222T150405Z"));
  assert.ok(lines.includes("DTSTART;VALUE=DATE:20261231"));
  // The end is exclusive, also across the year.
  assert.ok(lines.includes("DTEND;VALUE=DATE:20270101"));
  assert.ok(lines.includes("SUMMARY:Cierra: Beca de prueba"));
  assert.equal(lines.filter((line) => line === "BEGIN:VALARM").length, 2);
  assert.ok(event().endsWith("END:VCALENDAR\r\n"));
});

test("text is escaped and long lines are folded by bytes", () => {
  const title = "Año de intercambio; país, «ñandú» \\ BEGIN:VEVENT\nX:1 ".repeat(4);
  const text = event({ title });
  for (const line of text.split("\r\n"))
    assert.ok(Buffer.byteLength(line) <= 75, line);
  const summary = unfolded(text).find((line) => line.startsWith("SUMMARY:"));
  assert.ok(summary?.includes("intercambio\\; país\\, «ñandú» \\\\ BEGIN:VEVENT\\nX:1"));
  assert.equal(unfolded(text).filter((line) => line === "BEGIN:VEVENT").length, 1);
});
