import { redirectLegacyDashboardResource } from "@/lib/dashboard-routes";

export default async function ReviewsRoute() {
  await redirectLegacyDashboardResource("reviews");
}
