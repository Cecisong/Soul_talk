import { readStore, writeStore } from "@/lib/db/file-store";
import { nowIso } from "@/lib/utils/date";
import { createId } from "@/lib/utils/id";
import {
  type ChatMessage,
  type ConversationRecord,
  type EmotionCardData,
  type EmotionSnapshotRecord,
  type StageSummaryRecord,
  type VersionMode,
  type WorkCardData,
  type WorkTimelineRecord
} from "@/lib/types";

export async function getConversation(conversationId: string): Promise<ConversationRecord | undefined> {
  const store = await readStore();
  return store.conversations.find((item) => item.id === conversationId);
}

export async function getMessages(conversationId: string): Promise<ChatMessage[]> {
  const store = await readStore();

  return store.messages
    .filter((item) => item.conversationId === conversationId)
    .map(({ conversationId: _conversationId, ...message }) => message);
}

export async function upsertConversation(input: {
  conversationId?: string;
  userId: string;
  mode: VersionMode;
  title: string;
}): Promise<ConversationRecord> {
  const store = await readStore();
  const now = nowIso();
  const existing = input.conversationId
    ? store.conversations.find((item) => item.id === input.conversationId)
    : undefined;

  if (existing) {
    existing.mode = input.mode;
    existing.title = input.title;
    existing.updatedAt = now;
    await writeStore(store);
    return existing;
  }

  const conversation: ConversationRecord = {
    id: input.conversationId ?? createId("conv"),
    userId: input.userId,
    mode: input.mode,
    title: input.title,
    createdAt: now,
    updatedAt: now
  };

  store.conversations.push(conversation);
  await writeStore(store);
  return conversation;
}

export async function appendMessage(conversationId: string, message: Omit<ChatMessage, "id" | "createdAt">): Promise<ChatMessage> {
  const store = await readStore();
  const record: ChatMessage & { conversationId: string } = {
    id: createId("msg"),
    role: message.role,
    content: message.content,
    createdAt: nowIso(),
    conversationId
  };

  store.messages.push(record);
  await writeStore(store);

  const { conversationId: _conversationId, ...chatMessage } = record;
  return chatMessage;
}

export async function saveStageSummary(input: {
  conversationId: string;
  mode: VersionMode;
  title: string;
  payload: EmotionCardData | WorkCardData;
}): Promise<StageSummaryRecord> {
  const store = await readStore();
  const summary: StageSummaryRecord = {
    id: createId("summary"),
    conversationId: input.conversationId,
    mode: input.mode,
    period: input.mode === "emotion" ? "weekly" : "project-phase",
    title: input.title,
    payload: input.payload,
    createdAt: nowIso()
  };

  store.stageSummaries.push(summary);
  await writeStore(store);
  return summary;
}

export async function saveEmotionSnapshot(conversationId: string, payload: EmotionCardData): Promise<EmotionSnapshotRecord> {
  const store = await readStore();
  const snapshot: EmotionSnapshotRecord = {
    id: createId("emotion"),
    conversationId,
    pressureSources: payload.pressureSources,
    recoverySignals: payload.recoverySignals,
    summary: payload.gentleResponse,
    createdAt: nowIso()
  };

  store.emotionSnapshots.push(snapshot);
  await writeStore(store);
  return snapshot;
}

export async function saveWorkTimeline(conversationId: string, payload: WorkCardData): Promise<WorkTimelineRecord> {
  const store = await readStore();
  const timeline: WorkTimelineRecord = {
    id: createId("timeline"),
    conversationId,
    items: payload.timeline,
    growthFocus: payload.stageFocus,
    createdAt: nowIso()
  };

  store.workTimelines.push(timeline);
  await writeStore(store);
  return timeline;
}
