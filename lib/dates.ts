const DAY = 86_400_000;
const boliviaDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/La_Paz",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function todayIso(now = new Date()) {
  return boliviaDate.format(now);
}

export function formatShortDate(date: string) {
  const parsed = new Date(`${date.slice(0, 10)}T12:00:00Z`);
  if (!Number.isFinite(parsed.getTime())) return "Sin fecha";
  return new Intl.DateTimeFormat("es", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

function dayNumber(date: string) {
  const [year, month, day] = date.slice(0, 10).split("-").map(Number);
  return Date.UTC(year, month - 1, day) / DAY;
}

/** Whole calendar days from `from` to `to` (both YYYY-MM-DD or ISO). */
export function daysBetween(from: string, to: string) {
  return Math.round(dayNumber(to) - dayNumber(from));
}

export function formatDayMonth(date: string, today = todayIso()) {
  const parsed = new Date(`${date.slice(0, 10)}T12:00:00Z`);
  if (!Number.isFinite(parsed.getTime())) return "sin fecha";
  return new Intl.DateTimeFormat("es", {
    day: "numeric",
    month: "short",
    ...(date.slice(0, 4) === today.slice(0, 4) ? {} : { year: "numeric" }),
    timeZone: "UTC",
  }).format(parsed);
}

export type ClosingLabel = { text: string; urgent: boolean; closed: boolean };

/** How a closing date reads in a list: "Cierra hoy", "Cierra en 5 días"… */
export function closingLabel(
  closesAt: string | undefined,
  today = todayIso(),
): ClosingLabel | null {
  if (!closesAt) return null;
  const days = daysBetween(today, closesAt);
  if (!Number.isFinite(days)) return null;
  if (days < 0)
    return {
      text: `Cerró el ${formatDayMonth(closesAt, today)}`,
      urgent: false,
      closed: true,
    };
  if (days === 0) return { text: "Cierra hoy", urgent: true, closed: false };
  if (days === 1) return { text: "Cierra mañana", urgent: true, closed: false };
  if (days <= 7)
    return { text: `Cierra en ${days} días`, urgent: days <= 3, closed: false };
  return {
    text: `Cierra el ${formatDayMonth(closesAt, today)}`,
    urgent: false,
    closed: false,
  };
}

/** The pieces of a date as a calendar shows them: 10, "enero", "domingo". */
export function dateParts(date: string) {
  const parsed = new Date(`${date.slice(0, 10)}T12:00:00Z`);
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("es", { ...options, timeZone: "UTC" }).format(parsed);
  return {
    day: parsed.getUTCDate(),
    month: part({ month: "long" }),
    weekday: part({ weekday: "long" }),
    year: parsed.getUTCFullYear(),
  };
}

/** "domingo 10 de enero de 2027" */
export function formatLongDate(date: string) {
  const { day, month, weekday, year } = dateParts(date);
  return `${weekday} ${day} de ${month} de ${year}`;
}

/** How long is left to apply: "Cierra hoy", "Queda 1 día", "Quedan 18 días". */
export function timeLeftText(closesAt: string, today = todayIso()) {
  const days = daysBetween(today, closesAt);
  if (days < 0) return "Ya cerró";
  if (days === 0) return "Cierra hoy";
  return days === 1 ? "Queda 1 día" : `Quedan ${days} días`;
}

export type CalendarMonth = {
  /** "2027-01" */
  key: string;
  name: string;
  year: number;
  /** Weeks from Monday to Sunday; null outside the month. */
  weeks: (string | null)[][];
};

/** A month laid out in weeks, for `month` as "2027-01" or any date in it. */
export function calendarMonth(month: string): CalendarMonth {
  const [year, number] = month.split("-").map(Number);
  const key = month.slice(0, 7);
  const length = new Date(Date.UTC(year, number, 0)).getUTCDate();
  const lead = (new Date(Date.UTC(year, number - 1, 1)).getUTCDay() + 6) % 7;
  const cells: (string | null)[] = [
    ...Array<null>(lead).fill(null),
    ...Array.from(
      { length },
      (_, index) => `${key}-${String(index + 1).padStart(2, "0")}`,
    ),
  ];
  while (cells.length % 7) cells.push(null);
  return {
    key,
    name: dateParts(`${key}-01`).month,
    year,
    weeks: Array.from({ length: cells.length / 7 }, (_, week) =>
      cells.slice(week * 7, week * 7 + 7),
    ),
  };
}

/** "hoy", "ayer", "hace 3 días", "hace 2 semanas" or "el 4 ago 2026". */
export function relativePast(date: string, today = todayIso()) {
  const days = daysBetween(date, today);
  if (!Number.isFinite(days)) return "sin fecha";
  if (days <= 0) return "hoy";
  if (days === 1) return "ayer";
  if (days < 7) return `hace ${days} días`;
  if (days < 30) {
    const weeks = Math.floor(days / 7);
    return weeks === 1 ? "hace 1 semana" : `hace ${weeks} semanas`;
  }
  return `el ${formatShortDate(date)}`;
}
