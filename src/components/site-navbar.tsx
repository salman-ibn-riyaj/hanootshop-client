"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { CartBadge } from "@/components/cart-badge";
import { SignOutButton } from "@/components/sign-out-button";
import { ThemeToggle } from "@/components/theme-toggle";

const dashboardRoutes: Record<string, string> = {
  user: "/account",
  moderator: "/dashboard/moderator",
  agent: "/dashboard/agent",
  admin: "/dashboard/admin",
  superadmin: "/dashboard/superadmin",
};

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "U";
}

export function SiteNavbar() {
  const { data: session, isPending } = authClient.useSession();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const previousPathname = useRef(pathname);
  const role = session?.user.role ?? "user";
  const name = session?.user.name ?? "Account";
  const accountHref = dashboardRoutes[role] ?? "/account";
  const accountLabel = role === "user" ? "My Account" : "Dashboard";

  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    setMobileOpen(false);
    setUserMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen && !userMenuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) return;
      if (mobileOpen && !headerRef.current?.contains(event.target)) {
        setMobileOpen(false);
      }
      if (userMenuOpen && !userMenuRef.current?.contains(event.target)) {
        setUserMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        setUserMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen, userMenuOpen]);

  return (
    <header ref={headerRef} className="sticky top-0 z-40 border-b border-border bg-background/95 text-foreground backdrop-blur">
      <nav aria-label="Main navigation" className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="text-xl font-bold">Hanoot Shop</Link>
        <div className="hidden items-center gap-5 text-sm md:flex">
          <Link href="/shop">Shop</Link>
          <Link href="/offers">Offers</Link>
          <CartBadge />
          <ThemeToggle />
          {!isPending && session ? (
            <div ref={userMenuRef} className="relative">
              <button
                type="button"
                aria-label={`Account menu for ${name}`}
                aria-expanded={userMenuOpen}
                aria-controls="desktop-user-menu"
                onClick={() => setUserMenuOpen((open) => !open)}
                className="flex cursor-pointer items-center gap-2 rounded-full border border-border px-3 py-1.5"
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">{initials(name)}</span>
                <span className="max-w-32 truncate font-medium">{name}</span>
              </button>
              {userMenuOpen && (
                <div id="desktop-user-menu" className="absolute right-0 mt-2 w-52 space-y-1 rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-lg">
                  <Link className="block rounded-lg px-3 py-2 hover:bg-accent" href={accountHref} onClick={() => setUserMenuOpen(false)}>{accountLabel}</Link>
                  <Link className="block rounded-lg px-3 py-2 hover:bg-accent" href="/account/orders" onClick={() => setUserMenuOpen(false)}>My Orders</Link>
                  <Link className="block rounded-lg px-3 py-2 hover:bg-accent" href="/wishlist" onClick={() => setUserMenuOpen(false)}>Wishlist</Link>
                  <SignOutButton className="w-full rounded-lg px-3 py-2 text-left text-destructive hover:bg-accent" onClick={() => setUserMenuOpen(false)} />
                </div>
              )}
            </div>
          ) : !isPending ? (
            <>
              <Link href="/login">Login</Link>
              <Link href="/register">Register</Link>
            </>
          ) : <span aria-label="Loading account" className="h-8 w-20 animate-pulse rounded bg-muted" />}
        </div>
        <div className="flex items-center gap-3 md:hidden">
          <CartBadge />
          <ThemeToggle />
          <button
            type="button"
            className="rounded-lg border border-border px-3 py-2 text-sm"
            aria-expanded={mobileOpen}
            aria-controls="mobile-site-menu"
            onClick={() => setMobileOpen((open) => !open)}
          >
            Menu
          </button>
        </div>
      </nav>
      {mobileOpen && (
        <div id="mobile-site-menu" className="border-t border-border bg-background px-4 py-3 md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            <Link className="rounded-lg px-3 py-2 hover:bg-accent" href="/shop" onClick={() => setMobileOpen(false)}>Shop</Link>
            <Link className="rounded-lg px-3 py-2 hover:bg-accent" href="/offers" onClick={() => setMobileOpen(false)}>Offers</Link>
            {!isPending && session ? (
              <>
                <p className="px-3 py-2 text-sm text-muted-foreground">{name} · {role}</p>
                <Link className="rounded-lg px-3 py-2 hover:bg-accent" href={accountHref} onClick={() => setMobileOpen(false)}>{accountLabel}</Link>
                <Link className="rounded-lg px-3 py-2 hover:bg-accent" href="/account/orders" onClick={() => setMobileOpen(false)}>My Orders</Link>
                <Link className="rounded-lg px-3 py-2 hover:bg-accent" href="/wishlist" onClick={() => setMobileOpen(false)}>Wishlist</Link>
                <SignOutButton className="rounded-lg px-3 py-2 text-left text-destructive hover:bg-accent" onClick={() => setMobileOpen(false)} />
              </>
            ) : !isPending ? (
              <>
                <Link className="rounded-lg px-3 py-2 hover:bg-accent" href="/login" onClick={() => setMobileOpen(false)}>Login</Link>
                <Link className="rounded-lg px-3 py-2 hover:bg-accent" href="/register" onClick={() => setMobileOpen(false)}>Register</Link>
              </>
            ) : <p className="px-3 py-2 text-sm text-muted-foreground">Loading account…</p>}
          </div>
        </div>
      )}
    </header>
  );
}
