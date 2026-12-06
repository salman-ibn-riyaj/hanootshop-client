import { redirectLegacyDashboardResource } from "@/lib/dashboard-routes";

export default async function AnalyticsRoute() {
  await redirectLegacyDashboardResource("analytics");
}
