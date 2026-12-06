import { RoleDashboardShell } from "@/components/dashboard/role-dashboard-shell";
import { requireStaffRole } from "@/lib/dashboard";

export default async function SuperadminDashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const role = await requireStaffRole(["superadmin"], "/dashboard");
  return <RoleDashboardShell area="superadmin" role={role}>{children}</RoleDashboardShell>;
}
