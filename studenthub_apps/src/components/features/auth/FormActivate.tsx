"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { activateSchema } from "@/lib/validators/auth";
import type { ActivateState } from "./types";

const messages: Partial<Record<ActivateState["status"], string>> = {
  domain_error: "Gunakan email @apps.ipb.ac.id.",
  not_in_roster: "Email ini tidak terdaftar. Hubungi admin.",
  already_sent: "Password sudah pernah dikirim. Cek inbox atau folder spam.",
  disabled: "Akun dinonaktifkan. Hubungi admin.",
  rate_limited: "Terlalu banyak percobaan. Coba lagi nanti.",
};

type Props = { action: (formData: FormData) => Promise<ActivateState> };

export function FormActivate({ action }: Props) {
  const [state, formAction, pending] = useActionState(
    async (
      _prev: ActivateState,
      formData: FormData,
    ): Promise<ActivateState> => {
      const email = String(formData.get("email") ?? "");
      if (!activateSchema.safeParse({ email }).success) {
        return { status: "domain_error", email };
      }
      return action(formData);
    },
    { status: "idle" },
  );

  if (state.status === "success") {
    return (
      <p role="status">
        Password dikirim ke {state.email}. Cek inbox atau folder spam.
      </p>
    );
  }

  const error = messages[state.status];

  return (
    <form action={formAction} noValidate className="flex flex-col gap-2">
      <label htmlFor="email">Email IPB</label>
      <Input
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        defaultValue={state.email}
        required
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "email-help email-error" : "email-help"}
      />
      <p id="email-help">Contoh: nama@apps.ipb.ac.id</p>
      {error && (
        <p id="email-error" role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "Mengirim..." : "Kirim password"}
      </Button>
    </form>
  );
}
