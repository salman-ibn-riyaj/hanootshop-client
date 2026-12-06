import { redirectLegacyDashboardResource } from "@/lib/dashboard-routes";

export default async function CouponsRoute() {
  await redirectLegacyDashboardResource("coupons");
}
