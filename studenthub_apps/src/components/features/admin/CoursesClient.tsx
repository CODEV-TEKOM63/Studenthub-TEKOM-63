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
  assignCoursePj,
  countUserPjAssignments,
  getActiveCoursePjs,
  normalizeCourseCode,
  revokeCoursePj,
  toggleCourseActive,
  validateCourseInput,
} from "@/lib/validators/courses-roles";
import type {
  CourseEntry,
  CourseFieldErrors,
  CoursePjAssignment,
  RoleUserEntry,
} from "@/types/admin-courses-roles";
import { useAdminCoursesRolesSession } from "./AdminCoursesRolesSession";

interface CoursesClientProps {
  initialCourses: CourseEntry[];
  initialUsers: RoleUserEntry[];
  initialAssignments: CoursePjAssignment[];
}

interface FeedbackBanner {
  tone: "success" | "error";
  text: string;
}

export function CoursesClient({
  initialCourses,
  initialUsers,
  initialAssignments,
}: CoursesClientProps) {
  const session = useAdminCoursesRolesSession();
  const [localCourses, setLocalCourses] =
    useState<CourseEntry[]>(initialCourses);
  const [localUsers, setLocalUsers] = useState<RoleUserEntry[]>(initialUsers);
  const [localAssignments, setLocalAssignments] =
    useState<CoursePjAssignment[]>(initialAssignments);

  const courses = session ? session.courses : localCourses;
  const setCourses = session ? session.setCourses : setLocalCourses;
  const users = session ? session.users : localUsers;
  const setUsers = session ? session.setUsers : setLocalUsers;
  const assignments = session ? session.assignments : localAssignments;
  const setAssignments = session ? session.setAssignments : setLocalAssignments;

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");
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

  // Add course dialog
  const [addCourseOpen, setAddCourseOpen] = useState(false);
  const [codeInput, setCodeInput] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [semesterInput, setSemesterInput] = useState("2026-2027-genap");
  const [courseErrors, setCourseErrors] = useState<CourseFieldErrors>({});

  // Toggle active confirmation dialog
  const [toggleTarget, setToggleTarget] = useState<CourseEntry | null>(null);

  // Assign PJ dialog
  const [assignOpen, setAssignOpen] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("");
  const [assignError, setAssignError] = useState<string | null>(null);

  // Revoke PJ confirmation dialog
  const [revokeTarget, setRevokeTarget] = useState<CoursePjAssignment | null>(
    null,
  );

  const activeCourses = useMemo(
    () => courses.filter((c) => c.is_active),
    [courses],
  );
  const activeUsers = useMemo(() => users.filter((u) => u.is_active), [users]);
  const activeAssignments = useMemo(
    () => getActiveCoursePjs(courses, assignments),
    [courses, assignments],
  );

  const courseMap = useMemo(
    () => new Map(courses.map((c) => [c.id, c])),
    [courses],
  );
  const userMap = useMemo(() => new Map(users.map((u) => [u.id, u])), [users]);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((course) => {
      if (statusFilter === "active" && !course.is_active) return false;
      if (statusFilter === "inactive" && course.is_active) return false;
      if (!q) return true;
      return (
        course.code.toLowerCase().includes(q) ||
        course.name.toLowerCase().includes(q) ||
        course.semester.toLowerCase().includes(q)
      );
    });
  }, [courses, searchQuery, statusFilter]);

  function openAddCourse() {
    captureTrigger();
    setCodeInput("");
    setNameInput("");
    setSemesterInput("2026-2027-genap");
    setCourseErrors({});
    setAddCourseOpen(true);
  }

  function handleAddCourseSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validateCourseInput(
      { code: codeInput, name: nameInput, semester: semesterInput },
      courses,
    );
    if (!result.valid) {
      setCourseErrors(result.errors);
      return;
    }

    const newCourse: CourseEntry = {
      id: `course-${Date.now()}`,
      code: result.normalized.code,
      name: result.normalized.name,
      semester: result.normalized.semester,
      is_active: true,
      created_at: new Date().toISOString(),
    };
    setCourses((prev) => [newCourse, ...prev]);
    setAddCourseOpen(false);
    setFeedback({
      tone: "success",
      text: `Mata kuliah ${newCourse.code} (${newCourse.name}) berhasil ditambahkan untuk semester ${newCourse.semester}.`,
    });
  }

  function handleConfirmToggleCourse() {
    if (!toggleTarget) return;
    const nextActive = !toggleTarget.is_active;
    const result = toggleCourseActive(
      courses,
      assignments,
      users,
      toggleTarget.id,
    );
    setCourses(result.courses);
    setUsers(result.users);
    setFeedback({
      tone: "success",
      text: nextActive
        ? result.restoredPjCount > 0
          ? `Mata kuliah ${toggleTarget.code} (${toggleTarget.semester}) diaktifkan kembali dan peran PJ-Matkul dipulihkan untuk ${result.restoredPjCount} mahasiswa.`
          : `Mata kuliah ${toggleTarget.code} (${toggleTarget.semester}) diaktifkan kembali.`
        : `Mata kuliah ${toggleTarget.code} (${toggleTarget.semester}) dinonaktifkan. Tugas dan histori PJ lama tetap tersimpan.`,
    });
    setToggleTarget(null);
  }

  function openAssignPj() {
    captureTrigger();
    setSelectedCourseId(activeCourses[0]?.id ?? "");
    setSelectedUserId(activeUsers[0]?.id ?? "");
    setAssignError(null);
    setAssignOpen(true);
  }

  function handleAssignSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = assignCoursePj(courses, assignments, users, {
      courseId: selectedCourseId,
      userId: selectedUserId,
    });

    if (!result.ok) {
      setAssignError(result.error);
      return;
    }

    const targetCourse = courseMap.get(selectedCourseId);
    const targetUser = userMap.get(selectedUserId);
    setAssignments(result.assignments);
    setUsers(result.users);
    setAssignOpen(false);
    setFeedback({
      tone: "success",
      text: result.addedPjRole
        ? `${targetUser?.full_name ?? "Mahasiswa"} ditugaskan sebagai PJ ${targetCourse?.code ?? ""} dan otomatis menerima peran PJ-Matkul.`
        : `${targetUser?.full_name ?? "Mahasiswa"} ditugaskan sebagai PJ ${targetCourse?.code ?? ""}.`,
    });
  }

  function handleConfirmRevokePj() {
    if (!revokeTarget) return;
    const targetCourse = courseMap.get(revokeTarget.course_id);
    const targetUser = userMap.get(revokeTarget.user_id);
    const result = revokeCoursePj(courses, assignments, users, {
      courseId: revokeTarget.course_id,
      userId: revokeTarget.user_id,
    });

    setAssignments(result.assignments);
    setUsers(result.users);
    setRevokeTarget(null);
    setFeedback({
      tone: "success",
      text: result.removedPjRole
        ? `Penugasan PJ ${targetUser?.full_name ?? "Mahasiswa"} pada ${targetCourse?.code ?? ""} dicabut beserta peran PJ-Matkul (penugasan terakhir).`
        : `Penugasan PJ ${targetUser?.full_name ?? "Mahasiswa"} pada ${targetCourse?.code ?? ""} berhasil dicabut.`,
    });
  }

  const revokeIsLastAssignment = revokeTarget
    ? countUserPjAssignments(activeAssignments, revokeTarget.user_id) <= 1
    : false;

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
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Card size="sm">
          <CardContent className="pt-1">
            <p className="text-xs text-muted-foreground">Total Mata Kuliah</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {courses.length}
            </p>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardContent className="pt-1">
            <p className="text-xs text-muted-foreground">Mata Kuliah Aktif</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {activeCourses.length}
            </p>
          </CardContent>
        </Card>
        <Card size="sm" className="col-span-2 sm:col-span-1">
          <CardContent className="pt-1">
            <p className="text-xs text-muted-foreground">Penugasan PJ Aktif</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {activeAssignments.length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Section 1: Daftar Mata Kuliah */}
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Daftar Mata Kuliah</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Mata kuliah nonaktif tetap menyimpan histori tugas dan penugasan
              PJ lama.
            </p>
          </div>
          <Button
            type="button"
            onClick={openAddCourse}
            className="min-h-11 w-full sm:w-auto"
          >
            + Tambah Mata Kuliah
          </Button>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Search & Status Filter */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex-1 sm:max-w-sm">
              <Label htmlFor="course-search" className="sr-only">
                Cari kode, nama, atau semester mata kuliah
              </Label>
              <Input
                ref={searchInputRef}
                id="course-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kode, nama, atau semester..."
                className="min-h-11"
              />
            </div>
            <div className="sm:w-48">
              <Label htmlFor="course-status-filter" className="sr-only">
                Filter status mata kuliah
              </Label>
              <select
                id="course-status-filter"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value as "all" | "active" | "inactive",
                  )
                }
                className="flex min-h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <option value="all">Semua Status</option>
                <option value="active">Aktif</option>
                <option value="inactive">Nonaktif</option>
              </select>
            </div>
          </div>

          {filteredCourses.length === 0 ? (
            <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
              Tidak ada mata kuliah yang cocok.
            </p>
          ) : (
            <>
              {/* Mobile cards (< 768px) */}
              <ul
                className="space-y-3 md:hidden"
                aria-label="Daftar mata kuliah"
              >
                {filteredCourses.map((course) => {
                  const pjCount = assignments.filter(
                    (a) => a.course_id === course.id,
                  ).length;
                  return (
                    <li
                      key={course.id}
                      className="rounded-xl border border-border bg-card p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-mono text-sm font-semibold">
                            {course.code}
                          </p>
                          <p className="mt-0.5 text-sm font-medium wrap-anywhere">
                            {course.name}
                          </p>
                        </div>
                        <Badge
                          variant={course.is_active ? "default" : "secondary"}
                        >
                          {course.is_active ? "Aktif" : "Nonaktif"}
                        </Badge>
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground">
                        Semester: {course.semester} · {pjCount} PJ tercatat
                      </p>
                      <div className="mt-3 border-t pt-3">
                        <Button
                          type="button"
                          variant={course.is_active ? "outline" : "secondary"}
                          onClick={() => {
                            captureTrigger();
                            setToggleTarget(course);
                          }}
                          aria-label={
                            course.is_active
                              ? `Nonaktifkan ${course.code}`
                              : `Aktifkan kembali ${course.code}`
                          }
                          className="min-h-11 w-full"
                        >
                          {course.is_active
                            ? "Nonaktifkan"
                            : "Aktifkan Kembali"}
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Desktop table (>= 768px) */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Kode</TableHead>
                      <TableHead>Nama Mata Kuliah</TableHead>
                      <TableHead>Semester</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCourses.map((course) => (
                      <TableRow key={course.id}>
                        <TableCell className="font-mono font-medium">
                          {course.code}
                        </TableCell>
                        <TableCell className="whitespace-normal">
                          {course.name}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {course.semester}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={course.is_active ? "default" : "secondary"}
                          >
                            {course.is_active ? "Aktif" : "Nonaktif"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            type="button"
                            variant={course.is_active ? "outline" : "secondary"}
                            onClick={() => {
                              captureTrigger();
                              setToggleTarget(course);
                            }}
                            aria-label={
                              course.is_active
                                ? `Nonaktifkan ${course.code}`
                                : `Aktifkan kembali ${course.code}`
                            }
                            className="min-h-11"
                          >
                            {course.is_active
                              ? "Nonaktifkan"
                              : "Aktifkan Kembali"}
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

      {/* Section 2: Daftar PJ-Matkul Aktif */}
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Daftar PJ-Matkul Aktif</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Menampilkan penugasan PJ untuk mata kuliah yang aktif saja.
            </p>
          </div>
          <Button
            type="button"
            onClick={openAssignPj}
            disabled={activeCourses.length === 0 || activeUsers.length === 0}
            className="min-h-11 w-full sm:w-auto"
          >
            + Tugaskan PJ-Matkul
          </Button>
        </CardHeader>

        <CardContent>
          {activeAssignments.length === 0 ? (
            <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
              Belum ada PJ-Matkul aktif untuk mata kuliah saat ini.
            </p>
          ) : (
            <>
              {/* Mobile cards */}
              <ul
                className="space-y-3 md:hidden"
                aria-label="Daftar PJ-Matkul aktif"
              >
                {activeAssignments.map((assignment) => {
                  const course = courseMap.get(assignment.course_id);
                  const user = userMap.get(assignment.user_id);
                  return (
                    <li
                      key={`${assignment.course_id}-${assignment.user_id}`}
                      className="rounded-xl border border-border bg-card p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Badge variant="secondary" className="font-mono">
                          {course?.code ?? assignment.course_id}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {course?.semester}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm font-medium wrap-anywhere">
                        {course?.name}
                      </p>
                      <p className="mt-1 text-xs wrap-anywhere text-muted-foreground">
                        PJ: {user?.full_name} ({user?.nim})
                      </p>
                      <div className="mt-3 border-t pt-3">
                        <Button
                          type="button"
                          variant="destructive"
                          onClick={() => {
                            captureTrigger();
                            setRevokeTarget(assignment);
                          }}
                          aria-label={`Cabut PJ ${user?.nim} dari ${course?.code}`}
                          className="min-h-11 w-full text-foreground"
                        >
                          Cabut PJ
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Desktop table */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Mata Kuliah</TableHead>
                      <TableHead>Semester</TableHead>
                      <TableHead>NIM</TableHead>
                      <TableHead>Nama Mahasiswa</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activeAssignments.map((assignment) => {
                      const course = courseMap.get(assignment.course_id);
                      const user = userMap.get(assignment.user_id);
                      return (
                        <TableRow
                          key={`${assignment.course_id}-${assignment.user_id}`}
                        >
                          <TableCell className="whitespace-normal">
                            <span className="font-mono font-medium">
                              {course?.code}
                            </span>{" "}
                            — {course?.name}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {course?.semester}
                          </TableCell>
                          <TableCell className="font-mono">
                            {user?.nim}
                          </TableCell>
                          <TableCell className="whitespace-normal">
                            {user?.full_name}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              type="button"
                              variant="destructive"
                              onClick={() => {
                                captureTrigger();
                                setRevokeTarget(assignment);
                              }}
                              aria-label={`Cabut PJ ${user?.nim} dari ${course?.code}`}
                              className="min-h-11 text-foreground"
                            >
                              Cabut PJ
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Dialog: Tambah Mata Kuliah */}
      <Dialog open={addCourseOpen} onOpenChange={setAddCourseOpen}>
        <DialogContent
          onCloseAutoFocus={handleDialogCloseAutoFocus}
          className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md"
        >
          <DialogHeader>
            <DialogTitle>Tambah Mata Kuliah</DialogTitle>
            <DialogDescription>
              Mata kuliah baru akan langsung berstatus aktif. Format semester
              wajib YYYY-YYYY-genap atau YYYY-YYYY-ganjil.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={handleAddCourseSubmit}
            className="space-y-4"
            noValidate
          >
            {courseErrors.general ? (
              <div
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-foreground"
              >
                {courseErrors.general}
              </div>
            ) : null}

            <div className="space-y-1.5">
              <Label htmlFor="course-code">Kode Mata Kuliah</Label>
              <Input
                id="course-code"
                value={codeInput}
                onChange={(e) =>
                  setCodeInput(normalizeCourseCode(e.target.value))
                }
                placeholder="KOM201"
                aria-invalid={Boolean(courseErrors.code)}
                aria-describedby={
                  courseErrors.code ? "course-code-error" : undefined
                }
                className="min-h-11 font-mono"
              />
              {courseErrors.code ? (
                <p id="course-code-error" className="text-xs text-destructive">
                  {courseErrors.code}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="course-name">Nama Mata Kuliah</Label>
              <Input
                id="course-name"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Basis Data"
                aria-invalid={Boolean(courseErrors.name)}
                aria-describedby={
                  courseErrors.name ? "course-name-error" : undefined
                }
                className="min-h-11"
              />
              {courseErrors.name ? (
                <p id="course-name-error" className="text-xs text-destructive">
                  {courseErrors.name}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="course-semester">Semester</Label>
              <Input
                id="course-semester"
                value={semesterInput}
                onChange={(e) => setSemesterInput(e.target.value)}
                placeholder="2026-2027-genap"
                aria-invalid={Boolean(courseErrors.semester)}
                aria-describedby={
                  courseErrors.semester
                    ? "course-semester-error"
                    : "course-semester-hint"
                }
                className="min-h-11 font-mono"
              />
              {courseErrors.semester ? (
                <p
                  id="course-semester-error"
                  className="text-xs text-destructive"
                >
                  {courseErrors.semester}
                </p>
              ) : (
                <p
                  id="course-semester-hint"
                  className="text-xs text-muted-foreground"
                >
                  Format: YYYY-YYYY-genap atau YYYY-YYYY-ganjil
                </p>
              )}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddCourseOpen(false)}
                className="min-h-11"
              >
                Batal
              </Button>
              <Button type="submit" className="min-h-11">
                Simpan Mata Kuliah
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog: Konfirmasi Nonaktifkan / Aktifkan Mata Kuliah */}
      <Dialog
        open={toggleTarget !== null}
        onOpenChange={(open) => {
          if (!open) setToggleTarget(null);
        }}
      >
        <DialogContent
          onCloseAutoFocus={handleDialogCloseAutoFocus}
          className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md"
        >
          <DialogHeader>
            <DialogTitle>
              {toggleTarget?.is_active
                ? "Nonaktifkan Mata Kuliah"
                : "Aktifkan Kembali Mata Kuliah"}
            </DialogTitle>
            <DialogDescription>
              {toggleTarget?.is_active
                ? `Mata kuliah ${toggleTarget.code} — ${toggleTarget.name} (${toggleTarget.semester}) akan disembunyikan dari daftar aktif. Tugas lama dan rekam jejak PJ tetap tersimpan.`
                : `Mata kuliah ${toggleTarget?.code} — ${toggleTarget?.name} (${toggleTarget?.semester}) akan ditampilkan kembali di daftar aktif beserta penugasan PJ-nya.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setToggleTarget(null)}
              className="min-h-11"
            >
              Batal
            </Button>
            <Button
              type="button"
              onClick={handleConfirmToggleCourse}
              className="min-h-11"
            >
              {toggleTarget?.is_active ? "Nonaktifkan" : "Aktifkan Kembali"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog: Tugaskan PJ-Matkul */}
      <Dialog open={assignOpen} onOpenChange={setAssignOpen}>
        <DialogContent
          onCloseAutoFocus={handleDialogCloseAutoFocus}
          className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md"
        >
          <DialogHeader>
            <DialogTitle>Tugaskan PJ-Matkul</DialogTitle>
            <DialogDescription>
              Jika mahasiswa belum memiliki peran PJ-Matkul, peran akan
              ditambahkan secara otomatis.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAssignSubmit} className="space-y-4" noValidate>
            {assignError ? (
              <div
                id="pj-assign-error"
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-foreground"
              >
                {assignError}
              </div>
            ) : null}

            <div className="space-y-1.5">
              <Label htmlFor="pj-course-select">Mata Kuliah Aktif</Label>
              <select
                id="pj-course-select"
                value={selectedCourseId}
                aria-invalid={Boolean(assignError)}
                aria-describedby={assignError ? "pj-assign-error" : undefined}
                onChange={(e) => {
                  setSelectedCourseId(e.target.value);
                  setAssignError(null);
                }}
                className="flex min-h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                {activeCourses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.code} — {course.name} ({course.semester})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pj-user-select">Mahasiswa Aktif</Label>
              <select
                id="pj-user-select"
                value={selectedUserId}
                aria-invalid={Boolean(assignError)}
                aria-describedby={assignError ? "pj-assign-error" : undefined}
                onChange={(e) => {
                  setSelectedUserId(e.target.value);
                  setAssignError(null);
                }}
                className="flex min-h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                {activeUsers.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.nim} — {user.full_name}
                  </option>
                ))}
              </select>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAssignOpen(false)}
                className="min-h-11"
              >
                Batal
              </Button>
              <Button type="submit" className="min-h-11">
                Simpan Penugasan
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog: Konfirmasi Cabut PJ-Matkul */}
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
            <DialogTitle>Cabut Penugasan PJ-Matkul</DialogTitle>
            <DialogDescription>
              {revokeTarget
                ? `Cabut ${userMap.get(revokeTarget.user_id)?.full_name ?? "mahasiswa"} sebagai PJ untuk mata kuliah ${courseMap.get(revokeTarget.course_id)?.code ?? ""} (${courseMap.get(revokeTarget.course_id)?.semester ?? ""})?`
                : ""}
            </DialogDescription>
          </DialogHeader>

          {revokeIsLastAssignment ? (
            <div
              role="alert"
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2.5 text-xs text-foreground"
            >
              <strong>Peringatan:</strong> Ini adalah penugasan PJ terakhir
              milik mahasiswa tersebut. Mencabut penugasan ini akan otomatis
              menghapus peran <strong>PJ-Matkul</strong> miliknya.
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
              onClick={handleConfirmRevokePj}
              className="min-h-11 text-foreground"
            >
              Cabut PJ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
