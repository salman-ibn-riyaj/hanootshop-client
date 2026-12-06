import { RoleDashboardShell } from "@/components/dashboard/role-dashboard-shell";
import { requireStaffRole } from "@/lib/dashboard";

export default async function AdminDashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const role = await requireStaffRole(["admin", "superadmin"], "/dashboard");
  return <RoleDashboardShell area="admin" role={role}>{children}</RoleDashboardShell>;
}
