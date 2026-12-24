import type { KindKey } from "@/lib/kinds";

/**
 * Each kind's colors where the CSS variables do not reach: share images and
 * emails. Same values as `--color-*` and `--color-*-tint` in app/globals.css.
 */
export const kindColors: Record<
  KindKey,
  { ink: string; tint: string; strip: string; onStrip: string }
> = {
  beca: { ink: "#7d5100", tint: "#ffe68f", strip: "#ffd23f", onStrip: "#0f3151" },
  curso: { ink: "#4f30b5", tint: "#ddd4ff", strip: "#4f30b5", onStrip: "#fff" },
  inter: { ink: "#1a50a6", tint: "#cddfff", strip: "#1a50a6", onStrip: "#fff" },
  volun: { ink: "#17663a", tint: "#c6eed4", strip: "#17663a", onStrip: "#fff" },
  lider: { ink: "#9c4012", tint: "#ffd6be", strip: "#9c4012", onStrip: "#fff" },
  conc: { ink: "#a02456", tint: "#ffcfe1", strip: "#a02456", onStrip: "#fff" },
  pas: { ink: "#0a6068", tint: "#bde8e4", strip: "#0a6068", onStrip: "#fff" },
  emp: { ink: "#0f3151", tint: "#d5dfea", strip: "#0f3151", onStrip: "#fff" },
};
