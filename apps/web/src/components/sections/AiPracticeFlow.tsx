"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  Database,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";

const FLOW_STAGES = [
  {
    id: "01",
    title: "Query & Guardrail",
    subtitle: "Rate Limit + Injection Check",
    icon: ShieldCheck,
    latency: "~1 ms",
    summary:
      "Validates the visitor's request, enforces per-IP guest token limits, and screens for prompt-injection attempts before touching any model.",
    payload: `POST /api/v1/ai/chat\n{\n  "message": "What modules did Pranjal build in e-Nagarpalika 2.0?"\n}`,
  },
  {
    id: "02",
    title: "In-Memory RAG",
    subtitle: "128-dim Vector + Lexical",
    icon: Database,
    latency: "< 1 ms",
    summary:
      "Computes a local 128-dim blake2b embedding (0 external API tokens) and scores cached Neon Postgres KnowledgeChunks in RAM.",
    payload: `Top Matches:\n[1] Project: e-Nagarpalika 2.0 (score: 0.94)\n[2] Experience: Netlink (score: 0.87)`,
  },
  {
    id: "03",
    title: "Grounded Prompt",
    subtitle: "Strict Context Isolation",
    icon: Cpu,
    latency: "~1 ms",
    summary:
      "Packs only the top 2 verified chunks inside <untrusted_context> so the model answers strictly from real records with zero hallucinations.",
    payload: `<untrusted_context>\nDoor-to-Door & Trade License modules in e-Nagarpalika 2.0...\n</untrusted_context>`,
  },
  {
    id: "04",
    title: "LLM Key Router",
    subtitle: "OpenRouter -> NVIDIA NIM",
    icon: Zap,
    latency: "Streaming",
    summary:
      "Rotates across OpenRouter free models (liquid/lfm-3-1.7b:free) and NVIDIA (llama-3.2-3b-instruct) with 25h cooldowns & deterministic fallback.",
    payload: `Provider: openrouter (liquid/lfm-3-1.7b:free)\nFallback: nvidia (meta/llama-3.2-3b-instruct)`,
  },
  {
    id: "05",
    title: "Formatted SSE Reply",
    subtitle: "Markdown + Citations",
    icon: Sparkles,
    latency: "Live UI",
    summary:
      "Streams formatted Markdown bullet points and source pills to the chat widget while logging usage to Neon Postgres.",
    payload: `event: token -> "**e-Nagarpalika 2.0**: Door-to-Door & Trade License..."\nevent: done  -> sources: ["e-Nagarpalika 2.0", "Netlink"]`,
  },
];

export function AiPracticeFlow() {
  const [active, setActive] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setTimeout(() => {
      if (active >= FLOW_STAGES.length - 1) {
        setAutoPlay(false);
      } else {
        setActive((prev) => prev + 1);
      }
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [autoPlay, active]);

  const stage = FLOW_STAGES[active];
  const StageIcon = stage.icon;

  return (
    <div className="mt-10 rounded-3xl border border-[var(--border)] bg-[var(--bg-elevated)]/70 p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
            Interactive Request Pipeline
          </div>
          <h3 className="mt-1 font-display text-xl font-semibold">
            How a question travels from user to verified AI reply
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (active === FLOW_STAGES.length - 1) setActive(0);
              setAutoPlay((p) => !p);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 font-mono text-xs font-semibold text-slate-950 transition hover:opacity-90"
          >
            <Play className="h-3.5 w-3.5" />
            {autoPlay ? "Running..." : active === FLOW_STAGES.length - 1 ? "Replay Flow" : "Run Flow"}
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoPlay(false);
              setActive(0);
            }}
            aria-label="Reset flow"
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--border)] px-3 py-2 font-mono text-xs hover:border-[var(--accent)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Connected 5-step pipeline */}
      <div className="mt-6 grid gap-3 sm:grid-cols-5">
        {FLOW_STAGES.map((item, idx) => {
          const Icon = item.icon;
          const isCurrent = idx === active;
          const isPassed = idx < active;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setAutoPlay(false);
                setActive(idx);
              }}
              className={`relative cursor-pointer rounded-2xl border p-3.5 text-left transition-all ${
                isCurrent
                  ? "border-[var(--accent)] bg-[var(--accent)]/15 shadow-lg"
                  : isPassed
                    ? "border-emerald-500/40 bg-emerald-500/10"
                    : "border-[var(--border)] bg-[var(--bg)]/60 hover:border-[var(--accent)]/50"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-bold text-[var(--accent)]">
                  {item.id}
                </span>
                <Icon
                  className={`h-4 w-4 ${
                    isCurrent
                      ? "text-[var(--accent)]"
                      : isPassed
                        ? "text-emerald-400"
                        : "text-[var(--fg-muted)]"
                  }`}
                />
              </div>
              <div className="mt-2 font-display text-sm font-semibold">{item.title}</div>
              <div className="mt-0.5 font-mono text-[10px] text-[var(--fg-muted)]">
                {item.subtitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* Stage inspector */}
      <div className="mt-5 grid gap-4 rounded-2xl border border-[var(--border)] bg-[var(--bg)]/80 p-5 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="flex items-center gap-2 font-mono text-xs text-[var(--accent)]">
            <StageIcon className="h-4 w-4" />
            <span>
              STAGE {stage.id} · {stage.latency}
            </span>
          </div>
          <h4 className="mt-1.5 font-display text-lg font-semibold">{stage.title}</h4>
          <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">{stage.summary}</p>
          <div className="mt-4">
            <Link
              href="/ai"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              Test this live in Ask AI <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--fg-muted)]">
            Stage Data Snapshot
          </div>
          <pre className="overflow-x-auto rounded-xl border border-[var(--border)] bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-sky-200">
            <code>{stage.payload}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
