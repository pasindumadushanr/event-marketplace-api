export function normalizeVendorCardCover(value: unknown) {
  const frame = value && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown> : {};
  const bounded = (n: unknown, min: number, max: number, fallback: number) =>
    typeof n === 'number' && Number.isFinite(n) ? Math.round(Math.max(min, Math.min(max, n))) : fallback;
  return frame.mode === 'fill'
    ? { mode: 'fill', x: bounded(frame.x, 0, 100, 50), y: bounded(frame.y, 0, 100, 50), zoom: bounded(frame.zoom, 100, 250, 100) }
    : { mode: 'fit', x: 50, y: 50, zoom: 100 };
}

export function mergeProfileSettings(
  previous: Record<string, any>,
  changes: Record<string, any>,
): Record<string, any> {
  const result = { ...previous };
  for (const [key, value] of Object.entries(changes)) {
    if (['__proto__', 'constructor', 'prototype'].includes(key)) continue;
    result[key] =
      value && typeof value === 'object' && !Array.isArray(value)
        ? mergeProfileSettings(
            result[key] &&
              typeof result[key] === 'object' &&
              !Array.isArray(result[key])
              ? result[key]
              : {},
            value,
          )
        : value;
  }
  return result;
}

export const vendorAvailabilityFields = ['blockedDates', 'manuallyBookedDates'] as const;

export function isAvailabilityDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const timestamp = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(timestamp.getTime()) && timestamp.toISOString().slice(0, 10) === value;
}

export function vendorUnavailableDates(settings: Record<string, unknown> | null | undefined): string[] {
  return vendorAvailabilityFields.flatMap((field) => {
    const dates = settings?.[field];
    return Array.isArray(dates) ? dates.filter(isAvailabilityDate) : [];
  });
}
