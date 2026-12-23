const LIVE_SITE = "https://nayo.market";

function hostOf(value?: string): string | null {
  if (!value) return null;
  try {
    return new URL(value.includes("://") ? value : `https://${value}`).host;
  } catch {
    return null;
  }
}

/**
 * Where Stripe sends the customer back to. The Origin header can be forged, so
 * it is only used when it names one of our own addresses.
 */
export function siteOrigin(request: Request): string {
  const origin = request.headers.get("origin") ?? "";
  const host = hostOf(origin);
  const ours = new Set(
    [
      "nayo.market",
      "www.nayo.market",
      process.env.NEXT_PUBLIC_SITE_URL,
      process.env.VERCEL_URL,
      process.env.VERCEL_BRANCH_URL,
      process.env.VERCEL_PROJECT_PRODUCTION_URL,
    ].map(hostOf)
  );
  if (host && ours.has(host) && origin.startsWith("https://")) return `https://${host}`;

  if (process.env.NODE_ENV !== "production") {
    if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return origin;
    return process.env.NEXT_PUBLIC_SITE_URL || "http://127.0.0.1:3000";
  }

  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  return configured?.startsWith("https://") ? configured.replace(/\/$/, "") : LIVE_SITE;
}
