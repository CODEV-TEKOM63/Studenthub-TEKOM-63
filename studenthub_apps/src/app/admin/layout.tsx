import { AdminCoursesRolesSession } from "@/components/features/admin/AdminCoursesRolesSession";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminCoursesRolesSession>
      <section>{children}</section>
    </AdminCoursesRolesSession>
  );
}
