"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  addUserRole,
  countAdminUsers,
  countUserPjAssignments,
  MSG_LAST_ADMIN,
  revokeUserRole,
  ROLE_LABELS,
} from "@/lib/validators/courses-roles";
import type {
  AdminRole,
  CoursePjAssignment,
  RoleUserEntry,
} from "@/types/admin-courses-roles";
import { useAdminCoursesRolesSession } from "./AdminCoursesRolesSession";

interface RolesClientProps {
  initialUsers: RoleUserEntry[];
  initialAssignments: CoursePjAssignment[];
}

interface FeedbackBanner {
  tone: "success" | "error";
  text: string;
}

const ALL_ROLES: AdminRole[] = ["admin", "pj_matkul", "curator"];

function getRoleBadgeVariant(
  role: AdminRole,
): "default" | "secondary" | "outline" {
  if (role === "admin") return "default";
  if (role === "pj_matkul") return "secondary";
  return "outline";
}

export function RolesClient({
  initialUsers,
  initialAssignments,
}: RolesClientProps) {
  const session = useAdminCoursesRolesSession();
  const [localUsers, setLocalUsers] = useState<RoleUserEntry[]>(initialUsers);
  const [localAssignments, setLocalAssignments] =
    useState<CoursePjAssignment[]>(initialAssignments);

  const users = session ? session.users : localUsers;
  const setUsers = session ? session.setUsers : setLocalUsers;
  const assignments = session ? session.assignments : localAssignments;
  const setAssignments = session ? session.setAssignments : setLocalAssignments;

  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | AdminRole | "none">(
    "all",
  );
  const [feedback, setFeedback] = useState<FeedbackBanner | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  function captureTrigger() {
    if (document.activeElement instanceof HTMLElement) {
      triggerRef.current = document.activeElement;
    }
  }

  function handleDialogCloseAutoFocus(event: Event) {
    const trigger = triggerRef.current;
    triggerRef.current = null;
    event.preventDefault();
    if (trigger && trigger.isConnected && !trigger.hasAttribute("disabled")) {
      trigger.focus();
    } else {
      searchInputRef.current?.focus();
    }
  }

  // Add role dialog
  const [addTarget, setAddTarget] = useState<RoleUserEntry | null>(null);
  const [selectedRole, setSelectedRole] = useState<AdminRole>("curator");
  const [addError, setAddError] = useState<string | null>(null);

  // Revoke role confirmation dialog
  const [revokeTarget, setRevokeTarget] = useState<{
    user: RoleUserEntry;
    role: AdminRole;
  } | null>(null);

  const adminCount = useMemo(() => countAdminUsers(users), [users]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((user) => {
      if (roleFilter === "none" && user.roles.length > 0) return false;
      if (
        roleFilter !== "all" &&
        roleFilter !== "none" &&
        !user.roles.includes(roleFilter)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        user.nim.toLowerCase().includes(q) ||
        user.full_name.toLowerCase().includes(q)
      );
    });
  }, [users, searchQuery, roleFilter]);

  function openAddRole(user: RoleUserEntry) {
    captureTrigger();
    setAddTarget(user);
    const firstMissing =
      ALL_ROLES.find((r) => !user.roles.includes(r)) ?? "curator";
    setSelectedRole(firstMissing);
    setAddError(null);
  }

  function handleAddRoleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!addTarget) return;
    const result = addUserRole(users, {
      userId: addTarget.id,
      role: selectedRole,
    });

    if (!result.ok) {
      setAddError(result.error);
      return;
    }

    setUsers(result.users);
    setFeedback({
      tone: "success",
      text: `Peran ${ROLE_LABELS[selectedRole]} berhasil ditambahkan ke ${addTarget.full_name} (${addTarget.nim}).`,
    });
    setAddTarget(null);
  }

  function handleConfirmRevokeRole() {
    if (!revokeTarget) return;
    const result = revokeUserRole(users, assignments, {
      userId: revokeTarget.user.id,
      role: revokeTarget.role,
    });

    if (!result.ok) {
      setFeedback({ tone: "error", text: result.error });
      setRevokeTarget(null);
      return;
    }

    setUsers(result.users);
    setAssignments(result.assignments);
    setFeedback({
      tone: "success",
      text:
        revokeTarget.role === "pj_matkul" && result.removedAssignmentsCount > 0
          ? `Peran PJ-Matkul dicabut dari ${revokeTarget.user.full_name} beserta ${result.removedAssignmentsCount} penugasan mata kuliah.`
          : `Peran ${ROLE_LABELS[revokeTarget.role]} berhasil dicabut dari ${revokeTarget.user.full_name}.`,
    });
    setRevokeTarget(null);
  }

  const isRevokingLastAdmin =
    revokeTarget?.role === "admin" &&
    revokeTarget.user.is_active &&
    adminCount <= 1;
  const revokePjCount =
    revokeTarget?.role === "pj_matkul"
      ? countUserPjAssignments(assignments, revokeTarget.user.id)
      : 0;

  return (
    <div className="space-y-6">
      {feedback ? (
        <div
          role={feedback.tone === "error" ? "alert" : "status"}
          className={
            feedback.tone === "error"
              ? "flex items-start justify-between gap-2 overflow-hidden rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm text-foreground"
              : "flex items-start justify-between gap-2 overflow-hidden rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-foreground"
          }
        >
          <span className="min-w-0 flex-1 py-2 break-words [overflow-wrap:anywhere]">
            {feedback.text}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setFeedback(null)}
            aria-label="Tutup notifikasi"
            className="min-h-11 min-w-11 shrink-0"
          >
            ✕
          </Button>
        </div>
      ) : null}

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card size="sm">
          <CardContent className="pt-1">
            <p className="text-xs text-muted-foreground">Total Mahasiswa</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {users.length}
            </p>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardContent className="pt-1">
            <p className="text-xs text-muted-foreground">Admin</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {adminCount}
            </p>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardContent className="pt-1">
            <p className="text-xs text-muted-foreground">PJ-Matkul</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {users.filter((u) => u.roles.includes("pj_matkul")).length}
            </p>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardContent className="pt-1">
            <p className="text-xs text-muted-foreground">Kurator</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {users.filter((u) => u.roles.includes("curator")).length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Daftar Peran Pengguna */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar Peran Pengguna</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            Peran bersifat kumulatif — satu mahasiswa dapat memegang lebih dari
            satu peran sekaligus.
          </p>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Search & Role Filter */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex-1 sm:max-w-sm">
              <Label htmlFor="roles-search" className="sr-only">
                Cari NIM atau nama mahasiswa
              </Label>
              <Input
                ref={searchInputRef}
                id="roles-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari NIM atau nama..."
                className="min-h-11"
              />
            </div>
            <div className="sm:w-52">
              <Label htmlFor="roles-filter" className="sr-only">
                Filter peran
              </Label>
              <select
                id="roles-filter"
                value={roleFilter}
                onChange={(e) =>
                  setRoleFilter(e.target.value as "all" | AdminRole | "none")
                }
                className="flex min-h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <option value="all">Semua Peran</option>
                <option value="admin">Admin</option>
                <option value="pj_matkul">PJ-Matkul</option>
                <option value="curator">Kurator</option>
                <option value="none">Mahasiswa Biasa</option>
              </select>
            </div>
          </div>

          {filteredUsers.length === 0 ? (
            <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
              Tidak ada pengguna yang cocok dengan filter.
            </p>
          ) : (
            <>
              {/* Mobile cards (< 768px) */}
              <ul
                className="space-y-3 md:hidden"
                aria-label="Daftar peran mahasiswa"
              >
                {filteredUsers.map((user) => (
                  <li
                    key={user.id}
                    className="rounded-xl border border-border bg-card p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-mono text-sm font-semibold">
                          {user.nim}
                        </p>
                        <p className="mt-0.5 text-sm font-medium wrap-anywhere">
                          {user.full_name}
                        </p>
                      </div>
                      {!user.is_active ? (
                        <Badge
                          variant="destructive"
                          className="text-foreground"
                        >
                          Nonaktif
                        </Badge>
                      ) : null}
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {user.roles.length === 0 ? (
                        <span className="text-xs text-muted-foreground">
                          Mahasiswa (tanpa peran tambahan)
                        </span>
                      ) : (
                        user.roles.map((role) => (
                          <div
                            key={role}
                            className="inline-flex items-center gap-1"
                          >
                            <Badge variant={getRoleBadgeVariant(role)}>
                              {ROLE_LABELS[role]}
                            </Badge>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                captureTrigger();
                                setRevokeTarget({ user, role });
                              }}
                              aria-label={`Cabut peran ${ROLE_LABELS[role]} dari ${user.nim}`}
                              className="min-h-11 min-w-11 text-xs text-muted-foreground hover:text-destructive"
                            >
                              ✕
                            </Button>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="mt-3 border-t pt-3">
                      <Button
                        type="button"
                        variant="outline"
                        disabled={!user.is_active}
                        onClick={() => openAddRole(user)}
                        aria-label={`Tambah peran untuk ${user.nim}`}
                        className="min-h-11 w-full"
                      >
                        + Tambah Peran
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Desktop table (>= 768px) */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>NIM</TableHead>
                      <TableHead>Nama Mahasiswa</TableHead>
                      <TableHead>Peran Aktif</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="font-mono font-medium">
                          {user.nim}
                        </TableCell>
                        <TableCell className="whitespace-normal">
                          <span>{user.full_name}</span>
                          {!user.is_active ? (
                            <Badge
                              variant="destructive"
                              className="ml-2 text-foreground"
                            >
                              Nonaktif
                            </Badge>
                          ) : null}
                        </TableCell>
                        <TableCell className="whitespace-normal">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {user.roles.length === 0 ? (
                              <span className="text-xs text-muted-foreground">
                                Mahasiswa
                              </span>
                            ) : (
                              user.roles.map((role) => (
                                <span
                                  key={role}
                                  className="inline-flex items-center gap-1"
                                >
                                  <Badge variant={getRoleBadgeVariant(role)}>
                                    {ROLE_LABELS[role]}
                                  </Badge>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => {
                                      captureTrigger();
                                      setRevokeTarget({ user, role });
                                    }}
                                    aria-label={`Cabut peran ${ROLE_LABELS[role]} dari ${user.nim}`}
                                    className="min-h-11 min-w-11 text-muted-foreground hover:text-destructive"
                                  >
                                    ✕
                                  </Button>
                                </span>
                              ))
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            type="button"
                            variant="outline"
                            disabled={!user.is_active}
                            onClick={() => openAddRole(user)}
                            aria-label={`Tambah peran untuk ${user.nim}`}
                            className="min-h-11"
                          >
                            + Tambah Peran
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Dialog: Tambah Peran */}
      <Dialog
        open={addTarget !== null}
        onOpenChange={(open) => {
          if (!open) setAddTarget(null);
        }}
      >
        <DialogContent
          onCloseAutoFocus={handleDialogCloseAutoFocus}
          className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md"
        >
          <DialogHeader>
            <DialogTitle>Tambah Peran Pengguna</DialogTitle>
            <DialogDescription>
              {addTarget
                ? `Pilih peran tambahan untuk ${addTarget.full_name} (${addTarget.nim}).`
                : ""}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAddRoleSubmit} className="space-y-4" noValidate>
            {addError ? (
              <div
                id="add-role-error"
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-foreground"
              >
                {addError}
              </div>
            ) : null}

            <div className="space-y-1.5">
              <Label htmlFor="add-role-select">Peran</Label>
              <select
                id="add-role-select"
                value={selectedRole}
                aria-invalid={Boolean(addError)}
                aria-describedby={addError ? "add-role-error" : undefined}
                onChange={(e) => {
                  setSelectedRole(e.target.value as AdminRole);
                  setAddError(null);
                }}
                className="flex min-h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                {ALL_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {ROLE_LABELS[role]}
                  </option>
                ))}
              </select>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddTarget(null)}
                className="min-h-11"
              >
                Batal
              </Button>
              <Button type="submit" className="min-h-11">
                Tambah Peran
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog: Konfirmasi Cabut Peran */}
      <Dialog
        open={revokeTarget !== null}
        onOpenChange={(open) => {
          if (!open) setRevokeTarget(null);
        }}
      >
        <DialogContent
          onCloseAutoFocus={handleDialogCloseAutoFocus}
          className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md"
        >
          <DialogHeader>
            <DialogTitle>Cabut Peran Pengguna</DialogTitle>
            <DialogDescription>
              {revokeTarget
                ? `Cabut peran ${ROLE_LABELS[revokeTarget.role]} dari ${revokeTarget.user.full_name} (${revokeTarget.user.nim})?`
                : ""}
            </DialogDescription>
          </DialogHeader>

          {isRevokingLastAdmin ? (
            <div
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-xs text-foreground"
            >
              <strong>Peringatan:</strong> {MSG_LAST_ADMIN}. Tambahkan admin
              lain terlebih dulu sebelum mencabut peran admin terakhir.
            </div>
          ) : null}

          {revokeTarget?.role === "pj_matkul" ? (
            <div
              role="alert"
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2.5 text-xs text-foreground"
            >
              <strong>Peringatan:</strong> Mencabut peran{" "}
              <strong>PJ-Matkul</strong> akan menghapus seluruh penugasan mata
              kuliah milik mahasiswa ini ({revokePjCount} penugasan tercatat).
            </div>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setRevokeTarget(null)}
              className="min-h-11"
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isRevokingLastAdmin}
              onClick={handleConfirmRevokeRole}
              className="min-h-11 text-foreground"
            >
              Cabut Peran
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
