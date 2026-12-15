"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useTheme } from "@/components/layout/ThemeProvider";
import { detectWebGL } from "@/lib/utils";
import type { Project, Skill } from "@/types/portfolio";

const SkillUniverseCanvas = dynamic(
  () => import("@/components/three/SkillUniverseCanvas"),
  { ssr: false }
);

export function SkillsClient({
  skills,
  projects,
}: {
  skills: Skill[];
  projects: Project[];
}) {
  const { reducedMotion } = useTheme();
  const [webgl, setWebgl] = useState(false);
  const [mode, setMode] = useState<"3d" | "2d">("2d");
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(skills[0] || null);

  useEffect(() => {
    const ok = detectWebGL();
    setWebgl(ok);
    if (ok && !reducedMotion) setMode("3d");
  }, [reducedMotion]);

  const grouped = useMemo(() => {
    const map: Record<string, Skill[]> = {};
    for (const sk of skills) {
      if (!map[sk.category]) map[sk.category] = [];
      map[sk.category].push(sk);
    }
    return Object.entries(map);
  }, [skills]);

  const relatedProjects = useMemo(() => {
    if (!selectedSkill) return [];
    return projects.filter(
      (p) =>
        selectedSkill.related_project_slugs.includes(p.slug) ||
        p.tech_stack.some((t) =>
          t.toLowerCase().includes(selectedSkill.name.toLowerCase().split(" ")[0])
        )
    );
  }, [selectedSkill, projects]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
            Interactive Skill Universe
          </p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight">
            Verified Technology Stack
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--fg-muted)]">
            Select any technology to inspect how it is applied across verified projects. No
            fabricated proficiency percentages.
          </p>
        </div>

        <div className="flex gap-2">
          {webgl && !reducedMotion && (
            <button
              type="button"
              onClick={() => setMode("3d")}
              className={`rounded-full border px-4 py-1.5 font-mono text-xs cursor-pointer ${
                mode === "3d"
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                  : "border-[var(--border)] text-[var(--fg-muted)]"
              }`}
            >
              3D Universe
            </button>
          )}
          <button
            type="button"
            onClick={() => setMode("2d")}
            className={`rounded-full border px-4 py-1.5 font-mono text-xs cursor-pointer ${
              mode === "2d"
                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                : "border-[var(--border)] text-[var(--fg-muted)]"
            }`}
          >
            2D Accessible Grid
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {mode === "3d" && webgl && !reducedMotion ? (
            <SkillUniverseCanvas
              skills={skills}
              selectedId={selectedSkill?.id ?? null}
              onSelect={setSelectedSkill}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {grouped.map(([category, items]) => (
                <div key={category} className="surface-card rounded-2xl p-5">
                  <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
                    {category}
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {items.map((sk) => (
                      <button
                        key={sk.id}
                        type="button"
                        onClick={() => setSelectedSkill(sk)}
                        className={`rounded-full border px-3 py-1 font-mono text-xs transition-colors cursor-pointer ${
                          selectedSkill?.id === sk.id
                            ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                            : "border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] hover:border-[var(--accent)]"
                        }`}
                      >
                        {sk.name}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <aside className="surface-card rounded-2xl p-6 lg:col-span-4">
          {selectedSkill ? (
            <>
              <span className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
                {selectedSkill.category}
              </span>
              <h2 className="mt-2 font-display text-2xl font-semibold">{selectedSkill.name}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">
                {selectedSkill.description}
              </p>

              <div className="mt-6 border-t border-[var(--border)] pt-4">
                <h3 className="font-mono text-xs uppercase text-[var(--fg-muted)]">
                  Associated Projects
                </h3>
                {relatedProjects.length > 0 ? (
                  <div className="mt-3 space-y-2">
                    {relatedProjects.map((p) => (
                      <Link
                        key={p.slug}
                        href={`/projects/${p.slug}`}
                        className="block rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs hover:border-[var(--accent)]"
                      >
                        <div className="font-semibold text-[var(--fg)]">{p.title}</div>
                        <div className="mt-0.5 text-[var(--fg-muted)]">{p.domain_label}</div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-[var(--fg-muted)]">
                    Applied across backend services and infrastructure workflows.
                  </p>
                )}
              </div>
            </>
          ) : (
            <p className="text-sm text-[var(--fg-muted)]">Select a technology node to inspect.</p>
          )}
        </aside>
      </div>
    </div>
  );
}
