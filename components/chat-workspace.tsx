"use client";

import type { Route } from "next";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChatComposer } from "@/components/chat-composer";
import { ChatMessages } from "@/components/chat-messages";
import { ConversationList } from "@/components/conversation-list";
import { ModeHero } from "@/components/mode-hero";
import { ModeSwitcher } from "@/components/mode-switcher";
import { ProviderSettings } from "@/components/provider-settings";
import { SummaryCard } from "@/components/summary-card";
import { zh } from "@/lib/copy/zh";
import { createId } from "@/lib/utils/id";
import {
  type ChatMessage,
  type ConversationDetail,
  type ConversationListItem,
  type ModeCardData,
  type ProviderPreferences,
  type VersionMode
} from "@/lib/types";

function buildHref(mode: VersionMode, conversationId?: string): Route {
  const pathname = mode === "emotion" ? "/emotion" : "/work";
  return (conversationId ? `${pathname}?conversation=${conversationId}` : pathname) as Route;
}

export function ChatWorkspace({ mode }: { mode: VersionMode }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requestedConversationId = searchParams.get("conversation") ?? undefined;

  const [conversationId, setConversationId] = useState<string | undefined>(requestedConversationId);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [summary, setSummary] = useState<ModeCardData | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [provider, setProvider] = useState<ProviderPreferences | null>(null);
  const [conversations, setConversations] = useState<ConversationListItem[]>([]);
  const [isLoadingConversation, setIsLoadingConversation] = useState(false);

  const activeConversationId = useMemo(() => requestedConversationId ?? conversationId, [requestedConversationId, conversationId]);

  async function refreshConversations() {
    try {
      const response = await fetch("/api/conversations", { cache: "no-store" });
      const payload = await response.json() as { conversations?: ConversationListItem[]; error?: string };

      if (!response.ok || !payload.conversations) {
        throw new Error(payload.error ?? zh.workspace.loadConversationsFailed);
      }

      setConversations(payload.conversations);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : zh.workspace.loadConversationsFailed);
    }
  }

  useEffect(() => {
    void refreshConversations();
  }, []);

  useEffect(() => {
    if (!requestedConversationId) {
      setConversationId(undefined);
      setMessages([]);
      setSummary(null);
      return;
    }

    let active = true;

    async function loadConversation() {
      setIsLoadingConversation(true);
      setError(null);

      try {
        const response = await fetch(`/api/conversations/${requestedConversationId}`, { cache: "no-store" });
        const payload = await response.json() as ConversationDetail & { error?: string };

        if (!response.ok) {
          throw new Error(payload.error ?? zh.workspace.loadConversationFailed);
        }

        if (!active) {
          return;
        }

        if (payload.mode !== mode) {
          router.replace(buildHref(payload.mode, payload.id));
          return;
        }

        setConversationId(payload.id);
        setMessages(payload.messages);
        setSummary(payload.latestSummary?.payload ?? null);
      } catch (loadError) {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : zh.workspace.loadConversationFailed);
        }
      } finally {
        if (active) {
          setIsLoadingConversation(false);
        }
      }
    }

    void loadConversation();

    return () => {
      active = false;
    };
  }, [requestedConversationId, mode, router]);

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

      const nextConversationId = payload.conversationId;

      setConversationId(nextConversationId);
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

      if (!requestedConversationId || requestedConversationId !== nextConversationId) {
        router.replace(`${pathname}?conversation=${nextConversationId}` as Route);
      }

      await refreshConversations();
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

      <section className="grid gap-6 xl:grid-cols-[0.86fr_1.14fr_0.92fr]">
        <ConversationList
          conversations={conversations}
          currentMode={mode}
          activeConversationId={activeConversationId}
        />

        <div className="flex flex-col gap-6">
          <ChatComposer disabled={isPending || isLoadingConversation} onSubmit={handleSubmit} />
          <ProviderSettings value={provider} onChange={setProvider} />
          {error ? (
            <div className="rounded-[24px] border border-clay/30 bg-peach/35 px-4 py-3 text-sm leading-7 text-ink">
              {error}
            </div>
          ) : null}
          {isLoadingConversation ? (
            <div className="rounded-[24px] border border-white/60 bg-white/72 px-4 py-3 text-sm leading-7 text-ink">
              {zh.workspace.loadingConversation}
            </div>
          ) : null}
          <ChatMessages messages={messages} />
        </div>

        <SummaryCard mode={mode} summary={summary} />
      </section>
    </main>
  );
}
