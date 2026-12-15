"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Clock, Search } from "lucide-react";
import type { BlogPost } from "@/types/portfolio";

const BLOG_CATEGORIES = [
  "All",
  "Python",
  "FastAPI",
  "Frappe",
  "ERPNext",
  "AI engineering",
  "MCP",
  "Docker",
  "Backend development",
  "Interview preparation",
];

export function BlogClient({ posts }: { posts: BlogPost[] }) {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    return posts.filter((p) => {
      const catOk = category === "All" || p.category.toLowerCase() === category.toLowerCase();
      const q = query.trim().toLowerCase();
      const qOk =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q));
      return catOk && qOk;
    });
  }, [posts, category, query]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
            Technical Writing
          </p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight">
            Engineering Notes & Architecture
          </h1>
        </div>
        <Link
          href="/rss.xml"
          className="rounded-full border border-[var(--border)] px-3.5 py-1.5 font-mono text-xs text-[var(--fg-muted)] hover:border-[var(--accent)]"
        >
          RSS Feed
        </Link>
      </div>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--fg-muted)]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles or tags..."
            className="w-full rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] py-2 pl-9 pr-4 text-xs"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {BLOG_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-full border px-3 py-1 font-mono text-[11px] cursor-pointer ${
              category === cat
                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {filtered.length > 0 ? (
          filtered.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="surface-card flex flex-col justify-between rounded-2xl p-6 hover:border-[var(--accent)]"
            >
              <div>
                <div className="flex items-center justify-between font-mono text-xs text-[var(--fg-muted)]">
                  <span className="text-[var(--accent)]">{post.category}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {post.reading_time_min} min read
                  </span>
                </div>
                <h2 className="mt-3 font-display text-xl font-semibold">{post.title}</h2>
                <p className="mt-2 text-sm text-[var(--fg-muted)]">{post.excerpt}</p>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {post.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-mono text-[10px] text-[var(--fg-muted)]"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            </Link>
          ))
        ) : (
          <p className="text-sm text-[var(--fg-muted)]">
            No published articles match this filter yet.
          </p>
        )}
      </div>
    </div>
  );
}
