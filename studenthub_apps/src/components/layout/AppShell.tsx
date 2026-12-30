"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  getMobileNavItemsByRole,
  getNavItemsByRole,
  isNavItemActive,
  type UserRole,
} from "@/lib/navigation";

interface AppShellProps {
  role: UserRole;
  userName?: string;
  onLogoutClick?: () => void;
  /** Slot untuk modal wajib ganti password dari fitur auth */
  passwordModalSlot?: ReactNode;
  children: ReactNode;
}

const ROLE_LABEL: Record<UserRole, string> = {
  mahasiswa: "Mahasiswa",
  pj_matkul: "PJ-Matkul",
  kurator: "Kurator",
  admin: "Admin",
};

export function AppShell({
  role,
  userName = "Pengguna",
  onLogoutClick,
  passwordModalSlot,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const desktopItems = getNavItemsByRole(role);
  const mobileItems = getMobileNavItemsByRole(role);

  return (
    <div className="flex min-h-screen w-full overflow-x-clip bg-slate-50 text-slate-900">
      {/* Sidebar Desktop */}
      <aside
        aria-label="Navigasi utama"
        className="hidden w-60 shrink-0 flex-col border-r border-slate-200 bg-white md:flex"
      >
        <div className="flex h-16 items-center border-b border-slate-200 px-5">
          <span className="text-lg font-bold tracking-tight text-[#00178a]">
            Studenthub
          </span>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {desktopItems.map((item) => {
            const active = isNavItemActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`group relative flex min-h-[44px] items-center gap-3 rounded-md px-3 text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#00178a]/40 ${
                  active
                    ? "bg-[#e7eef8] font-semibold text-[#00178a]"
                    : "text-slate-700 hover:translate-x-0.5 hover:bg-[#f2f6fc] hover:text-[#00178a]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-5 w-1 rounded-full transition-colors ${
                    active
                      ? "bg-[#00178a]"
                      : "bg-transparent group-hover:bg-[#00178a]/45"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-3">
          <div className="mb-2 px-3">
            <p className="truncate text-sm font-medium text-slate-900">
              {userName}
            </p>
            <p className="text-xs text-slate-500">{ROLE_LABEL[role]}</p>
          </div>
          <button
            type="button"
            onClick={onLogoutClick}
            className="flex min-h-[44px] w-full items-center justify-center rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#00178a]/40"
          >
            Keluar
          </button>
        </div>
      </aside>

      {/* Konten Utama */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar Desktop & Mobile */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 md:px-6">
          <div className="flex items-center gap-2">
            <span className="text-base font-bold text-[#00178a] md:hidden">
              Studenthub
            </span>
            <span className="hidden rounded-full bg-[#e7eef8] px-3 py-1 text-xs font-medium text-[#00178a] md:inline-flex">
              {ROLE_LABEL[role]}
            </span>
          </div>

          <button
            type="button"
            onClick={onLogoutClick}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#00178a]/40 md:hidden"
          >
            Keluar
          </button>
        </header>

        <main className="w-full min-w-0 flex-1 p-4 pb-24 md:p-6 md:pb-6">
          {children}
        </main>
      </div>

      {/* Bottom Navigation Mobile */}
      <nav
        aria-label="Navigasi bawah"
        className="fixed inset-x-0 bottom-0 z-40 flex items-stretch justify-around border-t border-slate-200 bg-white px-1 pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {mobileItems.map((item) => {
          const active = isNavItemActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              data-active={active ? "true" : "false"}
              className="group relative flex min-h-[44px] min-w-0 flex-1 flex-col items-center justify-center rounded-md px-1 py-1.5 text-center text-slate-600 transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#e7eef8]/70 hover:text-[#00178a] data-[active=true]:bg-[#e7eef8] data-[active=true]:font-semibold data-[active=true]:text-[#00178a] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#00178a]/40"
            >
              <span
                aria-hidden="true"
                className="mb-0.5 h-0.5 w-6 rounded-full bg-transparent transition-colors group-hover:bg-[#00178a]/50 group-data-[active=true]:bg-[#00178a]"
              />
              <span className="w-full truncate whitespace-nowrap text-[11px]">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Slot Modal Password Wajib */}
      {passwordModalSlot}
    </div>
  );
}
