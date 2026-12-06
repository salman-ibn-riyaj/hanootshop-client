import { redirectLegacyDashboardResource } from "@/lib/dashboard-routes";

export default async function ProductsRoute() {
  await redirectLegacyDashboardResource("products");
}
