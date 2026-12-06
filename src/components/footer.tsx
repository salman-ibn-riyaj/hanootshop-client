import Link from "next/link";
import type { JSX } from "react";

interface NavLink {
  href: string;
  label: string;
}

const EXPLORE_LINKS: NavLink[] = [
  { href: "/shop", label: "All Products" },
  { href: "/cart", label: "Shopping Cart" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/compare", label: "Compare Items" },
];

const SUPPORT_LINKS: NavLink[] = [
  { href: "/orders", label: "Track Order" },
  { href: "/faq", label: "Help & FAQ" },
  { href: "/shipping", label: "Shipping Policy" },
  { href: "/returns", label: "Returns & Refunds" },
];

export default function Footer(): JSX.Element {
  const year: number = new Date().getFullYear();

  return (
    <footer className="relative mt-20 border-t border-zinc-200/80 bg-zinc-50/70 text-sm text-zinc-600 transition-colors duration-300 dark:border-zinc-800/80 dark:bg-zinc-950 dark:text-zinc-400">
      {/* Subtle Top Accent Line */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-500/40 to-transparent" />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column (5 cols on lg) */}
          <div className="space-y-5 sm:col-span-2 lg:col-span-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-600 text-white shadow-sm shadow-amber-600/20 dark:bg-amber-500 dark:text-zinc-950">
                <span className="text-lg font-extrabold tracking-tighter">H</span>
              </div>
              <div>
                <span className="block text-base font-bold tracking-tight text-zinc-900 dark:text-white">
                  Hanoot Shop
                </span>
                <span className="block text-[11px] font-medium uppercase tracking-widest text-amber-700 dark:text-amber-400">
                  Everyday Essentials
                </span>
              </div>
            </div>

            <p className="max-w-sm text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Quality products curated for everyday life. Delivering trust,
              authenticity, and fast nationwide shipping across Bangladesh.
            </p>

            {/* Trust / Payment Badges with Icons */}
            <div className="pt-1">
              <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                Trusted Nationwide Delivery & Payment
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                {/* Cash on Delivery */}
                <div className="flex items-center gap-1.5 rounded-md border border-zinc-200/90 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900/90 dark:text-zinc-300">
                  <svg className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  <span>Cash on Delivery</span>
                </div>

                {/* bKash */}
                <div className="flex items-center gap-1.5 rounded-md border border-zinc-200/90 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900/90 dark:text-zinc-300">
                  <svg className="h-3.5 w-3.5 text-pink-600 dark:text-pink-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>bKash</span>
                </div>

                {/* Nagad */}
                <div className="flex items-center gap-1.5 rounded-md border border-zinc-200/90 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900/90 dark:text-zinc-300">
                  <svg className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                  <span>Nagad</span>
                </div>

                {/* Cards */}
                <div className="flex items-center gap-1.5 rounded-md border border-zinc-200/90 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900/90 dark:text-zinc-300">
                  <svg className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                  <span>Cards</span>
                </div>
              </div>
            </div>
          </div>

          {/* Explore Links (2 cols on lg) */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
              Explore
            </h3>
            <ul className="mt-4 space-y-3">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center text-sm font-medium text-zinc-600 transition-colors hover:text-amber-700 dark:text-zinc-400 dark:hover:text-amber-400"
                  >
                    <span className="mr-0 h-1 w-0 rounded-full bg-amber-600 transition-all duration-200 group-hover:mr-2 group-hover:w-1.5 dark:bg-amber-400" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Links (2 cols on lg) */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
              Customer Care
            </h3>
            <ul className="mt-4 space-y-3">
              {SUPPORT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center text-sm font-medium text-zinc-600 transition-colors hover:text-amber-700 dark:text-zinc-400 dark:hover:text-amber-400"
                  >
                    <span className="mr-0 h-1 w-0 rounded-full bg-amber-600 transition-all duration-200 group-hover:mr-2 group-hover:w-1.5 dark:bg-amber-400" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info (3 cols on lg) */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
              Get in Touch
            </h3>
            <ul className="mt-4 space-y-3.5 text-sm">
              <li className="flex items-start gap-3">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-700 dark:bg-amber-400/10 dark:text-amber-400">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <span className="leading-relaxed text-zinc-600 dark:text-zinc-300">
                  Kapasia, Gazipur
                  <br />
                  Dhaka, Bangladesh
                </span>
              </li>

              <li className="flex items-center gap-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-700 dark:bg-amber-400/10 dark:text-amber-400">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <a href="tel:+8801894692543" className="font-medium text-zinc-700 transition-colors hover:text-amber-700 dark:text-zinc-300 dark:hover:text-amber-400">
                  01894-692543
                </a>
              </li>

              <li className="flex items-center gap-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-700 dark:bg-amber-400/10 dark:text-amber-400">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <a href="mailto:salmanibnriyaj@gmail.com" className="truncate font-medium text-zinc-700 transition-colors hover:text-amber-700 dark:text-zinc-300 dark:hover:text-amber-400">
                  salmanibnriyaj@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-zinc-200/80 pt-8 sm:flex-row dark:border-zinc-800/80">
          <p className="text-xs text-zinc-500 dark:text-zinc-500">
            © {year}{" "}
            <span className="font-semibold text-zinc-700 dark:text-zinc-300">
              Hanoot Shop
            </span>
            . All rights reserved.
          </p>

          <div className="flex items-center gap-6 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <Link href="/privacy" className="transition-colors hover:text-amber-700 dark:hover:text-amber-400">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-amber-700 dark:hover:text-amber-400">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}