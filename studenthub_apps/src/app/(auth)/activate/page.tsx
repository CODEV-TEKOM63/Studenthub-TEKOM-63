import type { Metadata } from "next";
import { FormActivate } from "@/components/features/auth/FormActivate";
import { activateAccount } from "./actions";

export const metadata: Metadata = { title: "Aktivasi" };

export default function ActivatePage() {
  return (
    <main className="mx-auto w-full max-w-sm p-4">
      <h1 className="mb-4 text-2xl font-semibold">Aktivasi akun</h1>
      <FormActivate action={activateAccount} />
    </main>
  );
}
