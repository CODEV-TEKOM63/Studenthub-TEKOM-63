import Link from "next/link";

export default function NotFound() {
  return (
    <main>
      <h1>404</h1>
      <p>Halaman tidak ditemukan.</p>
      <Link href="/">Kembali ke beranda</Link>
    </main>
  );
}
