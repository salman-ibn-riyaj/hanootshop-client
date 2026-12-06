import { redirectLegacyDashboardResource } from "@/lib/dashboard-routes";

export default async function BannersRoute() {
  await redirectLegacyDashboardResource("banners");
}
