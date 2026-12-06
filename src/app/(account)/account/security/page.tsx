import Link from "next/link";
export default function SecurityPage() {
  return <main className="mx-auto max-w-xl px-4 py-10"><h1 className="text-2xl font-semibold">Security</h1><p className="mt-4">Change or reset your password securely.</p><Link className="mt-5 inline-block rounded bg-black px-4 py-3 text-white" href="/forgot-password">Reset password</Link></main>;
}
