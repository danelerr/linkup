"use client";

import { useEffect } from "react";
import type { KindKey } from "@/lib/kinds";
import { countStep, type CountedStep } from "@/lib/steps";

/** Counts that a page was opened. Draws nothing. */
export function CountStep({
  step,
  id,
  kind = "",
}: {
  step: CountedStep;
  id: string;
  kind?: KindKey | "";
}) {
  useEffect(() => countStep(step, id, kind), [step, id, kind]);
  return null;
}
