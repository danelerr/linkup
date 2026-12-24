/**
 * Fonts for the share images. `next/font` serves WOFF2 to browsers, which
 * `next/og` cannot read, so the same families are asked to Google Fonts as
 * TTF, once per server instance. Without them the image still renders, in
 * the font that comes with `next/og`.
 */
const wanted = [
  { name: "Bricolage", family: "Bricolage+Grotesque:wght@700", weight: 700 },
  { name: "Lato", family: "Lato:wght@700", weight: 700 },
  { name: "Raleway", family: "Raleway:wght@800", weight: 800 },
] as const;

type ShareFont = {
  name: string;
  data: ArrayBuffer;
  weight: 700 | 800;
  style: "normal";
};

async function load({ name, family, weight }: (typeof wanted)[number]): Promise<ShareFont> {
  const signal = AbortSignal.timeout(4000);
  const css = await fetch(`https://fonts.googleapis.com/css2?family=${family}`, { signal });
  const url = (await css.text()).match(
    /url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\) format\('truetype'\)/,
  )?.[1];
  if (!css.ok || !url) throw new Error(`No TTF for ${name}`);
  const file = await fetch(url, { signal });
  if (!file.ok) throw new Error(`No TTF for ${name}`);
  return { name, data: await file.arrayBuffer(), weight, style: "normal" };
}

let ready: Promise<ShareFont[]> | undefined;

export function shareFonts() {
  ready ??= Promise.all(wanted.map(load)).catch(() => {
    // Try again with the next image instead of keeping the failure.
    ready = undefined;
    return [];
  });
  return ready;
}
