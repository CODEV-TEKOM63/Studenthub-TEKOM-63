import type {
  RosterCsvParseResult,
  RosterCsvPreviewRow,
  RosterEntry,
  RosterFieldErrors,
  RosterFormInput,
} from "@/types/roster";

export const NIM_REGEX = /^[A-Z][0-9]{10}$/;
export const IPB_EMAIL_REGEX = /^[a-z0-9._-]+@apps\.ipb\.ac\.id$/;

export const MSG_EMAIL_DOMAIN =
  "Email harus menggunakan domain @apps.ipb.ac.id";
export const MSG_DUPLICATE = "NIM atau email sudah terdaftar";
export const MSG_NIM_FORMAT =
  "NIM harus 11 karakter: 1 huruf kapital diikuti 10 digit angka (contoh: J0404269001)";
export const MSG_NAME_REQUIRED = "Nama lengkap wajib diisi";
export const MSG_NIM_REQUIRED = "NIM wajib diisi";
export const MSG_EMAIL_REQUIRED = "Email IPB wajib diisi";

export function normalizeNim(raw: string): string {
  return raw.trim().toUpperCase();
}

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function validateRosterInput(
  input: RosterFormInput,
  existingEntries: Pick<RosterEntry, "id" | "nim" | "ipb_email">[],
  options?: { excludeId?: string }
): {
  valid: boolean;
  normalized: RosterFormInput;
  errors: RosterFieldErrors;
} {
  const normalized: RosterFormInput = {
    nim: normalizeNim(input.nim),
    full_name: input.full_name.trim(),
    ipb_email: normalizeEmail(input.ipb_email),
  };

  const errors: RosterFieldErrors = {};

  if (!normalized.nim) {
    errors.nim = MSG_NIM_REQUIRED;
  } else if (!NIM_REGEX.test(normalized.nim)) {
    errors.nim = MSG_NIM_FORMAT;
  }

  if (!normalized.full_name) {
    errors.full_name = MSG_NAME_REQUIRED;
  } else if (normalized.full_name.length < 2) {
    errors.full_name = "Nama lengkap minimal 2 karakter";
  }

  if (!normalized.ipb_email) {
    errors.ipb_email = MSG_EMAIL_REQUIRED;
  } else if (!IPB_EMAIL_REGEX.test(normalized.ipb_email)) {
    errors.ipb_email = MSG_EMAIL_DOMAIN;
  }

  const others = options?.excludeId
    ? existingEntries.filter((entry) => entry.id !== options.excludeId)
    : existingEntries;

  const nimDuplicate =
    Boolean(normalized.nim) &&
    !errors.nim &&
    others.some((entry) => entry.nim === normalized.nim);
  const emailDuplicate =
    Boolean(normalized.ipb_email) &&
    !errors.ipb_email &&
    others.some((entry) => entry.ipb_email === normalized.ipb_email);

  if (nimDuplicate || emailDuplicate) {
    errors.general = MSG_DUPLICATE;
    if (nimDuplicate) errors.nim = MSG_DUPLICATE;
    if (emailDuplicate) errors.ipb_email = MSG_DUPLICATE;
  }

  return {
    valid: Object.keys(errors).length === 0,
    normalized,
    errors,
  };
}

/**
 * Parse a single CSV line handling basic double-quoted fields and escaped quotes ("").
 */
function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];

    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      result.push(current);
      current = "";
    } else {
      current += char;
    }
  }

  result.push(current);
  return result;
}

const NIM_HEADERS = new Set(["nim"]);
const NAME_HEADERS = new Set(["full_name", "nama", "nama_lengkap", "name"]);
const EMAIL_HEADERS = new Set(["ipb_email", "email", "email_ipb"]);

/**
 * Parse and validate CSV text client-side for roster import preview (REQ-01).
 * Note: Server-side validation must always be repeated on real DB integration.
 */
