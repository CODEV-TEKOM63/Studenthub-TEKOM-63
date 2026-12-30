import "server-only";

import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { headers } from "next/headers";

type HeaderReader = Pick<Headers, "get">;

/** Memvalidasi apakah string merupakan alamat IPv4 atau IPv6 yang valid. */
export function isValidIp(ip: string): boolean {
  return ip.length > 0 && isIP(ip) !== 0;
}

/**
 * Mengambil dan memvalidasi IP klien dari header request server tepercaya
 * (`x-forwarded-for` entri pertama, lalu fallback `x-real-ip`).
 * Tidak menerima `ipAddress` dari input client agar tidak bisa dipalsukan (REQ-03, REQ-05).
 */
export function extractTrustedIp(headerStore: HeaderReader): string {
  const forwarded = headerStore.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = headerStore.get("x-real-ip")?.trim();
  const ip = forwarded || realIp || "";

  if (!isValidIp(ip)) {
    throw new Error("IP request tidak tersedia atau tidak valid.");
  }

  return ip;
}

/**
 * Menghasilkan pseudonym IP memakai HMAC-SHA256 dengan `IP_HASH_SECRET`.
 * Mencegah penyimpanan IP mentah dan menghindari plain SHA-256 tanpa secret.
 */
export function hashIp(ip: string, secret: string): string {
  const trimmedIp = ip.trim();
  if (!isValidIp(trimmedIp)) {
    throw new Error("IP address tidak valid untuk hashing.");
  }

  const trimmedSecret = secret.trim();
  if (!trimmedSecret) {
    throw new Error("IP_HASH_SECRET wajib diisi di server.");
  }

  return createHmac("sha256", trimmedSecret).update(trimmedIp).digest("hex");
}

/** Membaca IP klien langsung dari `next/headers` pada runtime server. */
export async function getRequestIp(): Promise<string> {
  const headerStore = await headers();
  return extractTrustedIp(headerStore);
}

/**
 * Mengambil IP dari request server lalu mengembalikan hash HMAC-SHA256-nya
 * menggunakan `process.env.IP_HASH_SECRET` untuk pencatatan `auth_attempts`.
 */
export async function getRequestIpHash(): Promise<string> {
  const secret = process.env.IP_HASH_SECRET;
  if (!secret || !secret.trim()) {
    throw new Error("IP_HASH_SECRET wajib diisi di server.");
  }

  const ip = await getRequestIp();
  return hashIp(ip, secret);
}
