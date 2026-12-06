import { redirectLegacyDashboardResource } from "@/lib/dashboard-routes";

export default async function CustomersRoute() {
  await redirectLegacyDashboardResource("customers");
}
