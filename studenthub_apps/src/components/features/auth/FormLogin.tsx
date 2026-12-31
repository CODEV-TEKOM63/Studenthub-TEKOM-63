"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loginSchema } from "@/lib/validators/auth";
import type { LoginState } from "./types";

type Props = { action: (formData: FormData) => Promise<LoginState> };

function formError(state: LoginState) {
  if (state.fieldErrors) return null;
  switch (state.status) {
    case "invalid":
      return "NIM atau password tidak cocok.";
    case "rate_limited":
      return `Terlalu banyak percobaan. Coba lagi dalam ${state.retryAfter} detik.`;
    case "disabled":
      return "Akun dinonaktifkan. Hubungi admin.";
    case "expired":
      return "Password kedaluwarsa, hubungi admin.";
    default:
      return null;
  }
}

export function FormLogin({ action }: Props) {
  const [state, formAction, pending] = useActionState(
    async (_prev: LoginState, formData: FormData): Promise<LoginState> => {
      const nim = String(formData.get("nim") ?? "");
      const parsed = loginSchema.safeParse({
        nim,
        password: formData.get("password"),
      });
      if (!parsed.success) {
        const find = (key: string) =>
          parsed.error.issues.find((issue) => issue.path[0] === key)?.message;
        return {
          status: "invalid",
          nim,
          fieldErrors: { nim: find("nim"), password: find("password") },
        };
      }
      return action(formData);
    },
    { status: "idle" },
  );

  const error = formError(state);
  const nimError = state.fieldErrors?.nim;
  const passwordError = state.fieldErrors?.password;
  const fallbackId = error ? "form-error" : undefined;

  return (
    <form action={formAction} noValidate className="flex flex-col gap-2">
      {error && (
        <p id="form-error" role="alert" className="text-destructive">
          {error}
        </p>
      )}

      <label htmlFor="nim">NIM</label>
      <Input
        id="nim"
        name="nim"
        autoComplete="username"
        defaultValue={state.nim}
        required
        aria-invalid={nimError ? true : undefined}
        aria-describedby={nimError ? "nim-error" : fallbackId}
      />
      {nimError && (
        <p id="nim-error" role="alert" className="text-destructive">
          {nimError}
        </p>
      )}

      <label htmlFor="password">Password</label>
      <Input
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        aria-invalid={passwordError ? true : undefined}
        aria-describedby={passwordError ? "password-error" : fallbackId}
      />
      {passwordError && (
        <p id="password-error" role="alert" className="text-destructive">
          {passwordError}
        </p>
      )}

      <Button type="submit" disabled={pending}>
        {pending ? "Memproses..." : "Masuk"}
      </Button>
    </form>
  );
}
