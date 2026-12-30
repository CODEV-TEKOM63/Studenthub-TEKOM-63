import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { extractTrustedIp, hashIp, isValidIp } from "@/lib/auth/ip";

const APP_ROOT = path.resolve(import.meta.dirname, "../..");

describe("server-only HMAC IP helper", () => {
  it('starts src/lib/auth/ip.ts with import "server-only"', () => {
    const ipHelperPath = path.join(APP_ROOT, "src/lib/auth/ip.ts");
    const content = fs.readFileSync(ipHelperPath, "utf8").trimStart();
    expect(content).toMatch(/^import\s+["']server-only["'];?/);
  });

  it("extracts and validates client IP from trusted headers", () => {
    const forwardedHeaders = new Headers({
      "x-forwarded-for": "203.0.113.10, 10.0.0.1",
      "x-real-ip": "198.51.100.5",
    });
    expect(extractTrustedIp(forwardedHeaders)).toBe("203.0.113.10");

    const realIpHeaders = new Headers({
      "x-real-ip": "2001:db8::1",
    });
    expect(extractTrustedIp(realIpHeaders)).toBe("2001:db8::1");

    expect(() => extractTrustedIp(new Headers())).toThrow(/IP request/);
    expect(() =>
      extractTrustedIp(new Headers({ "x-forwarded-for": "not-an-ip" })),
    ).toThrow(/IP request/);
  });

  it("computes HMAC-SHA256 using secret and differs from plain SHA-256", () => {
    const ip = "203.0.113.42";
    const secretA = "test-ip-hash-secret-a";
    const secretB = "test-ip-hash-secret-b";

    const hashA1 = hashIp(ip, secretA);
    const hashA2 = hashIp(ip, secretA);
    const hashB = hashIp(ip, secretB);
    const plainSha256 = createHash("sha256").update(ip).digest("hex");

    expect(hashA1).toMatch(/^[a-f0-9]{64}$/);
    expect(hashA1).toBe(hashA2);
    expect(hashA1).not.toBe(hashB);
    expect(hashA1).not.toBe(plainSha256);
    expect(hashA1).not.toContain(ip);

    expect(isValidIp("127.0.0.1")).toBe(true);
    expect(isValidIp("invalid")).toBe(false);
    expect(() => hashIp(ip, "")).toThrow(/IP_HASH_SECRET/);
    expect(() => hashIp("invalid-ip", secretA)).toThrow(/IP address/);
  });
});
