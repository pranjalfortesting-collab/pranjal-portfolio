"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ProjectDisk } from "@/components/three/ProjectDisk";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/types/portfolio";

export function ProjectsClient({ projects }: { projects: Project[] }) {
  const [category, setCategory] = useState("All");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(projects.map((p) => p.category)))],
    [projects]
  );

  const filtered = useMemo(
    () => (category === "All" ? projects : projects.filter((p) => p.category === category)),
    [projects, category]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
        Case Studies
      </p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight">
        Projects & Engineering Systems
      </h1>
      <p className="mt-3 max-w-2xl text-sm text-[var(--fg-muted)]">
        Verified systems built across municipal revenue, trade licensing, multi-store retail POS,
        internal workflow automation, AI retrieval, and MCP integrations.
      </p>

      <div className="mt-8 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-full border px-4 py-1.5 font-mono text-xs transition-colors cursor-pointer ${
              category === cat
                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)] hover:text-[var(--fg)]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {filtered.map((p) => (
          <Link
            key={p.slug}
            href={`/projects/${p.slug}`}
            className="surface-card group flex flex-col justify-between rounded-2xl p-6 transition-all hover:border-[var(--accent)]"
          >
            <div>
              <ProjectDisk number={projects.indexOf(p)+1}/>
              <div className="flex items-center justify-between font-mono text-xs text-[var(--fg-muted)]">
                <span>{p.domain_label}</span>
                <ArrowUpRight className="h-4 w-4 text-[var(--accent)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </div>
              <h2 className="mt-3 font-display text-xl font-semibold">{p.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">{p.summary}</p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {p.tech_stack.map((t) => (
                <span
                  key={t}
                  className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-mono text-[11px] text-[var(--fg-muted)]"
                >
                  {t}
                </span>
              ))}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