export function parseRosterCsv(
  csvText: string,
  existingEntries: Pick<RosterEntry, "nim" | "ipb_email">[]
): RosterCsvParseResult {
  const cleaned = csvText.replace(/^\uFEFF/, "");
  const rawLines = cleaned.split(/\r?\n/);

  const nonEmptyWithLineNumber = rawLines
    .map((line, index) => ({ line, rowNumber: index + 1 }))
    .filter(({ line }) => line.trim().length > 0);

  if (nonEmptyWithLineNumber.length === 0) {
    return {
      rows: [],
      summary: { total: 0, valid: 0, invalid: 0 },
      headerError: "File CSV kosong. Sertakan header nim,full_name,ipb_email.",
    };
  }

  const headerLine = nonEmptyWithLineNumber[0];
  const headers = parseCsvLine(headerLine.line).map((h) =>
    h.trim().toLowerCase().replace(/\s+/g, "_")
  );

  const nimIdx = headers.findIndex((h) => NIM_HEADERS.has(h));
  const nameIdx = headers.findIndex((h) => NAME_HEADERS.has(h));
  const emailIdx = headers.findIndex((h) => EMAIL_HEADERS.has(h));

  const missingColumns: string[] = [];
  if (nimIdx === -1) missingColumns.push("nim");
  if (nameIdx === -1) missingColumns.push("full_name / nama");
  if (emailIdx === -1) missingColumns.push("ipb_email / email");

  if (missingColumns.length > 0) {
    return {
      rows: [],
      summary: { total: 0, valid: 0, invalid: 0 },
      headerError: `Header kolom tidak lengkap: ${missingColumns.join(", ")} tidak ditemukan.`,
    };
  }

  const dataLines = nonEmptyWithLineNumber.slice(1);
  if (dataLines.length === 0) {
    return {
      rows: [],
      summary: { total: 0, valid: 0, invalid: 0 },
      headerError: "File CSV tidak memiliki baris data di bawah header.",
    };
  }

  const existingNims = new Set(existingEntries.map((e) => normalizeNim(e.nim)));
  const existingEmails = new Set(
    existingEntries.map((e) => normalizeEmail(e.ipb_email))
  );
  const seenCsvNims = new Set<string>();
  const seenCsvEmails = new Set<string>();

  const rows: RosterCsvPreviewRow[] = dataLines.map(({ line, rowNumber }) => {
    const cols = parseCsvLine(line);
    const rawNim = cols[nimIdx] ?? "";
    const rawName = cols[nameIdx] ?? "";
    const rawEmail = cols[emailIdx] ?? "";

    const nim = normalizeNim(rawNim);
    const full_name = rawName.trim();
    const ipb_email = normalizeEmail(rawEmail);
    const errors: string[] = [];

    if (cols.length < Math.max(nimIdx, nameIdx, emailIdx) + 1) {
      errors.push("Kolom tidak lengkap");
    }

    if (!nim) {
      errors.push(MSG_NIM_REQUIRED);
    } else if (!NIM_REGEX.test(nim)) {
      errors.push("Format NIM tidak valid (harus 1 huruf + 10 digit)");
    } else if (existingNims.has(nim)) {
      errors.push("NIM sudah terdaftar di roster");
    } else if (seenCsvNims.has(nim)) {
      errors.push("NIM duplikat di dalam CSV");
    }

    if (!full_name) {
      errors.push(MSG_NAME_REQUIRED);
    }

    if (!ipb_email) {
      errors.push(MSG_EMAIL_REQUIRED);
    } else if (!IPB_EMAIL_REGEX.test(ipb_email)) {
      errors.push(MSG_EMAIL_DOMAIN);
    } else if (existingEmails.has(ipb_email)) {
      errors.push("Email IPB sudah terdaftar di roster");
    } else if (seenCsvEmails.has(ipb_email)) {
      errors.push("Email IPB duplikat di dalam CSV");
    }

    if (nim) seenCsvNims.add(nim);
    if (ipb_email) seenCsvEmails.add(ipb_email);

    return {
      rowNumber,
      rawNim,
      nim,
      full_name,
      ipb_email,
      valid: errors.length === 0,
      errors,
    };
  });

  const validCount = rows.filter((r) => r.valid).length;
  return {
    rows,
    summary: {
      total: rows.length,
      valid: validCount,
      invalid: rows.length - validCount,
    },
  };
}
