import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  type ChatMessage,
  type ConversationRecord,
  type EmotionSnapshotRecord,
  type StageSummaryRecord,
  type WorkTimelineRecord
} from "@/lib/types";

const storePath = path.join(process.cwd(), "data", "store.json");

interface StoreShape {
  conversations: ConversationRecord[];
  messages: Array<ChatMessage & { conversationId: string }>;
  stageSummaries: StageSummaryRecord[];
  emotionSnapshots: EmotionSnapshotRecord[];
  workTimelines: WorkTimelineRecord[];
}

const emptyStore: StoreShape = {
  conversations: [],
  messages: [],
  stageSummaries: [],
  emotionSnapshots: [],
  workTimelines: []
};

export async function readStore(): Promise<StoreShape> {
  try {
    const raw = await readFile(storePath, "utf8");
    return JSON.parse(raw) as StoreShape;
  } catch {
    return {
      conversations: [],
      messages: [],
      stageSummaries: [],
      emotionSnapshots: [],
      workTimelines: []
    };
  }
}

export async function writeStore(store: StoreShape): Promise<void> {
  await mkdir(path.dirname(storePath), { recursive: true });
  await writeFile(storePath, JSON.stringify(store, null, 2), "utf8");
}

export type { StoreShape };
