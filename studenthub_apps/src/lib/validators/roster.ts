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
export const MSG_NAME_MIN_LENGTH = "Nama lengkap minimal 2 karakter";
export const MSG_NIM_REQUIRED = "NIM wajib diisi";
export const MSG_EMAIL_REQUIRED = "Email IPB wajib diisi";
export const MSG_CSV_UNCLOSED_QUOTE = 'Tanda kutip (") tidak ditutup';
export const MSG_CSV_MALFORMED_QUOTE = 'Format tanda kutip (") tidak valid';

export function normalizeNim(raw: string): string {
  return raw.trim().toUpperCase();
}

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function validateRosterInput(
  input: RosterFormInput,
  existingEntries: Pick<RosterEntry, "id" | "nim" | "ipb_email">[],
  options?: { excludeId?: string },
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
    errors.full_name = MSG_NAME_MIN_LENGTH;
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
 * Parse a single CSV line with strict RFC 4180 quote handling:
 * - Unquoted fields cannot contain double quotes (e.g. Ra"fl"i).
 * - Quoted fields must end at a comma or end-of-line (e.g. "Uji"Dua is invalid).
 * - Inside quoted fields, doubled quotes ("") represent a literal quote.
 */
function parseCsvLine(line: string): {
  fields: string[];
  unclosedQuote: boolean;
  malformedQuote: boolean;
} {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;
  let fieldStartedWithQuote = false;
  let afterClosingQuote = false;
  let malformedQuote = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];

    if (inQuotes) {
      if (char === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = false;
          afterClosingQuote = true;
        }
      } else {
        current += char;
      }
      continue;
    }

    if (char === ",") {
      fields.push(current);
      current = "";
      fieldStartedWithQuote = false;
      afterClosingQuote = false;
    } else if (afterClosingQuote) {
      // Unexpected characters after a closing quote before comma/EOL (e.g. "Uji"Dua)
      malformedQuote = true;
      current += char;
    } else if (char === '"') {
      if (current.length === 0 && !fieldStartedWithQuote) {
        inQuotes = true;
        fieldStartedWithQuote = true;
      } else {
        // Quote appearing in the middle of an unquoted field (e.g. Ra"fl"i)
        malformedQuote = true;
        current += char;
      }
    } else {
      current += char;
    }
  }

  fields.push(current);
  return { fields, unclosedQuote: inQuotes, malformedQuote };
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
  existingEntries: Pick<RosterEntry, "nim" | "ipb_email">[],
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
  const parsedHeader = parseCsvLine(headerLine.line);
  if (parsedHeader.unclosedQuote) {
    return {
      rows: [],
      summary: { total: 0, valid: 0, invalid: 0 },
      headerError: `Header CSV tidak valid: ${MSG_CSV_UNCLOSED_QUOTE}.`,
    };
  }
  if (parsedHeader.malformedQuote) {
    return {
      rows: [],
      summary: { total: 0, valid: 0, invalid: 0 },
      headerError: `Header CSV tidak valid: ${MSG_CSV_MALFORMED_QUOTE}.`,
    };
  }
  const headers = parsedHeader.fields.map((h) =>
    h.trim().toLowerCase().replace(/\s+/g, "_"),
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
    existingEntries.map((e) => normalizeEmail(e.ipb_email)),
  );
  const seenCsvNims = new Set<string>();
  const seenCsvEmails = new Set<string>();

  const rows: RosterCsvPreviewRow[] = dataLines.map(({ line, rowNumber }) => {
    const { fields: cols, unclosedQuote, malformedQuote } = parseCsvLine(line);
    const rawNim = cols[nimIdx] ?? "";
    const rawName = cols[nameIdx] ?? "";
    const rawEmail = cols[emailIdx] ?? "";

    const nim = normalizeNim(rawNim);
    const full_name = rawName.trim();
    const ipb_email = normalizeEmail(rawEmail);
    const errors: string[] = [];

    if (unclosedQuote) {
      errors.push(MSG_CSV_UNCLOSED_QUOTE);
    } else if (malformedQuote) {
      errors.push(MSG_CSV_MALFORMED_QUOTE);
    }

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
    } else if (full_name.length < 2) {
      errors.push(MSG_NAME_MIN_LENGTH);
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

    // Track only well-formed NIM/email values that appear on valid rows
    // so an invalid row does not falsely flag a subsequent valid row as duplicate.
    if (errors.length === 0) {
      if (nim) seenCsvNims.add(nim);
      if (ipb_email) seenCsvEmails.add(ipb_email);
    }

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
