import React, { useState, useRef, useEffect } from "react";
import { Bot, Send, Sparkles } from "lucide-react";
import { PassengerLayout } from "./PassengerLayout";
import { Chip, Header, PageTransition } from "../../shared/ui";
import { api } from "../../shared/api/client";
import { ChatMessage } from "../../shared/types";
import { useTranslation } from "../../i18n";
import clsx from "clsx";

export function AssistantPage() {
  const { t } = useTranslation();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-welcome",
      sender: "assistant",
      text: "Hello! I'm the Smart APSRTC AI Assistant. Ask me about live bus locations, best route options, or delay predictions.",
      timestamp: "9:41 AM",
    },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || typing) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setTyping(true);

    try {
      const res = await api.askAssistant(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: "assistant",
          text: res.reply,
          timestamp: res.timestamp,
        },
      ]);
    } finally {
      setTyping(false);
    }
  };

  const chips = [
    t("assistant.chips.where"),
    t("assistant.chips.best"),
    t("assistant.chips.delayed"),
  ];

  return (
    <PassengerLayout>
      <PageTransition className="flex flex-1 flex-col bg-app">
        <Header
          title={t("assistant.title")}
          subtitle={t("assistant.subtitle")}
          rightAction={
            <span className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-white/15">
              <Sparkles className="h-5 w-5 text-accent-yellow" />
            </span>
          }
        />

        {/* Suggestion Chips */}
        <div className="border-b border-line bg-surface px-4 py-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {chips.map((chip) => (
              <Chip
                key={chip}
                variant="soft"
                className="shrink-0"
                onClick={() => void sendQuestion(chip)}
              >
                {chip}
              </Chip>
            ))}
          </div>
        </div>

        {/* Chat History */}
        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={clsx(
                "flex gap-2.5",
                msg.sender === "user" ? "justify-end" : "justify-start"
              )}
            >
              {msg.sender === "assistant" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-white shadow-sm">
                  <Bot className="h-4 w-4" />
                </div>
              )}

              <div
                className={clsx(
                  "max-w-[78%] rounded-[18px] px-3.5 py-2.5 text-xs leading-relaxed shadow-sm",
                  msg.sender === "user"
                    ? "bg-primary text-white rounded-br-sm"
                    : "border border-line bg-surface text-ink rounded-bl-sm"
                )}
              >
                <p>{msg.text}</p>
                <span
                  className={clsx(
                    "mt-1 block text-[10px]",
                    msg.sender === "user" ? "text-white/75" : "text-muted"
                  )}
                >
                  {msg.timestamp}
                </span>
              </div>
            </div>
          ))}

          {typing && (
            <div className="flex items-center gap-2.5" aria-label="Assistant is typing">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white">
                <Bot className="h-4 w-4" />
              </div>
              <div className="flex items-center gap-1 rounded-[18px] border border-line bg-surface px-4 py-3 shadow-sm">
                <span className="h-2 w-2 animate-bounce rounded-full bg-primary" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:150ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:300ms]" />
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendQuestion(input);
          }}
          className="border-t border-line bg-surface p-3"
        >
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t("assistant.placeholder")}
              aria-label={t("assistant.placeholder")}
              className="min-h-[44px] flex-1 rounded-pill border border-line bg-surface-subtle px-4 text-xs font-medium text-ink placeholder:text-muted focus:border-primary focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || typing}
              aria-label="Send message"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-white shadow-seat transition hover:bg-primary-dark disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      </PageTransition>
    </PassengerLayout>
  );
}
