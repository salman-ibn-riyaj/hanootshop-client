import Link from "next/link";

export default function NotFound() {
  return <main className="mx-auto max-w-xl px-4 py-16 text-center"><h1 className="text-4xl font-bold">404</h1><p className="mt-3">The page you requested could not be found.</p><Link className="mt-6 inline-block rounded bg-black px-4 py-3 text-white" href="/">Go home</Link></main>;
}
