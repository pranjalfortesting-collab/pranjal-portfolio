"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Briefcase, Download, Mail } from "lucide-react";
import { API_BASE } from "@/lib/api";
import type { RecruiterMatchResult } from "@/types/portfolio";

export default function RecruiterPage() {
  const [roleTitle, setRoleTitle] = useState("Frappe / ERPNext & Python Backend Developer");
  const [jd, setJd] = useState(
    "We are looking for a Python and Frappe / ERPNext developer with REST API integration, MariaDB/PostgreSQL, and approval workflow experience."
  );
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RecruiterMatchResult | null>(null);
  const [error, setError] = useState("");

  const analyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/recruiter/match`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role_title: roleTitle, job_description: jd }),
      });
      if (!res.ok) throw new Error("Failed");
      setResult((await res.json()) as RecruiterMatchResult);
    } catch {
      setError("Could not reach the backend API. Ensure FastAPI is running on port 8000.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
            AI Recruiter Workspace
          </p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight">
            Job Description Alignment
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--fg-muted)]">
            Paste a job description to map verified skills, projects, experience, unverified gaps,
            and suggested interview topics.
          </p>
        </div>

        <div className="flex gap-2">
          <a
            href={`${API_BASE}/resume/download`}
            download
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-2 font-mono text-xs hover:border-[var(--accent)]"
          >
            <Download className="h-3.5 w-3.5" /> Resume
          </a>
          <Link
            href="/#contact"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 font-mono text-xs font-medium text-[var(--accent-fg)]"
          >
            <Mail className="h-3.5 w-3.5" /> Contact
          </Link>
        </div>
      </div>

      <form onSubmit={analyze} className="surface-card mt-8 space-y-4 rounded-2xl p-6">
        <div>
          <label className="mb-1 block font-mono text-xs text-[var(--fg-muted)]" htmlFor="r-title">
            Target Role Title
          </label>
          <input
            id="r-title"
            value={roleTitle}
            onChange={(e) => setRoleTitle(e.target.value)}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block font-mono text-xs text-[var(--fg-muted)]" htmlFor="r-jd">
            Job Description
          </label>
          <textarea
            id="r-jd"
            rows={5}
            required
            minLength={20}
            value={jd}
            onChange={(e) => setJd(e.target.value)}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 font-mono text-xs font-medium text-[var(--accent-fg)] cursor-pointer disabled:opacity-50"
        >
          <Briefcase className="h-3.5 w-3.5" />
          {loading ? "Analyzing..." : "Analyze Alignment"}
        </button>
        {error && <p className="font-mono text-xs text-rose-400">{error}</p>}
      </form>

      {result && (
        <div className="mt-8 space-y-6">
          <div className="surface-card rounded-2xl p-6">
            <h2 className="font-display text-xl font-semibold">Candidate Summary</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">
              {result.candidate_summary}
            </p>
            <p className="mt-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-[11px] text-[var(--fg-muted)]">
              {result.disclaimer}
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="surface-card rounded-2xl p-6">
              <h3 className="font-mono text-xs uppercase text-emerald-400">
                Matching Verified Skills
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {result.matching_verified_skills.map((s) => (
                  <span
                    key={s}
                    className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="surface-card rounded-2xl p-6">
              <h3 className="font-mono text-xs uppercase text-sky-400">
                Additional JD Terms to Discuss
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {result.missing_or_unverified_skills.length > 0 ? (
                  result.missing_or_unverified_skills.map((s) => (
                    <span
                      key={s}
                      className="rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 font-mono text-xs"
                    >
                      {s}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-[var(--fg-muted)]">
                    Strong alignment — all core JD technologies are covered in verified work.
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="surface-card rounded-2xl p-6">
              <h3 className="font-display text-lg font-semibold">Relevant Case Studies</h3>
              <div className="mt-3 space-y-2">
                {result.relevant_projects.map((p) => (
                  <Link
                    key={p.slug}
                    href={`/projects/${p.slug}`}
                    className="block rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs hover:border-[var(--accent)]"
                  >
                    <div className="font-semibold">{p.title}</div>
                    <div className="mt-1 text-[var(--fg-muted)]">{p.summary}</div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="surface-card rounded-2xl p-6">
              <h3 className="font-display text-lg font-semibold">Suggested Interview Topics</h3>
              <ul className="mt-3 list-disc space-y-2 pl-4 text-xs text-[var(--fg-muted)]">
                {result.suggested_interview_topics.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
