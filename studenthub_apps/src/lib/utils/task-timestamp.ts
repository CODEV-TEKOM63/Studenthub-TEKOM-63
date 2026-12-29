export function parseTimestamp(value: string, field: string): number {
  const match =
    /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.exec(
      value,
    );
  if (!match || match[0] !== value) {
    throw new RangeError(
      `Invalid timestamp for ${field}: expected ISO 8601 with explicit offset`,
    );
  }

  const wallTime = new Date(`${match[1]}Z`);
  const instant = Date.parse(value);
  // Date.parse can normalize impossible dates such as 30 February.
  if (
    !Number.isFinite(instant) ||
    !Number.isFinite(wallTime.getTime()) ||
    wallTime.toISOString().slice(0, 19) !== match[1]
  ) {
    throw new RangeError(
      `Invalid timestamp for ${field}: invalid date, time, or offset`,
    );
  }
  return instant;
}
