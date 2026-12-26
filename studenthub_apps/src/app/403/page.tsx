import Link from "next/link";

export default function ForbiddenPage() {
  return (
    <main>
      <h1>403</h1>
      <p>Kamu tidak punya akses ke halaman ini.</p>
      <Link href="/">Kembali ke beranda</Link>
    </main>
  );
}
