import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import { requireStaffRole } from "@/lib/dashboard";

export default async function AdminDashboardPage() {
  const role = await requireStaffRole(["admin", "superadmin"], "/dashboard");
  return <DashboardOverview role={role} />;
}
