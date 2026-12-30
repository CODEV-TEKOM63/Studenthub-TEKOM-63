import { describe, expect, it } from "vitest";
import {
  ipbEmailSchema,
  nimSchema,
  passwordSchema,
  validatePassword,
} from "@/lib/validators/auth";
import { taskSchema } from "@/lib/validators/tasks";
import {
  announcementSchema,
  competitionSchema,
  contentStatusSchema,
  scholarshipSchema,
} from "@/lib/validators/content";

describe("auth validators", () => {
  it("normalizes lowercase/whitespace NIM and validates format", () => {
    expect(nimSchema.parse("  j0404269001  ")).toBe("J0404269001");
    expect(nimSchema.parse("J0404269010")).toBe("J0404269010");

    const invalidNims = [
      "",
      "J040426900", // 9 digits
      "J04042690011", // 11 digits
      "04042690011", // missing leading letter
      "JJ040426900", // 2 letters
      "J0404-69001", // invalid symbol
      12345678901, // non-string
    ];
    for (const value of invalidNims) {
      expect(nimSchema.safeParse(value).success).toBe(false);
    }
  });

  it("normalizes and enforces @apps.ipb.ac.id email domain", () => {
    expect(ipbEmailSchema.parse("  Mahasiswa.Test@APPS.IPB.AC.ID ")).toBe(
      "mahasiswa.test@apps.ipb.ac.id",
    );

    const invalidEmails = [
      "mahasiswa@gmail.com",
      "mahasiswa@ipb.ac.id",
      "mahasiswa@fakeapps.ipb.ac.id",
      "mahasiswa@apps.ipb.ac.id.evil.com",
      "bukan-email",
      "",
    ];
    for (const email of invalidEmails) {
      expect(ipbEmailSchema.safeParse(email).success).toBe(false);
    }
  });

  it("enforces every password strength criterion", () => {
    expect(passwordSchema.safeParse("Abcd123!").success).toBe(true);
    expect(validatePassword("StrongP@ss1")).toEqual({
      valid: true,
      errors: [],
    });

    // Too short
    expect(validatePassword("Ab1!").valid).toBe(false);
    // Missing uppercase
    expect(validatePassword("abcd123!").valid).toBe(false);
    // Missing lowercase
    expect(validatePassword("ABCD123!").valid).toBe(false);
    // Missing digit
    expect(validatePassword("Abcdefg!").valid).toBe(false);
    // Missing symbol
    expect(validatePassword("Abcd1234").valid).toBe(false);
  });
});

describe("task validator", () => {
  const validTask = {
    course_id: "550e8400-e29b-41d4-a716-446655440000",
    title: "Laporan Praktikum 1",
    due_at: "2026-12-30T23:59:00+07:00",
    description: "## Instruksi\nKumpulkan PDF di LMS.",
    links: [
      "https://lms.ipb.ac.id/course/1",
      "https://drive.google.com/file/d/abc",
    ],
    status: "published" as const,
  };

  it("accepts valid task payload with URL links array", () => {
    const parsed = taskSchema.parse(validTask);
    expect(parsed.links).toHaveLength(2);
    expect(parsed.status).toBe("published");
  });

  it("defaults links to [] and accepts optional description", () => {
    const parsed = taskSchema.parse({
      course_id: validTask.course_id,
      title: "Tugas Ringkas",
      due_at: "2026-12-30T17:00:00Z",
    });
    expect(parsed.links).toEqual([]);
    expect(parsed.status).toBe("draft");
  });

  it("rejects due_at without explicit timezone offset or with impossible calendar dates", () => {
    for (const invalidDueAt of [
      "2027-01-10T23:59",
      "2027-01-10T23:59:00",
      "2027-02-30T23:59:00+07:00",
      "2027-04-31T10:00:00Z",
    ]) {
      expect(
        taskSchema.safeParse({
          ...validTask,
          due_at: invalidDueAt,
        }).success,
      ).toBe(false);
    }
  });

  it("rejects invalid link URLs and unsafe protocols", () => {
    expect(
      taskSchema.safeParse({
        ...validTask,
        links: ["not-a-url"],
      }).success,
    ).toBe(false);

    expect(
      taskSchema.safeParse({
        ...validTask,
        links: ["javascript:alert(1)"],
      }).success,
    ).toBe(false);
  });

  it("rejects legacy keys attachment_url and external_link with clear errors", () => {
    const attachmentRes = taskSchema.safeParse({
      ...validTask,
      attachment_url: "https://example.com/file.pdf",
    });
    expect(attachmentRes.success).toBe(false);
    if (!attachmentRes.success) {
      expect(attachmentRes.error.issues[0]?.message).toContain(
        'Key lama "attachment_url" tidak didukung',
      );
    }

    const externalRes = taskSchema.safeParse({
      ...validTask,
      external_link: "https://example.com",
    });
    expect(externalRes.success).toBe(false);
    if (!externalRes.success) {
      expect(externalRes.error.issues[0]?.message).toContain(
        'Key lama "external_link" tidak didukung',
      );
    }

    expect(
      taskSchema.safeParse({
        ...validTask,
        unknown_field: "unexpected",
      }).success,
    ).toBe(false);
  });
});

describe("content validators", () => {
  it("validates content status enum", () => {
    expect(contentStatusSchema.safeParse("draft").success).toBe(true);
    expect(contentStatusSchema.safeParse("published").success).toBe(true);
    expect(contentStatusSchema.safeParse("archived").success).toBe(true);
    expect(contentStatusSchema.safeParse("deleted").success).toBe(false);
  });

  it("allows optional source on announcements even when published", () => {
    const parsed = announcementSchema.parse({
      title: "Jadwal UAS",
      body: "UAS dimulai minggu depan.",
      status: "published",
    });
    expect(parsed.source).toBeNull();
  });

  it("requires source on scholarships and competitions when published", () => {
    const baseScholarship = {
      title: "Beasiswa Unggulan",
      organizer: "Kemendikbud",
      description: "Beasiswa penuh untuk mahasiswa aktif.",
      deadline: "2027-01-15",
    };

    expect(
      scholarshipSchema.safeParse({ ...baseScholarship, status: "draft" })
        .success,
    ).toBe(true);

    expect(
      scholarshipSchema.safeParse({ ...baseScholarship, status: "published" })
        .success,
    ).toBe(false);

    expect(
      scholarshipSchema.safeParse({
        ...baseScholarship,
        status: "published",
        source: "https://beasiswaunggulan.kemdikbud.go.id",
      }).success,
    ).toBe(true);

    const baseCompetition = {
      title: "Hackathon Nasional",
      organizer: "BEM IPB",
      description: "Lomba pengembangan aplikasi 48 jam.",
      deadline: "2027-02-01",
    };

    expect(
      competitionSchema.safeParse({ ...baseCompetition, status: "draft" })
        .success,
    ).toBe(true);

    expect(
      competitionSchema.safeParse({
        ...baseCompetition,
        status: "published",
        source: "   ",
      }).success,
    ).toBe(false);

    expect(
      competitionSchema.safeParse({
        ...baseCompetition,
        status: "published",
        source: "Instagram @bemipb",
      }).success,
    ).toBe(true);
  });
});
