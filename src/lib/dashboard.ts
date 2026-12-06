import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

export type StaffRole = "moderator" | "agent" | "admin" | "superadmin";

const staffRoles: StaffRole[] = ["moderator", "agent", "admin", "superadmin"];

export async function getSessionRole(): Promise<string | null> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) return null;

  const cookieStore = await cookies();
  const headerStore = await headers();
  const response = await fetch(`${apiUrl}/api/auth/get-session`, {
    headers: {
      cookie: cookieStore.toString(),
      "user-agent": headerStore.get("user-agent") ?? "",
    },
    cache: "no-store",
  });
  if (!response.ok) return null;

  const session = (await response.json()) as { user?: { role?: string } } | null;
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
