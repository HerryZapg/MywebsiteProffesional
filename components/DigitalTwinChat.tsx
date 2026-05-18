"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/lib/content";
import { suggestedQuestions } from "@/lib/digital-twin";

type Message = {
  role: "user" | "assistant";
  content: string;
};

const WELCOME_TEXT = `Hi — I'm ${site.shortName}'s Digital Twin. Ask me about my career at BCP, analytics skills, education, or where I'm headed next.`;

const WELCOME: Message = {
  role: "assistant",
  content: WELCOME_TEXT,
};

function parseSseChunk(
  buffer: string,
  onDelta: (text: string) => void,
): string {
  const lines = buffer.split("\n");
  const remainder = lines.pop() ?? "";

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("data:")) continue;
    const data = trimmed.slice(5).trim();
    if (data === "[DONE]") continue;
    try {
      const json = JSON.parse(data) as {
        choices?: { delta?: { content?: string } }[];
      };
      const delta = json.choices?.[0]?.delta;
      const text =
        delta?.content ??
        (typeof (delta as { text?: string })?.text === "string"
          ? (delta as { text: string }).text
          : undefined);
      if (text) onDelta(text);
    } catch {
      /* ignore partial JSON */
    }
  }

  return remainder;
}

function ChatBubble({ role, content }: Message) {
  const isUser = role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <MessageBubble isUser={isUser} content={content} />
    </div>
  );
}

function MessageBubble({
  isUser,
  content,
}: {
  isUser: boolean;
  content: string;
}) {
  return (
    <div
      className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
        isUser ? "bg-accent/20 text-white" : "glass text-slate-300"
      }`}
    >
      {content || "…"}
    </div>
  );
}

export function DigitalTwinChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingPhase, setLoadingPhase] = useState<"connecting" | "streaming" | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open, loading]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || loading) return;

      setError(null);
      const userMessage: Message = { role: "user", content: trimmed };
      const historyForApi = messages
        .filter(
          (m) =>
            !(m.role === "assistant" && m.content === WELCOME_TEXT) &&
            m.content.length > 0,
        )
        .concat(userMessage);

      setMessages((prev) => [...prev, userMessage]);
      setInput("");
      setLoading(true);
      setLoadingPhase("connecting");
      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: historyForApi }),
        });

        if (!res.ok) {
          const err = (await res.json().catch(() => ({}))) as {
            error?: string;
          };
          throw new Error(err.error ?? `Request failed (${res.status})`);
        }

        const reader = res.body?.getReader();
        if (!reader) throw new Error("No response stream");

        const decoder = new TextDecoder();
        let buffer = "";
        let gotFirstToken = false;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          buffer = parseSseChunk(buffer, (delta) => {
            if (!gotFirstToken) {
              gotFirstToken = true;
              setLoadingPhase("streaming");
            }
            setMessages((prev) => {
              const next = [...prev];
              const last = next[next.length - 1];
              if (last?.role === "assistant") {
                next[next.length - 1] = {
                  ...last,
                  content: last.content + delta,
                };
              }
              return next;
            });
          });
        }
      } catch (e) {
        const msg =
          e instanceof Error ? e.message : "Something went wrong. Try again.";
        setError(msg);
        setMessages((prev) => {
          const last = prev[prev.length - 1];
          if (last?.role === "assistant" && last.content === "") {
            return prev.slice(0, -1);
          }
          return prev;
        });
      } finally {
        setLoading(false);
        setLoadingPhase(null);
        inputRef.current?.focus();
      }
    },
    [loading, messages],
  );

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const showSuggestions = messages.length === 1 && !loading;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-6 right-6 z-[60] flex items-center gap-2 rounded-full border border-accent/40 bg-ink-900 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-accent/10 transition hover:border-accent hover:bg-accent/10 hover:shadow-accent/25"
        aria-expanded={open}
        aria-controls="digital-twin-panel"
      >
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
        </span>
        Digital Twin
      </button>

      {open && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-[55] bg-ink-950/60 backdrop-blur-sm sm:hidden"
            aria-label="Close overlay"
            onClick={() => setOpen(false)}
          />
          <ChatPanel
            listRef={listRef}
            inputRef={inputRef}
            messages={messages}
            input={input}
            setInput={setInput}
            loading={loading}
            loadingPhase={loadingPhase}
            error={error}
            showSuggestions={showSuggestions}
            onClose={() => setOpen(false)}
            onSubmit={onSubmit}
            onSuggestion={sendMessage}
          />
        </>
      )}
    </>
  );
}

function LoadingIndicator({
  phase,
}: {
  phase: "connecting" | "streaming" | null;
}) {
  const label =
    phase === "streaming"
      ? "Escribiendo respuesta…"
      : "Conectando con el modelo (puede tardar unos segundos)…";

  return (
    <motionPanelLoadingIndicator label={label} />
  );
}

function motionPanelLoadingIndicator({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
      <span className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent"
            style={{ animationDelay: `${i * 150}ms` }}
          />
        ))}
      </span>
      <p className="font-mono text-xs text-slate-400">{label}</p>
    </div>
  );
}

function ChatPanel({
  listRef,
  inputRef,
  messages,
  input,
  setInput,
  loading,
  loadingPhase,
  error,
  showSuggestions,
  onClose,
  onSubmit,
  onSuggestion,
}: {
  listRef: React.RefObject<HTMLDivElement>;
  inputRef: React.RefObject<HTMLTextAreaElement>;
  messages: Message[];
  input: string;
  setInput: (v: string) => void;
  loading: boolean;
  loadingPhase: "connecting" | "streaming" | null;
  error: string | null;
  showSuggestions: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  onSuggestion: (q: string) => void;
}) {
  return (
    <div
      id="digital-twin-panel"
      className="fixed bottom-0 right-0 z-[60] flex h-[min(85vh,640px)] w-full flex-col border border-white/10 bg-ink-900 shadow-2xl shadow-black/50 sm:bottom-24 sm:right-6 sm:h-[min(70vh,560px)] sm:w-[400px] sm:rounded-2xl"
    >
      <header className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-accent">
            AI · OpenRouter
          </p>
          <h2 className="font-display text-lg font-bold text-white">
            Digital Twin
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Career Q&amp;A · {site.shortName}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
          aria-label="Close chat"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </header>

      <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
        {messages.map((m, i) => (
          <ChatBubble key={`${m.role}-${i}`} role={m.role} content={m.content} />
        ))}
        {loading && messages[messages.length - 1]?.content === "" && (
          <LoadingIndicator phase={loadingPhase} />
        )}
        {error && (
          <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </p>
        )}
        {showSuggestions && (
          <div className="flex flex-wrap gap-2 pt-2">
            {suggestedQuestions.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => onSuggestion(q)}
                className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-left text-xs text-slate-400 transition hover:border-accent/40 hover:text-accent-glow"
              >
                {q}
              </button>
            ))}
          </div>
        )}
      </div>

      <form onSubmit={onSubmit} className="border-t border-white/10 p-4">
        <div className="flex gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }
            }}
            rows={2}
            placeholder="Ask about my career…"
            disabled={loading}
            className="flex-1 resize-none rounded-xl border border-white/10 bg-ink-950 px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/30 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="self-end rounded-xl bg-gradient-to-r from-accent to-accent-dim px-4 py-2 text-sm font-semibold text-ink-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Send
          </button>
        </div>
      </form>
    </div>
  );
}
