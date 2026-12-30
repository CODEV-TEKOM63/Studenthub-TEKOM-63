import { describe, expect, it } from "vitest";
import {
  addWibDays,
  formatWibDate,
  getReminderKind,
  getWibDayBounds,
  getWibRelativeDay,
  getWibWindow,
} from "@/lib/utils/date";

describe("WIB date helpers (Asia/Jakarta)", () => {
  it("handles WIB midnight boundary accurately regardless of UTC date", () => {
    // 2026-12-29T16:59:59Z === 2026-12-29 23:59:59 WIB
    const beforeWibMidnight = new Date("2026-12-29T16:59:59.000Z");
    expect(formatWibDate(beforeWibMidnight)).toBe("2026-12-29");

    const beforeWindow = getWibWindow(beforeWibMidnight);
    expect(beforeWindow.today).toBe("2026-12-29");
    expect(beforeWindow.start.toISOString()).toBe("2026-12-28T17:00:00.000Z");
    expect(beforeWindow.end.toISOString()).toBe("2027-01-01T17:00:00.000Z");

    // 2026-12-29T17:00:00Z === 2026-12-30 00:00:00 WIB
    const atWibMidnight = new Date("2026-12-29T17:00:00.000Z");
    expect(formatWibDate(atWibMidnight)).toBe("2026-12-30");

    const afterWindow = getWibWindow(atWibMidnight);
    expect(afterWindow.today).toBe("2026-12-30");
    expect(afterWindow.start.toISOString()).toBe("2026-12-29T17:00:00.000Z");
    expect(afterWindow.end.toISOString()).toBe("2027-01-02T17:00:00.000Z");
  });

  it("computes exact 24-hour UTC bounds for a WIB calendar date", () => {
    const bounds = getWibDayBounds("2026-12-31");
    expect(bounds.start.toISOString()).toBe("2026-12-30T17:00:00.000Z");
    expect(bounds.end.toISOString()).toBe("2026-12-31T17:00:00.000Z");
    expect(addWibDays("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("classifies Hari-H (D-0), H-1 (D-1), H-2 (D-2), and H-3 (D-3) across year boundary", () => {
    // 2026-12-29 23:30:00 WIB
    const now = new Date("2026-12-29T16:30:00.000Z");

    // Hari-H: 2026-12-29 23:59 WIB
    expect(getWibRelativeDay("2026-12-29T16:59:00.000Z", now)).toBe(0);
    expect(getReminderKind("2026-12-29T16:59:00.000Z", now)).toBe("D-0");

    // H-1: 2026-12-30 00:05 WIB (hanya 35 menit lagi, tapi sudah beda hari WIB)
    expect(getWibRelativeDay("2026-12-29T17:05:00.000Z", now)).toBe(1);
    expect(getReminderKind("2026-12-29T17:05:00.000Z", now)).toBe("D-1");

    // H-2: didukung sesuai preferensi REQ-27
    expect(getWibRelativeDay("2026-12-31", now)).toBe(2);
    expect(getReminderKind("2026-12-31", now)).toBe("D-2");

    // H-3: 2027-01-01 (lintas tahun)
    expect(getWibRelativeDay("2027-01-01", now)).toBe(3);
    expect(getReminderKind("2027-01-01", now)).toBe("D-3");

    // H-4: di luar jadwal pengingat (D-0 sampai D-3)
    expect(getWibRelativeDay("2027-01-02", now)).toBe(4);
    expect(getReminderKind("2027-01-02", now)).toBeNull();

    // Overdue
    expect(getWibRelativeDay("2026-12-28", now)).toBe(-1);
    expect(getReminderKind("2026-12-28", now)).toBeNull();
  });

  it("rejects impossible calendar YYYY-MM-DD strings", () => {
    const now = new Date("2026-12-29T00:00:00.000Z");
    for (const invalid of ["2026-02-30", "2026-13-45", "not-a-date"]) {
      expect(() => addWibDays(invalid, 1)).toThrow();
      expect(() => getWibDayBounds(invalid)).toThrow();
      expect(() => getWibRelativeDay(invalid, now)).toThrow();
    }
  });

  it("rejects timestamps without explicit timezone offset or with impossible calendar dates", () => {
    const now = new Date("2027-01-10T00:00:00.000Z");
    for (const invalidTimestamp of [
      "2027-01-10T23:59",
      "2027-01-10T23:59:00",
      "2027-02-30T23:59:00+07:00",
      "2027-04-31T10:00:00Z",
    ]) {
      expect(() => getWibRelativeDay(invalidTimestamp, now)).toThrow(
        RangeError,
      );
      expect(() => getReminderKind(invalidTimestamp, now)).toThrow(RangeError);
    }
  });
});
