import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import { requireStaffRole } from "@/lib/dashboard";

export default async function SuperadminDashboardPage() {
  const role = await requireStaffRole(["superadmin"], "/dashboard");
  return <DashboardOverview role={role} />;
}
