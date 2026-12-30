export type Role = "admin" | "pj_matkul" | "curator";
export type AccountStatus =
  "registered" | "password_sent" | "verified" | "disabled";
export type RestorableAccountStatus = Exclude<AccountStatus, "disabled">;
export type TaskStatus = "draft" | "published";
export type ContentStatus = "draft" | "published" | "archived";
export type NotificationChannel = "email" | "telegram";
export type EmailProvider = "brevo" | "gmail" | "memory";
export type EmailPurpose = "password" | "reset" | "reminder";
export type Source = "direct" | "wa" | "email" | "telegram";
export type AttemptType = "activate" | "login";
export type ReminderKind = "D-0" | "D-1" | "D-2" | "D-3";
export type NIM = string; // validated: /^[A-Z][0-9]{10}$/
