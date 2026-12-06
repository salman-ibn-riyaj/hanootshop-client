import { redirect } from "next/navigation";
import { getSessionRole } from "@/lib/dashboard";

type DashboardResource = "orders" | "customers" | "reviews" | "analytics" | "collections" | "products" | "categories" | "brands" | "coupons" | "banners" | "inventory" | "staff" | "settings" | "audit-log";

export async function redirectLegacyDashboardResource(resource: DashboardResource): Promise<never> {
  const role = await getSessionRole();
  if (!role) redirect("/login");
  if (role === "user") redirect("/?notice=staff-dashboard");

  if (resource === "orders" || resource === "customers") {
    if (role === "agent") redirect(`/dashboard/agent/${resource}`);
    if (role === "admin") redirect(`/dashboard/admin/${resource}`);
    if (role === "superadmin") redirect(`/dashboard/superadmin/${resource}`);
    redirect("/dashboard/moderator");
  }

  if (resource === "reviews") {
    if (role === "moderator") redirect("/dashboard/moderator/reviews");
    if (role === "admin") redirect("/dashboard/admin/reviews");
    if (role === "superadmin") redirect("/dashboard/superadmin/reviews");
    redirect("/dashboard/agent");
  }

  if (role === "superadmin") redirect(`/dashboard/superadmin/${resource}`);
  if (role === "admin") redirect(`/dashboard/admin/${resource}`);
  redirect(role === "agent" ? "/dashboard/agent" : "/dashboard/moderator");
}
