import { describe, it, expect } from "vitest";
import {
  getNavItemsByRole,
  getMobileNavItemsByRole,
  isNavItemActive,
  type UserRole,
} from "../../src/lib/navigation";

describe("navigation role fixtures", () => {
  it("menampilkan menu dasar yang sesuai untuk mahasiswa", () => {
    const items = getNavItemsByRole("mahasiswa");
    const hrefs = items.map((item) => item.href);

    expect(hrefs).toContain("/today");
    expect(hrefs).toContain("/schedule");
    expect(hrefs).toContain("/courses");
    expect(hrefs).not.toContain("/pj/tasks");
    expect(hrefs).not.toContain("/curator/content");
    expect(hrefs).not.toContain("/admin/users");
  });

  it("menampilkan Tugas PJ untuk pj_matkul", () => {
    const items = getNavItemsByRole("pj_matkul");
    const hrefs = items.map((item) => item.href);

    expect(hrefs).toContain("/pj/tasks");
    expect(hrefs).not.toContain("/curator/content");
    expect(hrefs).not.toContain("/admin/users");
  });

  it("menampilkan Kurasi untuk kurator", () => {
    const items = getNavItemsByRole("kurator");
    const hrefs = items.map((item) => item.href);

    expect(hrefs).toContain("/curator/content");
    expect(hrefs).not.toContain("/pj/tasks");
    expect(hrefs).not.toContain("/admin/users");
  });

  it("menampilkan semua menu utama termasuk Pengguna untuk admin", () => {
    const items = getNavItemsByRole("admin");
    const hrefs = items.map((item) => item.href);

    expect(hrefs).toContain("/admin/users");
    expect(hrefs).toContain("/pj/tasks");
    expect(hrefs).toContain("/curator/content");
  });

  it("membatasi menu mobile maksimal 5 item untuk semua role", () => {
    const roles: UserRole[] = ["mahasiswa", "pj_matkul", "kurator", "admin"];

    for (const role of roles) {
      const mobileItems = getMobileNavItemsByRole(role);
      expect(mobileItems.length).toBeGreaterThan(0);
      expect(mobileItems.length).toBeLessThanOrEqual(5);
      expect(mobileItems.every((item) => item.mobile === true)).toBe(true);
    }
  });
});

describe("isNavItemActive", () => {
  it("mengembalikan true untuk exact match", () => {
    expect(isNavItemActive("/today", "/today")).toBe(true);
    expect(isNavItemActive("/courses", "/courses")).toBe(true);
  });

  it("mengembalikan true untuk nested route", () => {
    expect(isNavItemActive("/courses/tekom-101", "/courses")).toBe(true);
    expect(isNavItemActive("/admin/users/detail", "/admin/users")).toBe(true);
  });

  it("mengembalikan false untuk route berbeda", () => {
    expect(isNavItemActive("/schedule", "/today")).toBe(false);
    expect(isNavItemActive("/courses-extra", "/courses")).toBe(false);
  });

  it("menangani root path '/' dengan benar", () => {
    expect(isNavItemActive("/", "/")).toBe(true);
    expect(isNavItemActive("/today", "/")).toBe(false);
  });
});
