import { redirectLegacyDashboardResource } from "@/lib/dashboard-routes";

export default async function OrdersRoute() {
  await redirectLegacyDashboardResource("orders");
}
