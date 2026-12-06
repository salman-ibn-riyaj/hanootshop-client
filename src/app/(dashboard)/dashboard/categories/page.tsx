import { redirectLegacyDashboardResource } from "@/lib/dashboard-routes";

export default async function CategoriesRoute() {
  await redirectLegacyDashboardResource("categories");
}
