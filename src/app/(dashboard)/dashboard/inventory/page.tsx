import { redirectLegacyDashboardResource } from "@/lib/dashboard-routes";

export default async function InventoryRoute() {
  await redirectLegacyDashboardResource("inventory");
}
