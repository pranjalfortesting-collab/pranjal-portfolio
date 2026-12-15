"use client";

import React, { useEffect, useState } from "react";
import { Lock, RefreshCw, ShieldCheck } from "lucide-react";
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

  useEffect(() => {
    const saved = window.sessionStorage.getItem("pranjal-admin-token");
    if (saved) setToken(saved);
  }, []);

  const loadDashboard = async (jwt: string) => {
    const headers = { Authorization: `Bearer ${jwt}` };
    const [pRes, iRes, aRes, fRes] = await Promise.all([
      fetch(`${API_BASE}/admin/projects`, { headers }),
      fetch(`${API_BASE}/admin/inquiries`, { headers }),
      fetch(`${API_BASE}/admin/analytics`, { headers }),
      fetch(`${API_BASE}/feature-flags`),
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
        <div className="mt-8 grid gap-4 sm:grid-cols-4">
          <div className="surface-card rounded-xl p-4">
            <div className="font-mono text-xs text-[var(--fg-muted)]">AI Requests</div>
            <div className="mt-1 font-display text-2xl font-semibold">{analytics.ai_requests}</div>
          </div>
          <div className="surface-card rounded-xl p-4">
            <div className="font-mono text-xs text-[var(--fg-muted)]">Total AI Tokens</div>
            <div className="mt-1 font-display text-2xl font-semibold">{analytics.total_ai_tokens}</div>
          </div>
          <div className="surface-card rounded-xl p-4">
            <div className="font-mono text-xs text-[var(--fg-muted)]">Est. AI Cost (USD)</div>
            <div className="mt-1 font-display text-2xl font-semibold">${analytics.estimated_ai_cost_usd}</div>
          </div>
          <div className="surface-card rounded-xl p-4">
            <div className="font-mono text-xs text-[var(--fg-muted)]">Inquiries</div>
            <div className="mt-1 font-display text-2xl font-semibold">{analytics.total_inquiries}</div>
          </div>
        </div>
      )}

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
