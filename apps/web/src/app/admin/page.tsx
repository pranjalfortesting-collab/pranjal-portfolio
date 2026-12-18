"use client";

import React, { useEffect, useState } from "react";
import { Activity, FileText, Lock, RefreshCw, ShieldCheck, Trash2, Upload } from "lucide-react";
import { API_BASE } from "@/lib/api";

export default function AdminPage() {
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState("admin@pranjalshrivastava.in");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const [projects, setProjects] = useState<any[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [flags, setFlags] = useState<any[]>([]);
  const [ragDocs, setRagDocs] = useState<any[]>([]);
  const [ragTitle, setRagTitle] = useState("");
  const [ragCategory, setRagCategory] = useState("about");
  const [ragContent, setRagContent] = useState("");
  const [ragSaving, setRagSaving] = useState(false);
  const [aiTesting, setAiTesting] = useState(false);
  const [aiTestReport, setAiTestReport] = useState<any>(null);

  useEffect(() => {
    const saved = window.sessionStorage.getItem("pranjal-admin-token");
    if (saved) setToken(saved);
  }, []);

  const loadDashboard = async (jwt: string) => {
    const headers = { Authorization: `Bearer ${jwt}` };
    const [pRes, iRes, aRes, fRes, rRes] = await Promise.all([
      fetch(`${API_BASE}/admin/projects`, { headers }),
      fetch(`${API_BASE}/admin/inquiries`, { headers }),
      fetch(`${API_BASE}/admin/analytics`, { headers }),
      fetch(`${API_BASE}/feature-flags`),
      fetch(`${API_BASE}/admin/rag/documents`, { headers }),
    ]);
    if (pRes.status === 401) {
      window.sessionStorage.removeItem("pranjal-admin-token");
      setToken(null);
      return;
    }
    if (pRes.ok) setProjects(await pRes.json());
    if (iRes.ok) setInquiries(await iRes.json());
    if (aRes.ok) setAnalytics(await aRes.json());
    if (fRes.ok) setFlags(await fRes.json());
    if (rRes.ok) setRagDocs(await rRes.json());
  };

  useEffect(() => {
    if (token) void loadDashboard(token);
  }, [token]);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch(`${API_BASE}/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) throw new Error("Invalid credentials");
      const data = await res.json();
      window.sessionStorage.setItem("pranjal-admin-token", data.access_token);
      setToken(data.access_token);
    } catch {
      setError("Authentication failed. Verify ADMIN_EMAIL and ADMIN_PASSWORD on the API.");
    }
  };

  const rebuildEmbeddings = async () => {
    if (!token) return;
    setStatusMsg("Rebuilding RAG embeddings...");
    const res = await fetch(`${API_BASE}/admin/rag/rebuild`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const d = await res.json();
      setStatusMsg(`Rebuilt RAG index: ${d.chunk_count} verified chunks.`);
    }
  };

  const toggleFlag = async (key: string, enabled: boolean) => {
    if (!token) return;
    await fetch(`${API_BASE}/admin/feature-flags/${key}`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ enabled: !enabled }),
    });
    await loadDashboard(token);
  };

  const handleRagFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    if (!ragTitle.trim()) {
      setRagTitle(file.name.replace(/\.[^.]+$/, ""));
    }
    setRagContent(text);
  };

  const saveRagDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setRagSaving(true);
    setStatusMsg("");
    try {
      const res = await fetch(`${API_BASE}/admin/rag/documents`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: ragTitle,
          category: ragCategory,
          content_text: ragContent,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setStatusMsg(err.detail || "Failed to save RAG document.");
        return;
      }
      const d = await res.json();
      setRagTitle("");
      setRagContent("");
      setStatusMsg(`Saved "${d.title}" and rebuilt RAG index (${d.chunk_count} total chunks).`);
      await loadDashboard(token);
    } finally {
      setRagSaving(false);
    }
  };

  const deleteRagDocument = async (docId: number) => {
    if (!token) return;
    const res = await fetch(`${API_BASE}/admin/rag/documents/${docId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const d = await res.json();
      setStatusMsg(`Deleted RAG document. Total chunks: ${d.chunk_count}.`);
      await loadDashboard(token);
    }
  };

  const testAiKeys = async () => {
    if (!token) return;
    setAiTesting(true);
    setStatusMsg("");
    try {
      const res = await fetch(`${API_BASE}/admin/ai/test`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const d = await res.json();
        setAiTestReport(d);
        setStatusMsg(
          `AI Key Check: ${d.working_keys}/${d.total_keys} keys working.`
        );
      } else {
        setStatusMsg("Failed to test AI keys.");
      }
    } finally {
      setAiTesting(false);
    }
  };

  if (!token) {
    return (
      <div className="mx-auto max-w-md px-4 py-20">
        <div className="surface-card rounded-2xl p-6">
          <div className="flex items-center gap-2 font-mono text-xs text-[var(--accent)]">
            <Lock className="h-4 w-4" /> Protected Admin Console
          </div>
          <h1 className="mt-2 font-display text-2xl font-semibold">Administrator Sign In</h1>
          <form onSubmit={login} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block font-mono text-xs text-[var(--fg-muted)]" htmlFor="a-email">
                Email
              </label>
              <input
                id="a-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-xs text-[var(--fg-muted)]" htmlFor="a-pass">
                Password
              </label>
              <input
                id="a-pass"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-full bg-[var(--accent)] py-2.5 font-mono text-xs font-medium text-[var(--accent-fg)] cursor-pointer"
            >
              Sign In
            </button>
            {error && <p className="font-mono text-xs text-rose-400">{error}</p>}
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="flex items-center gap-1.5 font-mono text-xs text-emerald-400">
            <ShieldCheck className="h-4 w-4" /> Authenticated Admin Session
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold">Portfolio Control Center</h1>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void rebuildEmbeddings()}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 font-mono text-xs font-medium text-[var(--accent-fg)] cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Rebuild RAG Embeddings
          </button>
          <button
            type="button"
            onClick={() => {
              window.sessionStorage.removeItem("pranjal-admin-token");
              setToken(null);
            }}
            className="rounded-full border border-[var(--border)] px-4 py-2 font-mono text-xs cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="mt-4 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent)]/10 p-3 font-mono text-xs">
          {statusMsg}
        </div>
      )}

      {analytics && (
        <div className="mt-8 space-y-5">
          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
            <div className="surface-card rounded-xl p-4">
              <div className="font-mono text-xs text-[var(--fg-muted)]">Unique Visitors</div>
              <div className="mt-1 font-display text-2xl font-semibold text-[var(--accent)]">
                {analytics.unique_visitors ?? 0}
              </div>
            </div>
            <div className="surface-card rounded-xl p-4">
              <div className="font-mono text-xs text-[var(--fg-muted)]">Total Page Views</div>
              <div className="mt-1 font-display text-2xl font-semibold">
                {analytics.page_views_total ?? 0}
              </div>
            </div>
            <div className="surface-card rounded-xl p-4">
              <div className="font-mono text-xs text-[var(--fg-muted)]">Today&apos;s Views</div>
              <div className="mt-1 font-display text-2xl font-semibold text-emerald-400">
                {analytics.page_views_today ?? 0}
              </div>
            </div>
            <div className="surface-card rounded-xl p-4">
              <div className="font-mono text-xs text-[var(--fg-muted)]">Avg Stay Time</div>
              <div className="mt-1 font-display text-2xl font-semibold text-sky-400">
                {analytics.avg_duration_seconds ? `${analytics.avg_duration_seconds}s` : "—"}
              </div>
            </div>
            <div className="surface-card rounded-xl p-4">
              <div className="font-mono text-xs text-[var(--fg-muted)]">AI Requests</div>
              <div className="mt-1 font-display text-2xl font-semibold">{analytics.ai_requests}</div>
            </div>
            <div className="surface-card rounded-xl p-4">
              <div className="font-mono text-xs text-[var(--fg-muted)]">Est. AI Cost (USD)</div>
              <div className="mt-1 font-display text-2xl font-semibold">${analytics.estimated_ai_cost_usd}</div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="surface-card rounded-2xl p-4">
              <div className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                Traffic Sources
              </div>
              <div className="mt-3 space-y-1.5 text-xs">
                {analytics.sources?.length > 0 ? (
                  analytics.sources.map((s: any) => (
                    <div key={s.name} className="flex justify-between font-mono">
                      <span className="truncate">{s.name}</span>
                      <span className="text-[var(--accent)]">{s.count}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-[var(--fg-muted)]">No source data yet.</p>
                )}
              </div>
            </div>

            <div className="surface-card rounded-2xl p-4">
              <div className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                Visitor Locations
              </div>
              <div className="mt-3 space-y-1.5 text-xs">
                {analytics.locations?.length > 0 ? (
                  analytics.locations.map((l: any) => (
                    <div key={l.name} className="flex justify-between gap-2 font-mono">
                      <span className="truncate">{l.name}</span>
                      <span className="text-emerald-400">{l.count}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-[var(--fg-muted)]">No location data yet.</p>
                )}
              </div>
            </div>

            <div className="surface-card rounded-2xl p-4">
              <div className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                Devices &amp; Browsers
              </div>
              <div className="mt-3 space-y-1.5 text-xs">
                {analytics.devices?.map((d: any) => (
                  <div key={d.name} className="flex justify-between font-mono">
                    <span>{d.name}</span>
                    <span className="text-[var(--accent)]">{d.count}</span>
                  </div>
                ))}
                {analytics.browsers?.length > 0 && (
                  <div className="mt-2 border-t border-[var(--border)] pt-2">
                    {analytics.browsers.map((b: any) => (
                      <div key={b.name} className="flex justify-between font-mono text-[11px] text-[var(--fg-muted)]">
                        <span>{b.name}</span>
                        <span>{b.count}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="surface-card rounded-2xl p-4">
              <div className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                Top Pages (Views / Avg)
              </div>
              <div className="mt-3 space-y-1.5 text-xs">
                {analytics.top_pages?.length > 0 ? (
                  analytics.top_pages.map((p: any) => (
                    <div key={p.route} className="flex justify-between gap-2 font-mono">
                      <span className="truncate">{p.route}</span>
                      <span className="shrink-0 text-[var(--accent)]">
                        {p.views} · {p.avg_seconds ? `${p.avg_seconds}s` : "—"}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-[var(--fg-muted)]">No page views yet.</p>
                )}
              </div>
            </div>
          </div>

          {analytics.recent_visits?.length > 0 && (
            <div className="surface-card overflow-x-auto rounded-2xl p-5">
              <div className="mb-3 font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                Recent Visitor Sessions
              </div>
              <table className="w-full text-left font-mono text-xs">
                <thead>
                  <tr className="border-b border-[var(--border)] text-[var(--fg-muted)]">
                    <th className="py-2 pr-3">Page</th>
                    <th className="py-2 pr-3">Source</th>
                    <th className="py-2 pr-3">Location</th>
                    <th className="py-2 pr-3">Device / Browser</th>
                    <th className="py-2 pr-3">Stay</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.recent_visits.map((v: any, idx: number) => (
                    <tr key={idx} className="border-b border-[var(--border)]/50">
                      <td className="py-2 pr-3 text-[var(--accent)]">{v.route}</td>
                      <td className="py-2 pr-3">{v.source}</td>
                      <td className="py-2 pr-3">{v.location}</td>
                      <td className="py-2 pr-3 text-[var(--fg-muted)]">
                        {v.device} · {v.browser} ({v.os})
                      </td>
                      <td className="py-2 pr-3 text-emerald-400">
                        {v.duration_seconds > 0 ? `${v.duration_seconds}s` : "active"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* AI API & Key Health Check */}
      <section className="surface-card mt-8 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
              <Activity className="h-4 w-4 text-[var(--accent)]" />
              AI API &amp; Key Health Check
            </h2>
            <p className="mt-1 text-xs text-[var(--fg-muted)]">
              Tests every configured OpenRouter &amp; NVIDIA key with a tiny 5-token ping (keys stay masked).
            </p>
          </div>
          <button
            type="button"
            disabled={aiTesting}
            onClick={() => void testAiKeys()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 font-mono text-xs font-medium text-[var(--accent-fg)] disabled:opacity-60"
          >
            <Activity className="h-3.5 w-3.5" />
            {aiTesting ? "Testing APIs..." : "Test All AI Keys"}
          </button>
        </div>

        {aiTestReport && (
          <div className="mt-5 space-y-3">
            <div className="flex flex-wrap gap-3 font-mono text-xs">
              <span className="rounded-full bg-white/10 px-3 py-1">
                Total: {aiTestReport.total_keys}
              </span>
              <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-emerald-300">
                Working: {aiTestReport.working_keys}
              </span>
              <span className="rounded-full bg-rose-500/20 px-3 py-1 text-rose-300">
                Failed: {aiTestReport.failed_keys}
              </span>
            </div>

            {aiTestReport.results?.length > 0 ? (
              <div className="space-y-2">
                {aiTestReport.results.map((r: any) => (
                  <div
                    key={r.slot}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs"
                  >
                    <div>
                      <span className="font-mono font-semibold uppercase text-[var(--accent)]">
                        {r.provider}
                      </span>{" "}
                      <span className="font-mono text-[var(--fg-muted)]">
                        ({r.key_hint}) · {r.model}
                      </span>
                      <div className="mt-0.5 font-mono text-[11px] text-[var(--fg-muted)]">
                        {r.detail} · {r.latency_ms} ms
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] ${
                        r.ok
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-rose-500/20 text-rose-300"
                      }`}
                    >
                      {r.ok ? "WORKING" : "FAILED"}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[var(--fg-muted)]">
                No active OpenRouter or NVIDIA keys configured yet (only placeholders or empty).
              </p>
            )}
          </div>
        )}
      </section>

      {/* RAG Knowledge Upload Section */}
      <section className="surface-card mt-8 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
              <FileText className="h-4 w-4 text-[var(--accent)]" />
              RAG Knowledge Base (About Me &amp; Notes)
            </h2>
            <p className="mt-1 text-xs text-[var(--fg-muted)]">
              Upload a <code>.txt</code> / <code>.md</code> file or write details about yourself. Saving automatically re-indexes RAG for Ask AI.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border)] px-3.5 py-1.5 font-mono text-xs hover:border-[var(--accent)]">
            <Upload className="h-3.5 w-3.5 text-[var(--accent)]" />
            Load .txt / .md file
            <input
              type="file"
              accept=".txt,.md,text/plain,text/markdown"
              onChange={(e) => void handleRagFile(e)}
              className="hidden"
            />
          </label>
        </div>

        <form onSubmit={saveRagDocument} className="mt-5 grid gap-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block font-mono text-xs text-[var(--fg-muted)]" htmlFor="rag-title">
                Document Title
              </label>
              <input
                id="rag-title"
                required
                placeholder="e.g. Certifications, ERP Architecture, Interview Notes"
                value={ragTitle}
                onChange={(e) => setRagTitle(e.target.value)}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-xs text-[var(--fg-muted)]" htmlFor="rag-cat">
                Category
              </label>
              <select
                id="rag-cat"
                value={ragCategory}
                onChange={(e) => setRagCategory(e.target.value)}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
              >
                <option value="about">About Me</option>
                <option value="experience">Experience</option>
                <option value="project">Project</option>
                <option value="faq">FAQ</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block font-mono text-xs text-[var(--fg-muted)]" htmlFor="rag-content">
              Information for Ask AI
            </label>
            <textarea
              id="rag-content"
              required
              minLength={10}
              rows={5}
              placeholder="Write or paste facts about your background, achievements, projects, or anything you want Ask AI to answer..."
              value={ragContent}
              onChange={(e) => setRagContent(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <button
              type="submit"
              disabled={ragSaving}
              className="cursor-pointer rounded-full bg-[var(--accent)] px-5 py-2 font-mono text-xs font-medium text-[var(--accent-fg)] disabled:opacity-60"
            >
              {ragSaving ? "Indexing..." : "Save & Index for RAG"}
            </button>
          </div>
        </form>

        <div className="mt-6 space-y-2">
          <div className="font-mono text-xs text-[var(--fg-muted)]">
            Uploaded Custom Documents ({ragDocs.length})
          </div>
          {ragDocs.length > 0 ? (
            ragDocs.map((doc) => (
              <div
                key={doc.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-semibold">
                    {doc.title}{" "}
                    <span className="ml-1 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-[var(--accent)]">
                      {doc.category}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[var(--fg-muted)]">{doc.content_text}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void deleteRagDocument(doc.id)}
                  aria-label={`Delete ${doc.title}`}
                  className="shrink-0 cursor-pointer rounded-lg border border-rose-500/30 p-1.5 text-rose-400 hover:bg-rose-500/15"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          ) : (
            <p className="text-xs text-[var(--fg-muted)]">No custom RAG documents uploaded yet.</p>
          )}
        </div>
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="surface-card rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold">Projects & Configurable Placeholders</h2>
          <div className="mt-4 space-y-2">
            {projects.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs"
              >
                <div>
                  <div className="font-semibold">{p.title}</div>
                  <div className="font-mono text-[10px] text-[var(--fg-muted)]">{p.slug}</div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] ${
                    p.is_published
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-amber-500/15 text-amber-400"
                  }`}
                >
                  {p.is_published ? "PUBLISHED" : "UNPUBLISHED"}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="surface-card rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold">Feature Flags</h2>
          <div className="mt-4 space-y-2">
            {flags.map((f) => (
              <div
                key={f.key}
                className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs"
              >
                <div>
                  <div className="font-mono font-semibold">{f.key}</div>
                  <div className="text-[var(--fg-muted)]">{f.description}</div>
                </div>
                <button
                  type="button"
                  onClick={() => void toggleFlag(f.key, f.enabled)}
                  className={`rounded-full px-3 py-1 font-mono text-[10px] cursor-pointer ${
                    f.enabled ? "bg-emerald-500/20 text-emerald-300" : "bg-slate-700 text-slate-300"
                  }`}
                >
                  {f.enabled ? "ENABLED" : "DISABLED"}
                </button>
              </div>
            ))}
          </div>

          <h2 className="mt-8 font-display text-lg font-semibold">Recent Inquiries</h2>
          <div className="mt-3 space-y-2">
            {inquiries.length > 0 ? (
              inquiries.map((inq) => (
                <div key={inq.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs">
                  <div className="font-semibold">
                    {inq.name} ({inq.email})
                  </div>
                  <p className="mt-1 text-[var(--fg-muted)]">{inq.message}</p>
                </div>
              ))
            ) : (
              <p className="text-xs text-[var(--fg-muted)]">No contact inquiries recorded yet.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
