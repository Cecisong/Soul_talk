"use client";

import type { Route } from "next";
import Link from "next/link";
import { zh } from "@/lib/copy/zh";
import { type ConversationListItem, type VersionMode } from "@/lib/types";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

function buildHref(mode: VersionMode, conversationId?: string): Route {
  const pathname = mode === "emotion" ? "/emotion" : "/work";
  return (conversationId ? `${pathname}?conversation=${conversationId}` : pathname) as Route;
}

export function ConversationList({
  conversations,
  currentMode,
  activeConversationId
}: {
  conversations: ConversationListItem[];
  currentMode: VersionMode;
  activeConversationId?: string;
}) {
  return (
    <section className="rounded-[28px] border border-white/60 bg-white/70 p-5 shadow-soft backdrop-blur">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-ink">{zh.conversations.title}</h3>
          <p className="mt-1 text-sm leading-6 text-ink/68">{zh.conversations.description}</p>
        </div>
        <Link
          href={buildHref(currentMode)}
          className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-white transition hover:bg-ink/92"
        >
          {zh.conversations.newConversation}
        </Link>
      </div>

      <div className="mt-4 flex flex-col gap-3">
        {conversations.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-moss/30 bg-paper/65 p-4 text-sm leading-7 text-ink/70">
            {zh.conversations.empty}
          </div>
        ) : null}

        {conversations.map((conversation) => {
          const active = activeConversationId === conversation.id;
          const href = buildHref(conversation.mode, conversation.id);

          return (
            <Link
              key={conversation.id}
              href={href}
              className={[
                "rounded-[24px] border px-4 py-4 transition",
                active
                  ? "border-transparent bg-ink text-white"
                  : "border-moss/20 bg-paper/70 text-ink hover:border-moss/45 hover:bg-white"
              ].join(" ")}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-white/20 px-3 py-1 text-xs">
                      {conversation.mode === "emotion" ? zh.modes.emotionLabel : zh.modes.workLabel}
                    </span>
                    <span className={["text-xs", active ? "text-white/75" : "text-ink/55"].join(" ")}>
                      {formatDate(conversation.updatedAt)}
                    </span>
                  </div>
                  <p className="mt-3 truncate text-sm font-semibold">{conversation.title}</p>
                  <p className={["mt-2 text-sm leading-6", active ? "text-white/78" : "text-ink/70"].join(" ")}>
                    {conversation.latestSummary?.title ?? zh.conversations.noSummary}
                  </p>
                </div>
                <span className={["text-xs", active ? "text-white/75" : "text-ink/55"].join(" ")}>
                  {active ? zh.conversations.current : zh.conversations.open}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
