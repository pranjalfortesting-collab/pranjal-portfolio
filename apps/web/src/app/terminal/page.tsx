"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "@/components/layout/ThemeProvider";
import { API_BASE, FALLBACK_EXPERIENCE, FALLBACK_PROFILE, FALLBACK_PROJECTS, FALLBACK_SKILLS } from "@/lib/api";

const COMMANDS = [
  "help",
  "about",
  "skills",
  "experience",
  "projects",
  "resume",
  "github",
  "contact",
  "ai",
  "clear",
  "theme",
  "whoami",
] as const;

interface TermLine {
  id: number;
  kind: "input" | "output";
  text: string;
}

export default function TerminalPage() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [lines, setLines] = useState<TermLine[]>([
    {
      id: 1,
      kind: "output",
      text: "PranjalOS v2.6 (Simulated Read-Only Portfolio Shell). Type 'help' to list commands.",
    },
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [lines]);

  const append = (kind: "input" | "output", text: string) => {
    setLines((prev) => [...prev, { id: Date.now() + Math.random(), kind, text }]);
  };

  const runCommand = async (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    append("input", `pranjal@portfolio:~$ ${trimmed}`);
    setHistory((h) => [trimmed, ...h]);
    setHistIdx(-1);

    const [cmd, ...args] = trimmed.split(/\s+/);
    const lower = cmd.toLowerCase();

    if (lower === "clear") {
      setLines([]);
      return;
    }
    if (lower === "help") {
      append(
        "output",
        `Available commands:\n  ${COMMANDS.join("  ")}\nUse Tab for autocomplete and Up/Down for history.`
      );
      return;
    }
    if (lower === "whoami") {
      append("output", "visitor@pranjalshrivastava.in (role: explorer, shell: simulated-sandbox)");
      return;
    }
    if (lower === "theme") {
      toggleTheme();
      append("output", `Switched theme (was: ${theme}).`);
      return;
    }
    if (lower === "about") {
      try {
        const res = await fetch(`${API_BASE}/profile`);
        const p = res.ok ? await res.json() : FALLBACK_PROFILE;
        append("output", `${p.name} — ${p.headline}\n${p.location} | ${p.years_experience} years\n${p.tagline}`);
      } catch {
        append("output", `${FALLBACK_PROFILE.name} — ${FALLBACK_PROFILE.headline}`);
      }
      return;
    }
    if (lower === "skills") {
      try {
        const res = await fetch(`${API_BASE}/skills`);
        const list = res.ok ? await res.json() : FALLBACK_SKILLS;
        append("output", list.map((s: any) => `[${s.category}] ${s.name}`).join("\n"));
      } catch {
        append("output", FALLBACK_SKILLS.map((s) => `[${s.category}] ${s.name}`).join("\n"));
      }
      return;
    }
    if (lower === "experience") {
      try {
        const res = await fetch(`${API_BASE}/experience`);
        const list = res.ok ? await res.json() : FALLBACK_EXPERIENCE;
        append(
          "output",
          list.map((e: any) => `${e.period} | ${e.role} (${e.organization})\n  ${e.summary}`).join("\n\n")
        );
      } catch {
        append("output", FALLBACK_EXPERIENCE.map((e) => `${e.period} | ${e.role}`).join("\n"));
      }
      return;
    }
    if (lower === "projects") {
      try {
        const res = await fetch(`${API_BASE}/projects`);
        const data = res.ok ? await res.json() : { items: FALLBACK_PROJECTS };
        append(
          "output",
          data.items.map((p: any) => `* ${p.slug} — ${p.title} [${p.category}]`).join("\n")
        );
      } catch {
        append("output", FALLBACK_PROJECTS.map((p) => `* ${p.slug} — ${p.title}`).join("\n"));
      }
      return;
    }
    if (lower === "resume") {
      append("output", `Active resume endpoint: ${API_BASE}/resume/download`);
      return;
    }
    if (lower === "github") {
      try {
        const res = await fetch(`${API_BASE}/github/projects`);
        const data = await res.json();
        if (!data.configured) {
          append("output", data.note || "GitHub username not configured in env.");
        } else {
          append(
            "output",
            data.repositories.map((r: any) => `${r.name} (${r.language}) -> ${r.html_url}`).join("\n") ||
              "No public repositories returned."
          );
        }
      } catch {
        append("output", `Profile link: ${FALLBACK_PROFILE.github_url}`);
      }
      return;
    }
    if (lower === "contact") {
      append("output", `Email: ${FALLBACK_PROFILE.email}\nLocation: ${FALLBACK_PROFILE.location}`);
      return;
    }
    if (lower === "ai") {
      if (args.length > 0) {
        append("output", `Redirecting to Ask Pranjal AI with query: "${args.join(" ")}"...`);
        router.push(`/ai?q=${encodeURIComponent(args.join(" "))}`);
      } else {
        append("output", "Opening Ask Pranjal AI workspace...");
        router.push("/ai");
      }
      return;
    }

    append("output", `Command not found: '${cmd}'. Type 'help' for supported simulated commands.`);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const match = COMMANDS.find((c) => c.startsWith(input.trim().toLowerCase()));
      if (match) setInput(match);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length > 0) {
        const next = Math.min(history.length - 1, histIdx + 1);
        setHistIdx(next);
        setInput(history[next]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histIdx > 0) {
        const next = histIdx - 1;
        setHistIdx(next);
        setInput(history[next]);
      } else {
        setHistIdx(-1);
        setInput("");
      }
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
        Interactive Developer Terminal
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">
        Simulated Portfolio CLI
      </h1>
      <p className="mt-2 text-xs text-[var(--fg-muted)]">
        Safe browser-based command simulator (no OS shell execution). Try{" "}
        <code className="text-[var(--accent)]">help</code>,{" "}
        <code className="text-[var(--accent)]">projects</code>,{" "}
        <code className="text-[var(--accent)]">skills</code>, or{" "}
        <code className="text-[var(--accent)]">ai What is Pranjal&apos;s Frappe experience?</code>
      </p>

      <div
        onClick={() => inputRef.current?.focus()}
        className="mt-6 h-[480px] overflow-y-auto rounded-2xl border border-[var(--border)] bg-[#07090d] p-5 font-mono text-xs text-slate-200 shadow-lg"
      >
        <div className="space-y-3 whitespace-pre-wrap">
          {lines.map((line) => (
            <div
              key={line.id}
              className={line.kind === "input" ? "text-[var(--accent)]" : "text-slate-300"}
            >
              {line.text}
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const val = input;
            setInput("");
            void runCommand(val);
          }}
          className="mt-4 flex items-center gap-2"
        >
          <span className="shrink-0 text-emerald-400">pranjal@portfolio:~$</span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            aria-label="Terminal command input"
            placeholder="Type a command..."
            autoFocus
            className="w-full bg-transparent text-slate-100 outline-none placeholder:text-slate-600"
          />
        </form>
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
