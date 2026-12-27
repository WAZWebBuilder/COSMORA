"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertTriangle, ArrowUpRight, Send, Sparkles, X } from "lucide-react";
import { ChatMessage } from "@/types/astronomy";

const CURATED_FAQ = [
  {
    q: "Where should I start in COSMORA?",
    a: "Begin in the Solar System Explorer (/explorer) to inspect the Sun and all eight planets, or open Planet Profiles (/planets) for NASA-sourced facts and atmospheric breakdowns.",
  },
  {
    q: "Are the 3D planet sizes and orbits to scale?",
    a: "No. Distances, planetary radii, and orbital speeds are scale-inspired educational representations so all inner and outer worlds remain visible and selectable together.",
  },
  {
    q: "Which missions are featured?",
    a: "Missions & Discoveries (/missions) covers Voyager 1 & 2, Hubble, Cassini–Huygens, Curiosity, Perseverance, BepiColombo, James Webb, JUICE, Europa Clipper, and Artemis.",
  },
];

export function CosmoAssistant({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (next: boolean) => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const [configChecked, setConfigChecked] = useState(false);
  const [configured, setConfigured] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Greetings, observer. I am COSMO AI—your guide to planetary science, space missions, and the COSMORA observatory. What would you like to explore?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [faqAnswer, setFaqAnswer] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/chat")
      .then((res) => res.json())
      .then((data: { configured?: boolean }) => {
        if (!active) return;
        setConfigured(Boolean(data.configured));
        setConfigChecked(true);
      })
      .catch(() => {
        if (!active) return;
        setConfigured(false);
        setConfigChecked(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onOpenChange(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 80);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      clearTimeout(timer);
    };
  }, [open, onOpenChange]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, faqAnswer]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading || !configured) return;

    const nextMessages: ChatMessage[] = [...messages, { role: "user", content: trimmed }];
    setMessages(nextMessages);
    setInput("");
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.slice(-10),
        }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };

      if (!res.ok || !data.reply) {
        setError(data.error || "COSMO AI could not complete that request.");
        return;
      }

      setMessages((prev) => [...prev, { role: "assistant", content: data.reply! }]);
    } catch {
      setError("Network error while contacting COSMO AI. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Persistent Unobtrusive Launcher */}
      {!open && (
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          aria-label="Open COSMO AI astronomy assistant"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full observatory-glass px-4 py-3 text-xs font-mono-hud uppercase tracking-[0.16em] text-[#DCE7F5] shadow-[0_14px_40px_rgba(3,7,18,0.65)] hover:border-[#70C8FF]/60 hover:bg-[#10182A]/95 transition-colors cursor-pointer"
        >
          <Sparkles className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
          <span>COSMO AI</span>
        </button>
      )}

      {/* Floating Dialog */}
      <AnimatePresence>
        {open && (
          <motion.aside
            role="dialog"
            aria-modal="false"
            aria-label="COSMO AI Astronomy Assistant"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[410px] z-50 flex max-h-[80vh] flex-col rounded-2xl observatory-glass shadow-[0_24px_70px_rgba(2,6,18,0.85)] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#DCE7F5]/10 px-4 py-3 bg-[#070B16]/70">
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
                <div>
                  <h2 className="text-xs font-mono-hud uppercase tracking-[0.18em] text-[#DCE7F5]">
                    COSMO AI
                  </h2>
                  <p className="text-[11px] text-[#91A1B8]">
                    {configChecked
                      ? configured
                        ? "OpenRouter Connected"
                        : "Setup Required (Offline FAQ Active)"
                      : "Checking server configuration..."}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Close COSMO AI"
                className="rounded-full p-1.5 text-[#91A1B8] hover:text-[#DCE7F5] hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 text-sm">
              {configChecked && !configured ? (
                <div className="space-y-4">
                  <div className="rounded-xl border border-[#F5C978]/35 bg-[#F5C978]/10 p-3.5 text-xs text-[#DCE7F5] space-y-2">
                    <div className="flex items-center gap-2 font-mono-hud uppercase tracking-[0.14em] text-[#F5C978]">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>OpenRouter Not Configured</span>
                    </div>
                    <p className="text-[#91A1B8] leading-relaxed">
                      Live AI answers require server-side{" "}
                      <code className="text-[#DCE7F5]">OPENROUTER_API_KEY</code> and{" "}
                      <code className="text-[#DCE7F5]">OPENROUTER_MODEL</code> in{" "}
                      <code className="text-[#DCE7F5]">.env.local</code>. Never place API
                      keys in browser code.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[11px] font-mono-hud uppercase tracking-[0.16em] text-[#70C8FF]">
                      Curated Observatory FAQ (Offline Fallback)
                    </p>
                    <div className="space-y-1.5">
                      {CURATED_FAQ.map((item) => (
                        <button
                          key={item.q}
                          type="button"
                          onClick={() => setFaqAnswer(item.a)}
                          className="w-full text-left rounded-xl border border-[#DCE7F5]/12 bg-[#070B16]/55 px-3 py-2 text-xs text-[#DCE7F5] hover:border-[#70C8FF]/45 transition-colors cursor-pointer"
                        >
                          {item.q}
                        </button>
                      ))}
                    </div>
                    {faqAnswer && (
                      <div className="rounded-xl border border-[#70C8FF]/25 bg-[#70C8FF]/10 p-3 text-xs text-[#DCE7F5] leading-relaxed">
                        {faqAnswer}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <Link
                      href="/explorer"
                      onClick={() => onOpenChange(false)}
                      className="inline-flex items-center gap-1 text-xs font-mono-hud text-[#70C8FF] hover:underline"
                    >
                      Open Solar System <ArrowUpRight className="h-3 w-3" />
                    </Link>
                    <Link
                      href="/planets"
                      onClick={() => onOpenChange(false)}
                      className="inline-flex items-center gap-1 text-xs font-mono-hud text-[#A78BFA] hover:underline"
                    >
                      Browse Planets <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  {messages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`rounded-xl px-3.5 py-2.5 leading-relaxed ${
                        msg.role === "user"
                          ? "ml-6 bg-[#70C8FF]/15 border border-[#70C8FF]/30 text-[#DCE7F5]"
                          : "mr-4 bg-[#070B16]/65 border border-[#DCE7F5]/10 text-[#DCE7F5]"
                      }`}
                    >
                      <p className="mb-1 text-[10px] font-mono-hud uppercase tracking-[0.16em] text-[#91A1B8]">
                        {msg.role === "user" ? "Observer" : "COSMO AI"}
                      </p>
                      <p className="whitespace-pre-wrap text-[13px]">{msg.content}</p>
                    </div>
                  ))}

                  {loading && (
                    <div className="mr-4 rounded-xl border border-[#A78BFA]/25 bg-[#070B16]/65 px-3.5 py-2.5 text-xs font-mono-hud text-[#A78BFA]">
                      Querying observatory telemetry...
                    </div>
                  )}

                  {error && (
                    <div
                      role="alert"
                      className="rounded-xl border border-[#F5C978]/40 bg-[#F5C978]/10 px-3.5 py-2.5 text-xs text-[#F5C978]"
                    >
                      {error}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={sendMessage}
              className="border-t border-[#DCE7F5]/10 p-3 bg-[#070B16]/80 flex items-center gap-2"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={!configured || loading}
                placeholder={
                  configured
                    ? "Ask about planets, missions, or astronomy..."
                    : "Configure OpenRouter in .env.local to chat"
                }
                aria-label="Ask COSMO AI a question"
                maxLength={1500}
                className="flex-1 rounded-full bg-[#10182A] border border-[#DCE7F5]/15 px-4 py-2 text-xs text-[#DCE7F5] placeholder:text-[#91A1B8]/70 disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!configured || loading || !input.trim()}
                aria-label="Send message to COSMO AI"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#70C8FF]/20 border border-[#70C8FF]/50 text-[#DCE7F5] hover:bg-[#70C8FF]/30 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
