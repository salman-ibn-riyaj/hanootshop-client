import { RoleDashboardShell } from "@/components/dashboard/role-dashboard-shell";
import { requireStaffRole } from "@/lib/dashboard";

export default async function ModeratorDashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const role = await requireStaffRole(["moderator", "admin", "superadmin"], "/dashboard");
  return <RoleDashboardShell area="moderator" role={role}>{children}</RoleDashboardShell>;
}
