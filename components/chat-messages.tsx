"use client";

import { type ChatMessage } from "@/lib/types";

export function ChatMessages({ messages }: { messages: ChatMessage[] }) {
  return (
    <div className="flex flex-col gap-3 rounded-[28px] border border-white/60 bg-white/65 p-4 shadow-soft backdrop-blur">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-ink">Conversation</h3>
        <span className="text-xs text-ink/55">Mini keeps lightweight multi-turn context. Full can add long-term memory later.</span>
      </div>

      <div className="flex max-h-[420px] flex-col gap-3 overflow-y-auto pr-1">
        {messages.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-moss/30 bg-paper/65 p-4 text-sm leading-7 text-ink/70">
            Your notes and the AI response will appear here. This Mini version keeps the flow light while reserving space for stage memory and growth history later.
          </div>
        ) : null}

        {messages.map((message) => {
          const user = message.role === "user";

          return (
            <article
              key={message.id}
              className={[
                "max-w-[92%] rounded-[24px] px-4 py-3 text-sm leading-7",
                user
                  ? "self-end bg-ink text-white"
                  : "self-start border border-moss/20 bg-paper/85 text-ink"
              ].join(" ")}
            >
              <p className="mb-1 text-xs opacity-70">{user ? "You" : "Xin Qing Xiao Wo"}</p>
              <p className="whitespace-pre-wrap">{message.content}</p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
