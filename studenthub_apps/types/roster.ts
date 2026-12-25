export type AccountStatus =
  | "registered"
  | "password_sent"
  | "verified"
  | "disabled";

export type RestorableAccountStatus = Exclude<AccountStatus, "disabled">;

export interface RosterEntry {
  id: string;
  nim: string;
  full_name: string;
  ipb_email: string;
  status: AccountStatus;
  status_before_disabled: RestorableAccountStatus | null;
  password_sent_at: string | null;
  password_expires_at: string | null;
  verified_at: string | null;
  created_at: string;
}

export interface RosterFormInput {
  nim: string;
  full_name: string;
  ipb_email: string;
}

export interface RosterFieldErrors {
  nim?: string;
  full_name?: string;
  ipb_email?: string;
  general?: string;
}

export interface RosterCsvPreviewRow {
  rowNumber: number;
  rawNim: string;
  nim: string;
  full_name: string;
  ipb_email: string;
  valid: boolean;
  errors: string[];
}

export interface RosterCsvSummary {
  total: number;
  valid: number;
  invalid: number;
}

export interface RosterCsvParseResult {
  rows: RosterCsvPreviewRow[];
  summary: RosterCsvSummary;
  headerError?: string;
}
