import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import { requireStaffRole } from "@/lib/dashboard";

export default async function ModeratorDashboardPage() {
  const role = await requireStaffRole(["moderator", "admin", "superadmin"], "/dashboard");
  return <DashboardOverview role={role} />;
}
