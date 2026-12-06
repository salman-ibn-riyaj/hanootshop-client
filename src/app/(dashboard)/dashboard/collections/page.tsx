import { redirectLegacyDashboardResource } from "@/lib/dashboard-routes";

export default async function CollectionsRoute() {
  await redirectLegacyDashboardResource("collections");
}
