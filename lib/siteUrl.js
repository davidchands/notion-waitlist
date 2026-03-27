/**
 * Canonical site origin for auth redirects (Supabase email links, OAuth).
 * Set NEXT_PUBLIC_SITE_URL in production (e.g. https://yourdomain.com) so
 * confirmation links never use localhost when that env is configured.
 */
export function getSiteUrl() {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  if (fromEnv) return fromEnv;
  if (typeof window !== "undefined") return window.location.origin;
  return "";
}
