import { Prisma, StagePeriod, VersionMode as PrismaVersionMode, MessageRole as PrismaMessageRole } from "@prisma/client";
import { readStore, writeStore } from "@/lib/db/file-store";
import { prisma, isPrismaEnabled } from "@/lib/db/prisma";
import { nowIso } from "@/lib/utils/date";
import { createId } from "@/lib/utils/id";
import {
  type ChatMessage,
  type ConversationDetail,
  type ConversationListItem,
  type ConversationRecord,
  type EmotionCardData,
  type EmotionSnapshotRecord,
  type LatestSummaryPreview,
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

function fromPrismaStagePeriod(period: StagePeriod): StageSummaryRecord["period"] {
  if (period === StagePeriod.project_phase) {
    return "project-phase";
  }

  if (period === StagePeriod.growth_phase) {
    return "growth-phase";
  }

  return period;
}

function buildLatestSummary(summary: {
  id: string;
  mode: VersionMode;
  title: string;
  createdAt: string;
  payload: LatestSummaryPreview["payload"];
} | undefined): LatestSummaryPreview | null {
  if (!summary) {
    return null;
  }

  return {
    id: summary.id,
    mode: summary.mode,
    title: summary.title,
    createdAt: summary.createdAt,
    payload: summary.payload
  };
}

export async function listConversations(): Promise<ConversationListItem[]> {
  if (isPrismaEnabled()) {
    try {
      await ensureDemoUser(DEMO_USER_ID);

      const conversations = await prisma.conversation.findMany({
        where: { userId: DEMO_USER_ID },
        orderBy: { updatedAt: "desc" },
        include: {
          stageSummaries: {
            orderBy: { createdAt: "desc" },
            take: 1
          }
        }
      });

      return conversations.map((conversation) => {
        const latest = conversation.stageSummaries[0];

        return {
          id: conversation.id,
          title: conversation.title,
          mode: conversation.mode,
          createdAt: conversation.createdAt.toISOString(),
          updatedAt: conversation.updatedAt.toISOString(),
          latestSummary: latest
            ? {
                id: latest.id,
                mode: latest.mode,
                title: latest.title,
                createdAt: latest.createdAt.toISOString(),
                payload: latest.payload as unknown as LatestSummaryPreview["payload"]
              }
            : null
        };
      });
    } catch {
      // Fall through to the local JSON store when Prisma is unavailable.
    }
  }

  const store = await readStore();
  const summariesByConversation = new Map<string, StageSummaryRecord[]>();

  for (const summary of store.stageSummaries) {
    const current = summariesByConversation.get(summary.conversationId) ?? [];
    current.push(summary);
    summariesByConversation.set(summary.conversationId, current);
  }

  return [...store.conversations]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .map((conversation) => {
      const latest = (summariesByConversation.get(conversation.id) ?? [])
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];

      return {
        id: conversation.id,
        title: conversation.title,
        mode: conversation.mode,
        createdAt: conversation.createdAt,
        updatedAt: conversation.updatedAt,
        latestSummary: latest
          ? {
              id: latest.id,
              mode: latest.mode,
              title: latest.title,
              createdAt: latest.createdAt,
              payload: latest.payload
            }
          : null
      };
    });
}

export async function getLatestSummary(conversationId: string): Promise<LatestSummaryPreview | null> {
  if (isPrismaEnabled()) {
    try {
      const latest = await prisma.stageSummary.findFirst({
        where: { conversationId },
        orderBy: { createdAt: "desc" }
      });

      if (latest) {
        return {
          id: latest.id,
          mode: latest.mode,
          title: latest.title,
          createdAt: latest.createdAt.toISOString(),
          payload: latest.payload as unknown as LatestSummaryPreview["payload"]
        };
      }
    } catch {
      // Fall through to the local JSON store when Prisma is unavailable.
    }
  }

  const store = await readStore();
  const latest = store.stageSummaries
    .filter((item) => item.conversationId === conversationId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];

  return buildLatestSummary(latest);
}

export async function getConversationDetail(conversationId: string): Promise<ConversationDetail | undefined> {
  const conversation = await getConversation(conversationId);

  if (!conversation) {
    return undefined;
  }

  const messages = await getMessages(conversationId);
  const latestSummary = await getLatestSummary(conversationId);

  return {
    id: conversation.id,
    title: conversation.title,
    mode: conversation.mode,
    createdAt: conversation.createdAt,
    updatedAt: conversation.updatedAt,
    messages,
    latestSummary
  };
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
        period: fromPrismaStagePeriod(summary.period),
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
