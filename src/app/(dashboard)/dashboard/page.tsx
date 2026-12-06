import { redirect } from "next/navigation";
import { getSessionRole } from "@/lib/dashboard";

const roleRoutes: Record<string, string> = {
  user: "/account",
  moderator: "/dashboard/moderator",
  agent: "/dashboard/agent",
  admin: "/dashboard/admin",
  superadmin: "/dashboard/superadmin",
};

export default async function DashboardPage() {
  const role = await getSessionRole();
  if (!role) redirect("/login");
  redirect(roleRoutes[role] ?? "/");
}
