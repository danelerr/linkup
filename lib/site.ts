/**
 * Public origin of the site, for canonical URLs, the sitemap and share
 * previews. BETTER_AUTH_URL must already match the public origin (see
 * .env.example); the request's own origin is only a local fallback, since
 * behind a proxy it can be an internal address.
 */
/**
 * On a developer's machine the same server answers as localhost and as
 * 127.0.0.1 (`npm run dev` prints the latter). Off Vercel, an origin is also
 * accepted under its other loopback name; anywhere else, nothing changes.
 */
export function localTwins(origin: string) {
  if (process.env.VERCEL) return [];
  const url = new URL(origin);
  if (url.hostname === "localhost") url.hostname = "127.0.0.1";
  else if (url.hostname === "127.0.0.1") url.hostname = "localhost";
  else return [];
  return [url.origin];
}

export function siteOrigin(fallback: string) {
  const configured = process.env.BETTER_AUTH_URL;
  if (!configured) return fallback;
  try {
    return new URL(configured).origin;
  } catch {
    return fallback;
  }
}
