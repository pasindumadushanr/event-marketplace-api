/** Only the API-hosted consent form needs its own origin during a host change. */
export function isDriveConsentPost(
  method: string,
  path: string,
  origin: string,
  configured: string | undefined,
) {
  if (method !== 'POST' || path !== '/memories/connect' || origin !== configured)
    return false;
  try {
    const url = new URL(origin);
    return url.protocol === 'https:' && url.origin === origin;
  } catch {
    return false;
  }
}

/** Keep production links on the official domain during the domain migration.
 * Explicit local-development and non-legacy origins remain configurable. */
export function frontendUrl() {
  const canonical = 'https://nakathata.lk';
  try {
    const url = new URL(process.env.FRONTEND_URL || canonical);
    if (!['http:', 'https:'].includes(url.protocol)) return canonical;
    if (
      [
        'luxeevents.fun',
        'www.luxeevents.fun',
        'www.nakathata.lk',
        'event-marketplace-web-woad.vercel.app',
      ].includes(url.hostname)
    )
      return canonical;
    return url.origin;
  } catch {
    return canonical;
  }
}
