import Link from "next/link";
import { Suspense } from "react";

// Stub: nanti diganti fetch profile pakai createServerClient
async function ProfileName() {
  return <span>Mahasiswa</span>;
}

export default function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <nav>
        <Link href="/today">Hari Ini</Link>{" "}
        <Suspense fallback={<span>...</span>}>
          <ProfileName />
        </Suspense>
      </nav>
      {children}
    </>
  );
}
