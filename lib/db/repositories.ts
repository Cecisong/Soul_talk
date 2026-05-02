import { Prisma, StagePeriod, VersionMode as PrismaVersionMode, MessageRole as PrismaMessageRole } from "@prisma/client";
import { readStore, writeStore } from "@/lib/db/file-store";
import { prisma, isPrismaEnabled } from "@/lib/db/prisma";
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

const DEMO_USER_ID = process.env.DEMO_USER_ID ?? "local-user";

function toVersionMode(mode: VersionMode): PrismaVersionMode {
  return mode === "emotion" ? PrismaVersionMode.emotion : PrismaVersionMode.work;
}

function toStagePeriod(mode: VersionMode): StagePeriod {
  return mode === "emotion" ? StagePeriod.weekly : StagePeriod.project_phase;
}

function mapMessageRole(role: ChatMessage["role"]): PrismaMessageRole {
  switch (role) {
    case "assistant":
      return PrismaMessageRole.assistant;
    case "system":
      return PrismaMessageRole.system;
    case "user":
    default:
      return PrismaMessageRole.user;
  }
}

async function ensureDemoUser(userId: string) {
  await prisma.user.upsert({
    where: { id: userId },
    update: {},
    create: {
      id: userId,
      displayName: "Demo User"
    }
  });
}

export async function getConversation(conversationId: string): Promise<ConversationRecord | undefined> {
  if (isPrismaEnabled()) {
    try {
      const conversation = await prisma.conversation.findUnique({
        where: { id: conversationId }
      });

      if (conversation) {
        return {
          id: conversation.id,
          userId: conversation.userId,
          mode: conversation.mode,
          title: conversation.title,
          createdAt: conversation.createdAt.toISOString(),
          updatedAt: conversation.updatedAt.toISOString()
        };
      }
    } catch {
      // Fall through to the local JSON store when Prisma is unavailable.
    }
  }

  const store = await readStore();
  return store.conversations.find((item) => item.id === conversationId);
}

export async function getMessages(conversationId: string): Promise<ChatMessage[]> {
  if (isPrismaEnabled()) {
    try {
      const messages = await prisma.message.findMany({
        where: { conversationId },
        orderBy: { createdAt: "asc" }
      });

      return messages.map((message: { id: string; role: ChatMessage["role"]; content: string; createdAt: Date }) => ({
        id: message.id,
        role: message.role,
        content: message.content,
        createdAt: message.createdAt.toISOString()
      }));
    } catch {
      // Fall through to the local JSON store when Prisma is unavailable.
    }
  }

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
  if (isPrismaEnabled()) {
    try {
      await ensureDemoUser(input.userId || DEMO_USER_ID);

      if (input.conversationId) {
        const updated = await prisma.conversation.upsert({
          where: { id: input.conversationId },
          update: {
            mode: toVersionMode(input.mode),
            title: input.title
          },
          create: {
            id: input.conversationId,
            userId: input.userId,
            mode: toVersionMode(input.mode),
            title: input.title
          }
        });

        return {
          id: updated.id,
          userId: updated.userId,
          mode: updated.mode,
          title: updated.title,
          createdAt: updated.createdAt.toISOString(),
          updatedAt: updated.updatedAt.toISOString()
        };
      }

      const created = await prisma.conversation.create({
        data: {
          userId: input.userId,
          mode: toVersionMode(input.mode),
          title: input.title
        }
      });

      return {
        id: created.id,
        userId: created.userId,
        mode: created.mode,
        title: created.title,
        createdAt: created.createdAt.toISOString(),
        updatedAt: created.updatedAt.toISOString()
      };
    } catch {
      // Fall through to the local JSON store when Prisma is unavailable.
    }
  }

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
  if (isPrismaEnabled()) {
    try {
      const created = await prisma.message.create({
        data: {
          conversationId,
          role: mapMessageRole(message.role),
          content: message.content
        }
      });

      return {
        id: created.id,
        role: created.role,
        content: created.content,
        createdAt: created.createdAt.toISOString()
      };
    } catch {
      // Fall through to the local JSON store when Prisma is unavailable.
    }
  }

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
  if (isPrismaEnabled()) {
    try {
      const summary = await prisma.stageSummary.create({
        data: {
          conversationId: input.conversationId,
          mode: toVersionMode(input.mode),
          period: toStagePeriod(input.mode),
          title: input.title,
          payload: input.payload as unknown as Prisma.InputJsonValue
        }
      });

      return {
        id: summary.id,
        conversationId: summary.conversationId,
        mode: summary.mode,
        period: summary.period === StagePeriod.project_phase ? "project-phase" : summary.period === StagePeriod.growth_phase ? "growth-phase" : summary.period,
        title: summary.title,
        payload: input.payload,
        createdAt: summary.createdAt.toISOString()
      };
    } catch {
      // Fall through to the local JSON store when Prisma is unavailable.
    }
  }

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
  if (isPrismaEnabled()) {
    try {
      const snapshot = await prisma.emotionSnapshot.create({
        data: {
          conversationId,
          pressureSources: payload.pressureSources,
          recoverySignals: payload.recoverySignals,
          summary: payload.gentleResponse
        }
      });

      return {
        id: snapshot.id,
        conversationId: snapshot.conversationId,
        pressureSources: payload.pressureSources,
        recoverySignals: payload.recoverySignals,
        summary: snapshot.summary,
        createdAt: snapshot.createdAt.toISOString()
      };
    } catch {
      // Fall through to the local JSON store when Prisma is unavailable.
    }
  }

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
  if (isPrismaEnabled()) {
    try {
      const timeline = await prisma.workTimeline.create({
        data: {
          conversationId,
          growthFocus: payload.stageFocus,
          items: {
            create: payload.timeline.map((item) => ({
              label: item.label,
              detail: item.detail
            }))
          }
        },
        include: {
          items: true
        }
      });

      return {
        id: timeline.id,
        conversationId: timeline.conversationId,
        growthFocus: timeline.growthFocus,
        items: timeline.items.map((item: { label: string; detail: string }) => ({
          label: item.label,
          detail: item.detail
        })),
        createdAt: timeline.createdAt.toISOString()
      };
    } catch {
      // Fall through to the local JSON store when Prisma is unavailable.
    }
  }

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
