import type { KindKey } from "@/lib/kinds";

/** Steps counted in the browser; the rest of the path is already saved data. */
export const countedSteps = ["busqueda", "ficha", "sitio_oficial"] as const;
export type CountedStep = (typeof countedSteps)[number];

const counted = new Set<string>();

/**
 * Adds one to today's total for a step. `id` only avoids counting the same
 * thing twice while the page is open; it never leaves the browser.
 */
export function countStep(step: CountedStep, id: string, kind: KindKey | "" = "") {
  const key = `${step}:${id}`;
  if (counted.has(key)) return;
  counted.add(key);
  navigator.sendBeacon?.(
    "/api/recorrido",
    new Blob([JSON.stringify({ step, kind })], { type: "application/json" }),
  );
}
