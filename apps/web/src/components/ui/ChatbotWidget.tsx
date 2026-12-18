"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Companion } from "@/components/three/Universe";
import { Send, Sparkles, X, Maximize2 } from "lucide-react";
import { FormattedMessage } from "@/components/ui/FormattedMessage";
import { API_BASE } from "@/lib/api";

interface Msg {
  role: "user" | "assistant";
  content: string;
  sources?: { title: string }[];
}

const QUICK_PROMPTS = [
  "What did Pranjal build at Oodles?",
  "What did Pranjal do at Netlink?",
  "Tell me about his RAG, n8n & MCP projects",
  "What open-source & AI work has he built?",
];

export function ChatbotWidget() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      if (!document.querySelector(".driving-world") && !localStorage.getItem("ai_welcomed")) {
        setOpen(true);
        localStorage.setItem("ai_welcomed", "1");
      }
    } catch {
      // ignore storage errors
    }
    const onOpen = () => setOpen(true);
    window.addEventListener("open-ai-chatbot", onOpen);
    return () => window.removeEventListener("open-ai-chatbot", onOpen);
  }, []);
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "Hi! I'm Pranjal's RAG Assistant, connected to his FastAPI knowledge base. Ask me about his experience, projects (RAG, n8n, MCP, FastAPI, Grok bot), or skills.",
    },
  ]);
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [streaming, setStreaming] = useState(false);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || streaming) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: trimmed }, { role: "assistant", content: "" }]);
    setStreaming(true);

    try {
      const adminToken =
        typeof window !== "undefined"
          ? window.sessionStorage.getItem("pranjal-admin-token")
          : null;
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (adminToken) {
        headers.Authorization = `Bearer ${adminToken}`;
      }
      const res = await fetch(`${API_BASE}/ai/chat`, {
        method: "POST",
        headers,
        body: JSON.stringify({ message: trimmed, conversation_id: conversationId }),
      });
      if (!res.ok || !res.body) throw new Error("API unavailable");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop() || "";

        for (const evt of events) {
          const lines = evt.split("\n");
          const eventLine = lines.find((l) => l.startsWith("event: "));
          const dataLine = lines.find((l) => l.startsWith("data: "));
          if (!eventLine || !dataLine) continue;
          const eventName = eventLine.slice(7).trim();
          const data = JSON.parse(dataLine.slice(6));

          if (eventName === "meta" && data.conversation_id) {
            setConversationId(data.conversation_id);
          } else if (eventName === "token" && data.text) {
            setMessages((prev) => {
              const copy = [...prev];
              const last = copy[copy.length - 1];
              copy[copy.length - 1] = { ...last, content: last.content + data.text };
              return copy;
            });
          } else if (eventName === "done") {
            setMessages((prev) => {
              const copy = [...prev];
              const last = copy[copy.length - 1];
              copy[copy.length - 1] = { ...last, sources: data.sources || [] };
              return copy;
            });
          }
        }
      }
    } catch {
      setMessages((prev) => {
        const copy = [...prev];
        copy[copy.length - 1] = {
          role: "assistant",
          content: /oodles|medical chatbot/i.test(trimmed) ? "Pranjal worked with clients at Oodles on end-to-end ERP implementations and custom ERP software. He also built AI features, including an AI chatbot and a medical chatbot." : "Could not reach the FastAPI RAG API on port 8000. Ensure the backend is running.",
        };
        return copy;
      });
    } finally {
      setStreaming(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <div
          data-lenis-prevent
          onWheel={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          className="glass-panel mb-3 flex h-[470px] w-[min(390px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl shadow-2xl"
        >
          <div className="flex shrink-0 items-center justify-between border-b border-[var(--border)] bg-[var(--bg)]/90 px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent)]/15 text-[var(--accent)]">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <div className="font-display text-xs font-semibold">Ask Pranjal · RAG AI</div>
                <div className="font-mono text-[10px] text-emerald-400">● FastAPI RAG Connected</div>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <Link
                href="/ai"
                aria-label="Open full AI workspace"
                className="rounded-lg p-1.5 text-[var(--fg-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chatbot"
                className="rounded-lg p-1.5 text-[var(--fg-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            data-lenis-prevent
            onWheel={(e) => e.stopPropagation()}
            tabIndex={0}
            className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-3.5 text-xs outline-none"
          >
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`rounded-xl p-3 leading-relaxed ${
                  m.role === "user"
                    ? "ml-auto max-w-[85%] border border-[var(--accent)]/40 bg-[var(--accent)]/15"
                    : "mr-auto max-w-[92%] border border-[var(--border)] bg-[var(--bg)]/80"
                }`}
              >
                <FormattedMessage content={m.content || "..."} />
                {m.sources && m.sources.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1 border-t border-[var(--border)] pt-1.5">
                    {m.sources.map((s, sIdx) => (
                      <span
                        key={sIdx}
                        className="rounded border border-[var(--border)] px-1.5 py-0.5 font-mono text-[9px] text-[var(--fg-muted)]"
                      >
                        {s.title}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {messages.length === 1 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void sendMessage(q)}
                    className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[11px] text-[var(--fg-muted)] hover:border-[var(--accent)] hover:text-[var(--fg)] cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="flex gap-2 border-t border-[var(--border)] bg-[var(--bg)]/90 p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about Pranjal..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
            />
            <button
              type="submit"
              disabled={streaming}
              aria-label="Send chat message"
              className="inline-flex items-center justify-center rounded-xl bg-[var(--accent)] px-3 py-2 text-[var(--accent-fg)] cursor-pointer disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Toggle Ask Pranjal AI Chatbot"
        className="buddy-toggle group ml-auto flex items-center gap-2.5 rounded-full border border-[var(--accent)]/60 bg-[var(--bg-glass)] px-4 py-3 font-mono text-xs font-semibold text-[var(--fg)] shadow-xl backdrop-blur-xl transition-transform hover:scale-105 cursor-pointer"
      >
        <Companion open={open}/>
        <span>Ask AI</span>
      </button>
    </div>
  );
}
