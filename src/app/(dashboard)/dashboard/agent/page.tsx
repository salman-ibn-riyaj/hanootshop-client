import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import { requireStaffRole } from "@/lib/dashboard";

export default async function AgentDashboardPage() {
  const role = await requireStaffRole(["agent", "admin", "superadmin"], "/dashboard");
  return <DashboardOverview role={role} />;
}
