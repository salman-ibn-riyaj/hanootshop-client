import { apiGet } from "@/lib/api";
type Post = { id: string; title: string; slug: string; excerpt: string | null };
export default async function BlogPage() {
  const result = await apiGet<Post[]>("/api/v1/blog");
  return <main className="mx-auto max-w-5xl px-4 py-10"><h1 className="text-3xl font-bold">Journal</h1><div className="mt-8 space-y-4">{result.data.map((post) => <article key={post.id} className="rounded border p-5"><h2 className="text-xl font-semibold">{post.title}</h2>{post.excerpt && <p className="mt-2 text-zinc-600">{post.excerpt}</p>}<a className="mt-3 inline-block underline" href={`/blog/${post.slug}`}>Read article</a></article>)}</div></main>;
}
