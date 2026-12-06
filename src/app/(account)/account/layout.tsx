import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { SignOutButton } from "@/components/sign-out-button";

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
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background px-4 py-3 text-foreground">
        <Link href="/" className="text-sm font-medium">Back to store</Link>
        <nav className="flex flex-wrap items-center gap-3 text-sm" aria-label="Account navigation">
          <Link href="/account" className="hover:underline">Overview</Link>
          <Link href="/account/profile" className="hover:underline">Profile</Link>
          <Link href="/account/orders" className="hover:underline">Orders</Link>
          <Link href="/account/addresses" className="hover:underline">Addresses</Link>
          <Link href="/account/wishlist" className="hover:underline">Wishlist</Link>
          <Link href="/account/reviews" className="hover:underline">Reviews</Link>
          <Link href="/account/security" className="hover:underline">Security</Link>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <SignOutButton className="rounded-lg border border-border px-3 py-2 text-sm text-destructive hover:bg-accent" />
        </div>
      </header>
      <main>{children}</main>
    </>
  );
}
