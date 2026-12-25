import type { RosterEntry } from "@/types/roster";

/**
 * Fictional TEK 63 roster dataset for S1-RAF-1 mock UI.
 * Never store real student NIM, names, or IPB emails in the repository.
 */
export const MOCK_ROSTER_ENTRIES: RosterEntry[] = [
  {
    id: "roster-001",
    nim: "J0404269001",
    full_name: "Alya Pratama (Fiktif)",
    ipb_email: "alya.pratama@apps.ipb.ac.id",
    status: "verified",
    status_before_disabled: null,
    password_sent_at: "2026-12-20T02:15:00Z",
    password_expires_at: "2026-12-27T02:15:00Z",
    verified_at: "2026-12-20T03:00:00Z",
    created_at: "2026-12-19T08:00:00Z",
  },
  {
    id: "roster-002",
    nim: "J0404269002",
    full_name: "Bima Saputra (Fiktif)",
    ipb_email: "bima.saputra@apps.ipb.ac.id",
    status: "password_sent",
    status_before_disabled: null,
    password_sent_at: "2026-12-22T01:40:00Z",
    password_expires_at: "2026-12-29T01:40:00Z",
    verified_at: null,
    created_at: "2026-12-19T08:05:00Z",
  },
  {
    id: "roster-003",
    nim: "J0404269003",
    full_name: "Citra Kusuma (Fiktif)",
    ipb_email: "citra.kusuma@apps.ipb.ac.id",
    status: "registered",
    status_before_disabled: null,
    password_sent_at: null,
    password_expires_at: null,
    verified_at: null,
    created_at: "2026-12-19T08:10:00Z",
  },
  {
    id: "roster-004",
    nim: "J0404269004",
    full_name: "Dimas Nugroho (Fiktif)",
    ipb_email: "dimas.nugroho@apps.ipb.ac.id",
    status: "verified",
    status_before_disabled: null,
    password_sent_at: "2026-12-20T04:10:00Z",
    password_expires_at: "2026-12-27T04:10:00Z",
    verified_at: "2026-12-20T05:00:00Z",
    created_at: "2026-12-19T08:15:00Z",
  },
  {
    id: "roster-005",
    nim: "J0404269005",
    full_name: "Eka Wulandari (Fiktif)",
    ipb_email: "eka.wulandari@apps.ipb.ac.id",
    status: "disabled",
    status_before_disabled: "verified",
    password_sent_at: "2026-12-18T09:00:00Z",
    password_expires_at: "2026-12-25T09:00:00Z",
    verified_at: "2026-12-18T10:20:00Z",
    created_at: "2026-12-18T07:30:00Z",
  },
  {
    id: "roster-006",
    nim: "J0404269006",
    full_name: "Farhan Hidayat (Fiktif)",
    ipb_email: "farhan.hidayat@apps.ipb.ac.id",
    status: "registered",
    status_before_disabled: null,
    password_sent_at: null,
    password_expires_at: null,
    verified_at: null,
    created_at: "2026-12-19T08:25:00Z",
  },
  {
    id: "roster-007",
    nim: "J0404269007",
    full_name: "Gita Maharani (Fiktif)",
    ipb_email: "gita.maharani@apps.ipb.ac.id",
    status: "password_sent",
    status_before_disabled: null,
    password_sent_at: "2026-12-23T06:00:00Z",
    password_expires_at: "2026-12-30T06:00:00Z",
    verified_at: null,
    created_at: "2026-12-19T08:30:00Z",
  },
  {
    id: "roster-008",
    nim: "J0404269008",
    full_name: "Hendra Wijaya (Fiktif)",
    ipb_email: "hendra.wijaya@apps.ipb.ac.id",
    status: "verified",
    status_before_disabled: null,
    password_sent_at: "2026-12-21T02:00:00Z",
    password_expires_at: "2026-12-28T02:00:00Z",
    verified_at: "2026-12-21T02:45:00Z",
    created_at: "2026-12-19T08:35:00Z",
  },
];

/**
 * Sample CSV covering valid rows, lowercase NIM normalization, blank lines,
 * invalid email domain, duplicate against existing roster, duplicate in CSV,
 * and missing columns.
 */
export const SAMPLE_ROSTER_CSV = `nim,full_name,ipb_email
j0404269011,Indah Permata (Fiktif),indah.permata@apps.ipb.ac.id
J0404269012,"Joko, Santoso (Fiktif)",joko.santoso@apps.ipb.ac.id

J0404269001,Duplikat Roster (Fiktif),duplikat.roster@apps.ipb.ac.id
J0404269013,Email Salah Domain,budi.salah@gmail.com
J0404269011,Duplikat Di CSV,indah.lain@apps.ipb.ac.id
J040426901,NIM Kurang Digit,nim.pendek@apps.ipb.ac.id
J0404269014,Kolom Hilang
`;
