import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAuthSession } from "@/lib/server-session";

export type StaffRole = "moderator" | "agent" | "admin" | "superadmin";

const staffRoles: StaffRole[] = ["moderator", "agent", "admin", "superadmin"];

export async function getSessionRole(): Promise<string | null> {
  const cookieStore = await cookies();
  const session = await getAuthSession(cookieStore.toString());
  return session?.user?.role ?? null;
}

export async function getStaffRole(): Promise<StaffRole | null> {
  const role = await getSessionRole();
  return role && staffRoles.includes(role as StaffRole) ? (role as StaffRole) : null;
}

export async function requireStaffRole(allowedRoles: StaffRole[], fallback: string) {
  const sessionRole = await getSessionRole();
  if (!sessionRole) redirect("/login");
  if (sessionRole === "user") redirect("/?notice=staff-dashboard");
  if (!staffRoles.includes(sessionRole as StaffRole)) redirect("/");
  const role = sessionRole as StaffRole;
  if (!allowedRoles.includes(role)) redirect(fallback);
  return role;
}
