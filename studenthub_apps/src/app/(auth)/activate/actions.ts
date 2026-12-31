"use server";

import type { ActivateState } from "@/components/features/auth/types";
import { activateSchema } from "@/lib/validators/auth";

export async function activateAccount(
  formData: FormData,
): Promise<ActivateState> {
  const parsed = activateSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { status: "domain_error" };

  const { email } = parsed.data;
  await new Promise((resolve) => setTimeout(resolve, 800));

  if (email.startsWith("unknown")) return { status: "not_in_roster", email };
  if (email.startsWith("sent")) return { status: "already_sent", email };
  if (email.startsWith("disabled")) return { status: "disabled", email };
  if (email.startsWith("limit")) return { status: "rate_limited", email };
  return { status: "success", email };
}
