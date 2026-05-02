"use client";

import { useState } from "react";
import { ChatComposer } from "@/components/chat-composer";
import { ChatMessages } from "@/components/chat-messages";
import { ModeHero } from "@/components/mode-hero";
import { ModeSwitcher } from "@/components/mode-switcher";
import { ProviderSettings } from "@/components/provider-settings";
import { SummaryCard } from "@/components/summary-card";
import { zh } from "@/lib/copy/zh";
import { createId } from "@/lib/utils/id";
import { type ChatMessage, type ModeCardData, type ProviderPreferences, type VersionMode } from "@/lib/types";

export function ChatWorkspace({ mode }: { mode: VersionMode }) {
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [summary, setSummary] = useState<ModeCardData | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [provider, setProvider] = useState<ProviderPreferences | null>(null);

  async function handleSubmit(content: string) {
    setIsPending(true);
    setError(null);

    const userMessage: ChatMessage = {
      id: createId("local"),
      role: "user",
      content,
      createdAt: new Date().toISOString()
    };

    setMessages((current) => [...current, userMessage]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "content-type": "application/json"
        },
        body: JSON.stringify({
          conversationId,
          mode,
          message: content,
          provider
        })
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({ error: "Chat API request failed." })) as { error?: string };
        throw new Error(payload.error ?? "Chat API request failed.");
      }

      const payload = await response.json() as {
        conversationId: string;
        assistantMessage: string;
        summary: ModeCardData;
      };

      setConversationId(payload.conversationId);
      setSummary(payload.summary);
      setMessages((current) => [
        ...current,
        {
          id: createId("local"),
          role: "assistant",
          content: payload.assistantMessage,
          createdAt: new Date().toISOString()
        }
      ]);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : zh.errors.requestFailed);
    } finally {
      setIsPending(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 px-4 py-8 md:px-8">
      <ModeHero mode={mode} />
      <ModeSwitcher currentMode={mode} />

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="flex flex-col gap-6">
          <ChatComposer disabled={isPending} onSubmit={handleSubmit} />
          <ProviderSettings value={provider} onChange={setProvider} />
          {error ? (
            <div className="rounded-[24px] border border-clay/30 bg-peach/35 px-4 py-3 text-sm leading-7 text-ink">
              {error}
            </div>
          ) : null}
          <ChatMessages messages={messages} />
        </div>
        <SummaryCard mode={mode} summary={summary} />
      </section>
    </main>
  );
}
