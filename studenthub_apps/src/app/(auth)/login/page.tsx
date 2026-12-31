import type { Metadata } from "next";
import Link from "next/link";
import { FormLogin } from "@/components/features/auth/FormLogin";
import { loginWithNIM } from "./actions";

export const metadata: Metadata = { title: "Login" };

export default function LoginPage() {
  return (
    <main className="mx-auto w-full max-w-sm p-4">
      <h1 className="mb-4 text-2xl font-semibold">Login</h1>
      <FormLogin action={loginWithNIM} />
      <p className="mt-4">
        Belum punya akun?{" "}
        <Link href="/activate" className="underline">
          Aktivasi di sini
        </Link>
      </p>
    </main>
  );
}
