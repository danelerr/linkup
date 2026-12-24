import type { Opportunity } from "@/lib/catalog-types";

const escape = (text: string) =>
  text.replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/\r?\n/g, "\\n");

/** RFC 5545: lines of at most 75 bytes, continued with a leading space. */
function fold(line: string) {
  const parts: string[] = [];
  let current = "";
  for (const character of line) {
    const limit = parts.length ? 74 : 75;
    if (Buffer.byteLength(current + character) > limit) {
      parts.push(current);
      current = "";
    }
    current += character;
  }
  return [...parts, current].join("\r\n ");
}

const compact = (date: string) => date.slice(0, 10).replaceAll("-", "");

/**
 * The closing day as a calendar event of that whole day, with a reminder at
 * nine in the morning three days before and another the day before. Phones
 * and Google Calendar open the file as is.
 */
export function closingEvent(
  opportunity: Pick<Opportunity, "slug" | "title" | "summary"> & { closesAt: string },
  organization: string,
  url: string,
  now = new Date(),
) {
  const next = new Date(`${opportunity.closesAt.slice(0, 10)}T12:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  const title = `Cierra: ${opportunity.title}`;
  const reminder = (trigger: string) => [
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escape(title)}`,
    `TRIGGER:${trigger}`,
    "END:VALARM",
  ];
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//LinkUp//Cierres//ES",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:cierre-${opportunity.slug}@linkup`,
    `DTSTAMP:${now.toISOString().replace(/[-:]|\.\d+/g, "")}`,
    `DTSTART;VALUE=DATE:${compact(opportunity.closesAt)}`,
    `DTEND;VALUE=DATE:${compact(next.toISOString())}`,
    `SUMMARY:${escape(title)}`,
    `DESCRIPTION:${escape(`${opportunity.summary}\n\n${organization}\n${url}`)}`,
    `URL:${url}`,
    "TRANSP:TRANSPARENT",
    ...reminder("-P2DT15H"),
    ...reminder("-PT15H"),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map(fold)
    .join("\r\n");
}
