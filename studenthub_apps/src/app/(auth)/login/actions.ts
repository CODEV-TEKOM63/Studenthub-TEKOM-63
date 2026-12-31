"use server";

import type { LoginState } from "@/components/features/auth/types";
import { loginSchema } from "@/lib/validators/auth";

export async function loginWithNIM(formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    nim: formData.get("nim"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { status: "invalid" };

  const { nim, password } = parsed.data;
  await new Promise((resolve) => setTimeout(resolve, 800));

  if (password === "limit")
    return { status: "rate_limited", retryAfter: 60, nim };
  if (password === "disabled") return { status: "disabled", nim };
  if (password === "expired") return { status: "expired", nim };
  return { status: "invalid", nim };
}
