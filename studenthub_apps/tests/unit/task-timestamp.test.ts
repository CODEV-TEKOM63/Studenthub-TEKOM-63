import { describe, expect, it } from "vitest";
import { parseTimestamp } from "@/lib/utils/task-timestamp";

describe("parseTimestamp", () => {
  it.each([
    ["2026-12-25T00:00:00+07:00", Date.UTC(2026, 11, 24, 17)],
    ["2026-12-24T17:00:00Z", Date.UTC(2026, 11, 24, 17)],
    ["2026-12-24T22:30:00+05:30", Date.UTC(2026, 11, 24, 17)],
    ["2026-12-24T13:30:00-03:30", Date.UTC(2026, 11, 24, 17)],
    ["2026-03-01T00:00:00+07:00", Date.UTC(2026, 1, 28, 17)],
    ["2026-12-31T23:59:59-01:00", Date.UTC(2027, 0, 1, 0, 59, 59)],
    ["2024-02-29T12:00:00Z", Date.UTC(2024, 1, 29, 12)],
    ["2000-02-29T00:00:00Z", Date.UTC(2000, 1, 29)],
    ["2026-12-24T10:00:00.5+07:00", Date.UTC(2026, 11, 24, 3, 0, 0, 500)],
    ["2026-12-24T23:59:59.999Z", Date.UTC(2026, 11, 24, 23, 59, 59, 999)],
    ["1970-01-01T00:00:00Z", 0],
  ])("menghasilkan epoch milidetik yang tepat untuk %s", (value, expected) => {
    expect(parseTimestamp(value, "dueAt")).toBe(expected);
  });

  it("menghasilkan instan sama untuk tengah malam WIB dan pukul 17 UTC sehari sebelumnya", () => {
    const wib = parseTimestamp("2026-12-25T00:00:00+07:00", "dueAt");
    const utc = parseTimestamp("2026-12-24T17:00:00Z", "now");
    expect(wib).toBe(utc);
  });

  it.each([
    "",
    "bukan-timestamp",
    "2026-12-24",
    "2026-12-24T10:00:00",
    "2026-12-24T10:00Z",
    "2026-12-24 10:00:00Z",
    "2026-12-24T10:00:00+0700",
    "2026-12-24T10:00:00Z\n",
    "2026-02-30T10:00:00Z",
    "2025-02-29T12:00:00Z",
    "1900-02-29T12:00:00Z",
    "2026-00-01T00:00:00Z",
    "2026-13-01T00:00:00Z",
    "2026-04-00T00:00:00Z",
    "2026-04-31T00:00:00+07:00",
    "2026-12-32T00:00:00Z",
    "2026-12-24T24:00:00Z",
    "2026-12-24T10:60:00Z",
    "2026-12-24T10:00:60Z",
    "2026-12-24T10:00:00+24:00",
    "2026-12-24T10:00:00+07:60",
    "2026-12-24T10:00:00-03:99",
  ])("menolak %j dengan RangeError yang menyebut field", (value) => {
    const parse = () => parseTimestamp(value, "dueAt (task T1)");
    expect(parse).toThrow(RangeError);
    expect(parse).toThrow("dueAt (task T1)");
  });
});
