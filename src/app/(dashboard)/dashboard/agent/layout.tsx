import { RoleDashboardShell } from "@/components/dashboard/role-dashboard-shell";
import { requireStaffRole } from "@/lib/dashboard";

export default async function AgentDashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const role = await requireStaffRole(["agent", "admin", "superadmin"], "/dashboard");
  return <RoleDashboardShell area="agent" role={role}>{children}</RoleDashboardShell>;
}
