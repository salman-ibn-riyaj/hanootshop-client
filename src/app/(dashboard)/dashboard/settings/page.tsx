import { redirectLegacyDashboardResource } from "@/lib/dashboard-routes";

export default async function SettingsRoute() {
  await redirectLegacyDashboardResource("settings");
}
