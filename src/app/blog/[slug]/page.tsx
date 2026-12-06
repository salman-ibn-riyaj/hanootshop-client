import { apiGet } from "@/lib/api";
type Post={title:string;content:string};
export default async function BlogPostPage({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const result=await apiGet<Post>(`/api/v1/blog/${encodeURIComponent(slug)}`);return <article className="mx-auto max-w-3xl px-4 py-10"><h1 className="text-3xl font-bold">{result.data.title}</h1><div className="mt-6 whitespace-pre-wrap text-zinc-700">{result.data.content}</div></article>}
