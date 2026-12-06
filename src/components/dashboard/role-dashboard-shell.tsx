import Link from "next/link";
import { OrderCountBadge } from "./order-count-badge";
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
    <main className="grid min-h-screen bg-[#FAFAFA] text-zinc-900 transition-colors duration-300 md:grid-cols-[260px_1fr] dark:bg-zinc-950 dark:text-zinc-100">
      {/* SIDEBAR NAVIGATION */}
      <aside className="flex flex-col border-b border-zinc-200/80 bg-white md:sticky md:top-0 md:h-screen md:border-r md:border-b-0 dark:border-zinc-800 dark:bg-zinc-950">
        {/* Workspace Header */}
        <div className="border-b border-zinc-200/80 px-5 py-5 dark:border-zinc-800">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
              Control Panel
            </span>
            <span className="inline-flex items-center rounded-full border border-zinc-200 bg-zinc-100/80 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-amber-300">
              {role}
            </span>
          </div>
          <strong className="mt-1.5 block text-base font-bold tracking-tight text-zinc-900 dark:text-white">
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
                      className="group flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-zinc-600 transition-all duration-150 hover:bg-zinc-100/90 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white"
                    >
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-zinc-300 transition-colors group-hover:bg-amber-500 dark:bg-zinc-700 dark:group-hover:bg-amber-400"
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
        <div className="hidden border-t border-zinc-200/80 px-5 py-4 md:block dark:border-zinc-800">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-amber-400"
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
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-zinc-200/80 bg-white/80 px-4 py-3.5 backdrop-blur-md sm:px-6 lg:px-8 dark:border-zinc-800 dark:bg-zinc-950/80">
          <div className="flex items-center gap-2 text-sm">
            <span className="hidden text-zinc-400 sm:inline dark:text-zinc-500">
              Workspace
            </span>
            <span className="hidden text-zinc-300 sm:inline dark:text-zinc-700">
              /
            </span>
            <span className="font-semibold text-zinc-800 dark:text-zinc-200">
              {titles[area]}
            </span>
          </div>

          {area !== "moderator" && (
            <Link
              href={`${base}/orders`}
              className="inline-flex items-center gap-2.5 rounded-full border border-zinc-200/80 bg-zinc-50/80 px-3.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-white dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-900"
            >
              <span>New Orders</span>
              <OrderCountBadge />
            </Link>
          )}
        </header>

        <div className="flex-1">{children}</div>
      </section>
    </main>
  );
}