import { redirectLegacyDashboardResource } from "@/lib/dashboard-routes";

export default async function BrandsRoute() {
  await redirectLegacyDashboardResource("brands");
}
