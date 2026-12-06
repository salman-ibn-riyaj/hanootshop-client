import type { Metadata } from "next";
import Link from "next/link";
import { CartBadge } from "@/components/cart-badge";
import { MotionProvider } from "@/providers/motion-provider";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Hanoot Shop",
  description: "Bangladesh fashion, electronics and lifestyle shopping",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <MotionProvider>
        <header className="sticky top-0 z-40 border-b bg-white">
          <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
            <Link href="/" className="text-xl font-bold">Hanoot Shop</Link>
            <div className="flex gap-4 text-sm">
              <Link href="/shop">Shop</Link>
              <Link href="/offers">Offers</Link>
              <CartBadge />
              <Link href="/login">Account</Link>
            </div>
          </nav>
        </header>
        {children}
        <footer className="mt-16 border-t px-4 py-10 text-sm text-zinc-600">
          <div className="mx-auto max-w-7xl">© 2026 Hanoot Shop · Bangladesh</div>
        </footer>
        </MotionProvider>
      </body>
    </html>
  );
}
