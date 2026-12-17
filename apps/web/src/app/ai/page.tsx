"use client";

import React, { useState } from "react";
import { Send, Sparkles, ThumbsDown, ThumbsUp } from "lucide-react";
import { FormattedMessage } from "@/components/ui/FormattedMessage";
import { API_BASE } from "@/lib/api";

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
  sources?: { title: string; source_type: string; score: number }[];
}

const SUGGESTED = [
  "What Frappe and ERPNext systems has Pranjal built?",
  "Tell me about the municipal revenue and trade license work.",
  "Is Pranjal available for remote backend or ERPNext roles?",
  "How does Pranjal design REST integrations and workflows?",
];

export default function AskAiPage() {
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      content:
        "Hello! I am Ask Pranjal. Ask me anything about Pranjal Shrivastava's verified Frappe/ERPNext systems, Python/FastAPI backend work, experience, or availability.",
    },
  ]);
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [streaming, setStreaming] = useState(false);
  const [feedbackSent, setFeedbackSent] = useState(false);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || streaming) return;
    setInput("");
    setFeedbackSent(false);
    setMessages((prev) => [...prev, { role: "user", content: trimmed }, { role: "assistant", content: "" }]);
    setStreaming(true);

    try {
      const res = await fetch(`${API_BASE}/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, conversation_id: conversationId }),
      });
      if (!res.ok || !res.body) throw new Error("Stream unavailable");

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
          content:
            "Unable to reach the FastAPI SSE stream right now. Ensure the backend API is running on port 8000.",
        };
        return copy;
      });
    } finally {
      setStreaming(false);
    }
  };

  const sendFeedback = async (rating: 1 | -1) => {
    if (!conversationId) return;
    await fetch(`${API_BASE}/ai/feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversation_id: conversationId, rating }),
    }).catch(() => null);
    setFeedbackSent(true);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
        <Sparkles className="h-4 w-4" /> Grounded RAG Assistant
      </div>
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">Ask Pranjal</h1>
      <p className="mt-2 text-xs text-[var(--fg-muted)]">
        Streams verified answers via FastAPI SSE with source citations and deterministic search fallback.
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        {SUGGESTED.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => void sendMessage(q)}
            className="rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs text-[var(--fg-muted)] hover:border-[var(--accent)] hover:text-[var(--fg)] cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>

      <div
        data-lenis-prevent
        onWheel={(e) => e.stopPropagation()}
        onTouchMove={(e) => e.stopPropagation()}
        className="surface-card mt-6 flex h-[440px] flex-col justify-between rounded-2xl p-5"
      >
        <div
          tabIndex={0}
          className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain pr-1 outline-none"
        >
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`rounded-xl p-4 text-sm ${
                m.role === "user"
                  ? "ml-auto max-w-[85%] bg-[var(--accent)]/15 border border-[var(--accent)]/40"
                  : "mr-auto max-w-[92%] bg-[var(--bg)] border border-[var(--border)]"
              }`}
            >
              <div className="mb-1 font-mono text-[10px] uppercase text-[var(--fg-muted)]">
                {m.role === "user" ? "You" : "Ask Pranjal"}
              </div>
              <FormattedMessage content={m.content || "..."} />
              {m.sources && m.sources.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[var(--border)] pt-2">
                  {m.sources.map((s, sIdx) => (
                    <span
                      key={sIdx}
                      className="rounded-md border border-[var(--border)] px-2 py-0.5 font-mono text-[10px] text-[var(--fg-muted)]"
                    >
                      {s.title}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-4 border-t border-[var(--border)] pt-3">
          {conversationId && !streaming && (
            <div className="mb-2 flex items-center gap-2 font-mono text-[11px] text-[var(--fg-muted)]">
              <span>Was this helpful?</span>
              <button
                type="button"
                onClick={() => void sendFeedback(1)}
                aria-label="Thumbs up"
                className="rounded p-1 hover:text-[var(--accent)] cursor-pointer"
              >
                <ThumbsUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => void sendFeedback(-1)}
                aria-label="Thumbs down"
                className="rounded p-1 hover:text-rose-400 cursor-pointer"
              >
                <ThumbsDown className="h-3.5 w-3.5" />
              </button>
              {feedbackSent && <span className="text-emerald-400">Thanks for the feedback!</span>}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="flex gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about Frappe, ERPNext, Python, projects, or availability..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
            <button
              type="submit"
              disabled={streaming}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2.5 font-mono text-xs font-medium text-[var(--accent-fg)] cursor-pointer disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" /> Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
