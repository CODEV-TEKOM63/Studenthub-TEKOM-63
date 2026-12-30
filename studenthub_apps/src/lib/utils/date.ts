import { formatInTimeZone, fromZonedTime } from "date-fns-tz";
import { parseTimestamp } from "@/lib/utils/task-timestamp";
import type { ReminderKind } from "@/types/shared";

export const WIB_TIMEZONE = "Asia/Jakarta";

const YMD_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Memformat `Date` menjadi label tanggal kalender `YYYY-MM-DD` di zona WIB (`Asia/Jakarta`)
 * menggunakan `formatInTimeZone` agar tidak terpengaruh timezone server (UTC).
 */
export function formatWibDate(date: Date): string {
  return formatInTimeZone(date, WIB_TIMEZONE, "yyyy-MM-dd");
}

function parseYmdParts(ymd: string): [number, number, number] {
  if (!YMD_REGEX.test(ymd)) {
    throw new Error(`Invalid YYYY-MM-DD date string: "${ymd}"`);
  }
  const [year, month, day] = ymd.split("-").map(Number);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    throw new Error(`Invalid calendar date string: "${ymd}"`);
  }
  return [year, month, day];
}

/**
 * Menambahkan `days` hari kalender ke tanggal `YYYY-MM-DD` secara murni di UTC
 * sehingga aman lintas pergantian bulan/tahun tanpa drift timezone server.
 */
export function addWibDays(ymd: string, days: number): string {
  const [year, month, day] = parseYmdParts(ymd);
  return new Date(Date.UTC(year, month - 1, day + days))
    .toISOString()
    .slice(0, 10);
}

/**
 * Mengembalikan batas timestamp UTC `[start, end)` untuk satu hari penuh di WIB
 * (`00:00:00 WIB` sampai `00:00:00 WIB` hari berikutnya) lewat `fromZonedTime`.
 */
export function getWibDayBounds(ymd: string): { start: Date; end: Date } {
  parseYmdParts(ymd);
  return {
    start: fromZonedTime(`${ymd}T00:00:00`, WIB_TIMEZONE),
    end: fromZonedTime(`${addWibDays(ymd, 1)}T00:00:00`, WIB_TIMEZONE),
  };
}

/**
 * Menghasilkan label tanggal hari ini di WIB dan rentang query 4 hari
 * `[hari ini 00:00 WIB, hari ini + 4 hari 00:00 WIB)` untuk kebutuhan reminder
 * Hari-H (D-0), H-1 (D-1), H-2 (D-2), hingga H-3 (D-3) sesuai Design §6 (REQ-23, REQ-27, REQ-42).
 */
export function getWibWindow(now: Date = new Date()): {
  today: string;
  start: Date;
  end: Date;
} {
  const today = formatWibDate(now);
  return {
    today,
    start: fromZonedTime(`${today}T00:00:00`, WIB_TIMEZONE),
    end: fromZonedTime(`${addWibDays(today, 4)}T00:00:00`, WIB_TIMEZONE),
  };
}

function toWibYmd(target: Date | string): string {
  if (typeof target === "string") {
    const trimmed = target.trim();
    if (YMD_REGEX.test(trimmed)) {
      parseYmdParts(trimmed);
      return trimmed;
    }
    const instant = parseTimestamp(trimmed, "target");
    return formatWibDate(new Date(instant));
  }
  if (Number.isNaN(target.getTime())) {
    throw new RangeError("Invalid target Date instance");
  }
  return formatWibDate(target);
}

function ymdToUtcMidnightMs(ymd: string): number {
  const [year, month, day] = parseYmdParts(ymd);
  return Date.UTC(year, month - 1, day);
}

/**
 * Menghitung selisih hari kalender WIB antara `target` dan `now` (`target - today`).
 * Nilai: `0` = Hari-H, `1` = H-1, `3` = H-3, negatif = sudah lewat (terlambat).
 */
export function getWibRelativeDay(
  target: Date | string,
  now: Date = new Date(),
): number {
  const todayYmd = formatWibDate(now);
  const targetYmd = toWibYmd(target);
  return Math.round(
    (ymdToUtcMidnightMs(targetYmd) - ymdToUtcMidnightMs(todayYmd)) / MS_PER_DAY,
  );
}

/**
 * Memetakan deadline `target` terhadap `now` (zona WIB) ke jenis pengingat
 * `"D-0"`, `"D-1"`, `"D-2"`, `"D-3"`, atau `null` bila di luar jadwal pengingat.
 */
export function getReminderKind(
  target: Date | string,
  now: Date = new Date(),
): ReminderKind | null {
  const diffDays = getWibRelativeDay(target, now);
  if (diffDays === 0) return "D-0";
  if (diffDays === 1) return "D-1";
  if (diffDays === 2) return "D-2";
  if (diffDays === 3) return "D-3";
  return null;
}
