import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock } from "lucide-react";
import { getBlogPostBySlug } from "@/lib/api";

function extractHeadings(md: string) {
  return md
    .split("\n")
    .filter((l) => l.startsWith("## "))
    .map((l) => l.replace(/^##\s+/, "").trim());
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) notFound();

  const headings = extractHeadings(post.content_md);

  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--fg-muted)] hover:text-[var(--accent)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Blog
      </Link>

      <div className="mt-6">
        <div className="flex items-center gap-3 font-mono text-xs text-[var(--fg-muted)]">
          <span className="text-[var(--accent)]">{post.category}</span>
          <span>·</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {post.reading_time_min} min read
          </span>
        </div>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          {post.title}
        </h1>
        <p className="mt-3 text-base text-[var(--fg-muted)]">{post.excerpt}</p>
      </div>

      {headings.length > 0 && (
        <aside className="surface-card mt-8 rounded-2xl p-5">
          <div className="font-mono text-xs uppercase text-[var(--accent)]">Table of Contents</div>
          <ul className="mt-2 space-y-1 text-xs text-[var(--fg-muted)]">
            {headings.map((h) => (
              <li key={h}>• {h}</li>
            ))}
          </ul>
        </aside>
      )}

      <div className="surface-card mt-8 whitespace-pre-wrap rounded-2xl p-6 font-sans text-sm leading-7 text-[var(--fg)]">
        {post.content_md}
      </div>
    </article>
  );
}
