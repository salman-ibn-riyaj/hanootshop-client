import { redirectLegacyDashboardResource } from "@/lib/dashboard-routes";

export default async function StaffRoute() {
  await redirectLegacyDashboardResource("staff");
}
