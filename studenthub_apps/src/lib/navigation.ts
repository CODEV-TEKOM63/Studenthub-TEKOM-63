export type UserRole = "mahasiswa" | "pj_matkul" | "kurator" | "admin";

export interface NavItem {
  label: string;
  href: string;
  /** Nama ikon sederhana atau nanti bisa dihubungkan ke lucide-react */
  icon: "home" | "calendar" | "book" | "check-square" | "file-text" | "users" | "settings";
  roles: UserRole[];
  /** Tampilkan di bottom navigation mobile (maksimal 4-5 item agar muat di 360px) */
  mobile?: boolean;
}

/**
 * CATATAN KEAMANAN:
 * Daftar menu ini hanya untuk keperluan UX (menyembunyikan/menampilkan link).
 * Proteksi akses route dan data TETAP wajib dijaga di sisi server, guard, dan RLS.
 */
export const NAV_ITEMS: NavItem[] = [
  {
    label: "Hari Ini",
    href: "/today",
    icon: "home",
    roles: ["mahasiswa", "pj_matkul", "kurator", "admin"],
    mobile: true,
  },
  {
    label: "Jadwal",
    href: "/schedule",
    icon: "calendar",
    roles: ["mahasiswa", "pj_matkul", "kurator", "admin"],
    mobile: true,
  },
  {
    label: "Matkul",
    href: "/courses",
    icon: "book",
    roles: ["mahasiswa", "pj_matkul", "kurator", "admin"],
    mobile: true,
  },
  {
    label: "Tugas PJ",
    href: "/pj/tasks",
    icon: "check-square",
    roles: ["pj_matkul", "admin"],
    mobile: true,
  },
  {
    label: "Kurasi",
    href: "/curator/content",
    icon: "file-text",
    roles: ["kurator", "admin"],
    mobile: true,
  },
  {
    label: "Pengguna",
    href: "/admin/users",
    icon: "users",
    roles: ["admin"],
    mobile: false,
  },
  {
    label: "Pengaturan",
    href: "/settings",
    icon: "settings",
    roles: ["mahasiswa", "pj_matkul", "kurator", "admin"],
    mobile: false,
  },
];

export function getNavItemsByRole(role: UserRole): NavItem[] {
  return NAV_ITEMS.filter((item) => item.roles.includes(role));
}

export function getMobileNavItemsByRole(role: UserRole): NavItem[] {
  return getNavItemsByRole(role)
    .filter((item) => item.mobile)
    .slice(0, 5);
}

export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}