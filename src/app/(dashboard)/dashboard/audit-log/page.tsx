import { redirectLegacyDashboardResource } from "@/lib/dashboard-routes";

export default async function AuditLogRoute() {
  await redirectLegacyDashboardResource("audit-log");
}
