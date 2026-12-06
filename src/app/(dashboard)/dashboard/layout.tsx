import { redirect } from "next/navigation";
import { getSessionRole } from "@/lib/dashboard";

export default async function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const role = await getSessionRole();
  if (!role) redirect("/login");
  if (role === "user") redirect("/account");
  return children;
}
