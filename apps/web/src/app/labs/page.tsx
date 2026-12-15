"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Play, Search, Server, Code2, Sparkles } from "lucide-react";
import { API_BASE } from "@/lib/api";

const API_DEMOS = [
  { label: "GET /health", method: "GET", path: "/health" },
  { label: "GET /profile", method: "GET", path: "/profile" },
  { label: "GET /skills", method: "GET", path: "/skills" },
  { label: "GET /projects", method: "GET", path: "/projects" },
];

const MCP_TOOLS = [
  "get_profile",
  "get_skills",
  "get_experience",
  "list_projects",
  "get_project_details",
  "search_portfolio",
  "get_resume",
  "match_job_description",
  "get_contact_info",
  "get_availability",
  "get_github_projects",
];

const PYTHON_SNIPPET = `def validate_travel_advance(doc, method=None):
    """Frappe doc_events hook enforcing policy limits before approval."""
    limit = frappe.db.get_value("Travel Policy", doc.grade, "max_advance") or 0
    if doc.requested_advance > limit:
        frappe.throw(f"Advance {doc.requested_advance} exceeds policy limit ({limit}).")`;

export default function LabsPage() {
  const [apiOutput, setApiOutput] = useState<string>("Click an endpoint above to inspect live JSON.");
  const [searchQuery, setSearchQuery] = useState("municipal revenue Frappe");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [githubData, setGithubData] = useState<any>(null);

  useEffect(() => {
    fetch(`${API_BASE}/github/projects`)
      .then((r) => r.json())
      .then(setGithubData)
      .catch(() => null);
  }, []);

  const runApiDemo = async (path: string) => {
    setApiOutput("Fetching...");
    try {
      const res = await fetch(`${API_BASE}${path}`);
      const data = await res.json();
      setApiOutput(JSON.stringify(data, null, 2));
    } catch {
      setApiOutput("Backend API is offline in this static preview. Start FastAPI on port 8000.");
    }
  };

  const runSemanticSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/ai/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: searchQuery, top_k: 4 }),
      });
      const data = await res.json();
      setSearchResults(data.results || []);
    } catch {
      setSearchResults([]);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
        Developer Playground
      </p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight">
        Engineering Labs
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-[var(--fg-muted)]">
        Live REST API explorer, semantic RAG search, MCP tool catalog, architecture overview,
        and curated Python/Frappe patterns. Arbitrary code execution is disabled by design.
      </p>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {/* REST API Explorer */}
        <section className="surface-card rounded-2xl p-6">
          <div className="flex items-center gap-2 font-display text-lg font-semibold">
            <Server className="h-4 w-4 text-[var(--accent)]" /> Live REST API Explorer
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {API_DEMOS.map((d) => (
              <button
                key={d.path}
                type="button"
                onClick={() => void runApiDemo(d.path)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono text-xs hover:border-[var(--accent)] cursor-pointer"
              >
                <Play className="h-3 w-3 text-[var(--accent)]" /> {d.label}
              </button>
            ))}
          </div>
          <pre className="mt-4 max-h-64 overflow-auto rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 font-mono text-xs text-slate-300">
            {apiOutput}
          </pre>
        </section>

        {/* Semantic Search Demo */}
        <section className="surface-card rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 font-display text-lg font-semibold">
              <Search className="h-4 w-4 text-[var(--accent)]" /> Semantic RAG Search
            </span>
            <Link href="/ai" className="inline-flex items-center gap-1 font-mono text-xs text-[var(--accent)] hover:underline">
              <Sparkles className="h-3.5 w-3.5" /> SSE Chat
            </Link>
          </div>
          <form onSubmit={runSemanticSearch} className="mt-4 flex gap-2">
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs"
              placeholder="Search verified knowledge chunks..."
            />
            <button
              type="submit"
              className="rounded-lg bg-[var(--accent)] px-4 py-2 font-mono text-xs font-medium text-[var(--accent-fg)] cursor-pointer"
            >
              Search
            </button>
          </form>
          <div className="mt-4 max-h-56 space-y-2 overflow-auto">
            {searchResults.length > 0 ? (
              searchResults.map((r) => (
                <div key={r.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs">
                  <div className="flex justify-between font-mono text-[var(--accent)]">
                    <span>{r.title}</span>
                    <span>score: {r.score}</span>
                  </div>
                  <p className="mt-1 text-[var(--fg-muted)]">{r.content}</p>
                </div>
              ))
            ) : (
              <p className="text-xs text-[var(--fg-muted)]">
                Run a query to inspect chunk similarity scores from the FastAPI RAG index.
              </p>
            )}
          </div>
        </section>

        {/* MCP Tool Explorer */}
        <section className="surface-card rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold">MCP Server Tool Explorer</h2>
          <p className="mt-1 text-xs text-[var(--fg-muted)]">
            Streamable HTTP endpoint exposing strictly read-only portfolio tools.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {MCP_TOOLS.map((t) => (
              <span
                key={t}
                className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-mono text-xs text-[var(--accent-secondary)]"
              >
                {t}()
              </span>
            ))}
          </div>
          <pre className="mt-4 overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-[11px] text-[var(--fg-muted)]">
{`{
  "mcpServers": {
    "pranjal-portfolio": {
      "type": "streamable-http",
      "url": "http://localhost:8001/mcp"
    }
  }
}`}
          </pre>
        </section>

        {/* Python Example & GitHub */}
        <section className="surface-card rounded-2xl p-6">
          <div className="flex items-center gap-2 font-display text-lg font-semibold">
            <Code2 className="h-4 w-4 text-[var(--accent)]" /> Python / Frappe Pattern & GitHub
          </div>
          <pre className="mt-4 overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-xs text-slate-300">
            {PYTHON_SNIPPET}
          </pre>
          <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs text-[var(--fg-muted)]">
            {githubData?.configured && githubData.repositories?.length > 0 ? (
              <ul className="space-y-1">
                {githubData.repositories.slice(0, 4).map((r: any) => (
                  <li key={r.name}>
                    <a href={r.html_url} target="_blank" rel="noreferrer" className="text-[var(--accent)] hover:underline">
                      {r.name}
                    </a>{" "}
                    — {r.language}
                  </li>
                ))}
              </ul>
            ) : (
              <span>
                Public GitHub stats: {githubData?.note || "Configure GITHUB_USERNAME to display live repositories."}
              </span>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
