import Link from "next/link";
import { OrderCountBadge } from "./order-count-badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { SignOutButton } from "@/components/sign-out-button";
import type { StaffRole } from "@/lib/dashboard";

type DashboardArea = "moderator" | "agent" | "admin" | "superadmin";

const titles: Record<DashboardArea, string> = {
  moderator: "Moderator Dashboard",
  agent: "Agent Dashboard",
  admin: "Admin Dashboard",
  superadmin: "Superadmin Dashboard",
};

type NavItem = {
  label: string;
  path: string;
  orders?: boolean;
  section?: "Operations" | "Catalog" | "Administration";
};

const links: Record<DashboardArea, NavItem[]> = {
  moderator: [
    { label: "Overview", path: "", section: "Operations" },
    { label: "Reviews", path: "/reviews", section: "Operations" },
  ],
  agent: [
    { label: "Overview", path: "", section: "Operations" },
    { label: "Orders", path: "/orders", orders: true, section: "Operations" },
    { label: "Customers", path: "/customers", section: "Operations" },
  ],
  admin: [
    { label: "Overview", path: "", section: "Operations" },
    { label: "Orders", path: "/orders", orders: true, section: "Operations" },
    { label: "Customers", path: "/customers", section: "Operations" },
    { label: "Reviews", path: "/reviews", section: "Operations" },
    { label: "Analytics", path: "/analytics", section: "Operations" },
    { label: "Collections", path: "/collections", section: "Catalog" },
    { label: "Products", path: "/products", section: "Catalog" },
    { label: "Categories", path: "/categories", section: "Catalog" },
    { label: "Brands", path: "/brands", section: "Catalog" },
    { label: "Inventory", path: "/inventory", section: "Catalog" },
    { label: "Coupons", path: "/coupons", section: "Administration" },
    { label: "Banners", path: "/banners", section: "Administration" },
    { label: "Staff", path: "/staff", section: "Administration" },
  ],
  superadmin: [
    { label: "Overview", path: "", section: "Operations" },
    { label: "Orders", path: "/orders", orders: true, section: "Operations" },
    { label: "Customers", path: "/customers", section: "Operations" },
    { label: "Reviews", path: "/reviews", section: "Operations" },
    { label: "Analytics", path: "/analytics", section: "Operations" },
    { label: "Collections", path: "/collections", section: "Catalog" },
    { label: "Products", path: "/products", section: "Catalog" },
    { label: "Categories", path: "/categories", section: "Catalog" },
    { label: "Brands", path: "/brands", section: "Catalog" },
    { label: "Inventory", path: "/inventory", section: "Catalog" },
    { label: "Coupons", path: "/coupons", section: "Administration" },
    { label: "Banners", path: "/banners", section: "Administration" },
    { label: "Staff", path: "/staff", section: "Administration" },
    { label: "Settings", path: "/settings", section: "Administration" },
    { label: "Audit Log", path: "/audit-log", section: "Administration" },
  ],
};

export function RoleDashboardShell({
  area,
  role,
  children,
}: Readonly<{
  area: DashboardArea;
  role: StaffRole;
  children: React.ReactNode;
}>) {
  const base = `/dashboard/${area}`;
  const areaLinks = links[area];

  const sections = Array.from(
    new Set(areaLinks.map((item) => item.section ?? "Operations"))
  );

  return (
    <main className="grid min-h-screen bg-background text-foreground transition-colors duration-300 md:grid-cols-[260px_1fr]">
      {/* SIDEBAR NAVIGATION */}
      <aside className="flex flex-col border-b border-border bg-sidebar text-sidebar-foreground md:sticky md:top-0 md:h-screen md:border-r md:border-b-0">
        {/* Workspace Header */}
        <div className="border-b border-sidebar-border px-5 py-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
              Control Panel
            </span>
            <span className="inline-flex items-center rounded-full border border-sidebar-border bg-sidebar-accent px-2.5 py-0.5 text-[11px] font-semibold capitalize text-sidebar-accent-foreground">
              {role}
            </span>
          </div>
          <strong className="mt-1.5 block text-base font-bold tracking-tight text-sidebar-foreground">
            {titles[area]}
          </strong>
        </div>

        {/* Grouped Navigation Links */}
        <nav
          aria-label={`${titles[area]} navigation`}
          className="flex-1 space-y-6 overflow-y-auto px-3.5 py-5"
        >
          {sections.map((section) => {
            const sectionItems = areaLinks.filter(
              (item) => (item.section ?? "Operations") === section
            );
            return (
              <div key={section}>
                {sections.length > 1 && (
                  <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
                    {section}
                  </p>
                )}
                <div className="flex flex-col gap-1">
                  {sectionItems.map((link) => (
                    <Link
                      key={link.label}
                      href={`${base}${link.path}`}
                      className="group flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-sidebar-foreground/75 transition-all duration-150 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    >
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-sidebar-border transition-colors group-hover:bg-primary"
                      />
                      <span className="truncate">{link.label}</span>
                      {link.orders && <OrderCountBadge />}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="border-t border-sidebar-border px-5 py-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <svg
              className="h-3.5 w-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Back to Storefront
          </Link>
        </div>
      </aside>

      {/* MAIN WORKSPACE CONTENT */}
      <section className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background/90 px-4 py-3.5 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-sm">
            <span className="hidden text-muted-foreground sm:inline">
              Workspace
            </span>
            <span className="hidden text-border sm:inline">
              /
            </span>
            <span className="font-semibold text-foreground">
              {titles[area]}
            </span>
          </div>

          <div className="flex items-center gap-2">
          {area !== "moderator" && (
            <Link
              href={`${base}/orders`}
              className="inline-flex items-center gap-2.5 rounded-full border border-border bg-muted px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent"
            >
              <span>New Orders</span>
              <OrderCountBadge />
            </Link>
          )}
            <ThemeToggle />
            <Link href="/" className="hidden rounded-lg border border-border px-3 py-2 text-sm sm:inline-flex">Back to store</Link>
            <SignOutButton className="rounded-lg border border-border px-3 py-2 text-sm text-destructive hover:bg-accent" />
          </div>
        </header>

        <div className="flex-1">{children}</div>
      </section>
    </main>
  );
}