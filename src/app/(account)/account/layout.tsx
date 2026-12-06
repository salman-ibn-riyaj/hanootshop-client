import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function AccountLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) redirect("/login");

  const response = await fetch(`${apiUrl}/api/auth/get-session`, {
    headers: {
      cookie: cookieStore.toString(),
      "user-agent": headerStore.get("user-agent") ?? "",
    },
    cache: "no-store",
  });
  if (!response.ok) redirect("/login");

  const session = (await response.json()) as unknown;
  if (!session) redirect("/login");
  return <main>{children}</main>;
}
