export const versionModes = ["emotion", "work"] as const;

export type VersionMode = (typeof versionModes)[number];

export const stagePeriods = ["weekly", "monthly", "project-phase", "growth-phase"] as const;

export type StagePeriod = (typeof stagePeriods)[number];

export type MessageRole = "user" | "assistant" | "system";

export type InputIntent =
  | "emotion_expression"
  | "work_organize"
  | "reflection_request"
  | "planning_request"
  | "mixed";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: string;
}

export interface SummaryCardData {
  title: string;
  keyPoints: string[];
  gentleResponse: string;
  nextStep: string;
  stageFocus: string;
  highlightLabel: string;
  highlightContent: string;
}

export interface TimelineItem {
  label: string;
  detail: string;
}

export interface WorkCardData extends SummaryCardData {
  timeline: TimelineItem[];
}

export interface EmotionCardData extends SummaryCardData {
  pressureSources: string[];
  recoverySignals: string[];
}

export type ModeCardData = WorkCardData | EmotionCardData;

export interface ConversationRecord {
  id: string;
  userId: string;
  mode: VersionMode;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface StageSummaryRecord {
  id: string;
  conversationId: string;
  mode: VersionMode;
  period: StagePeriod;
  title: string;
  payload: ModeCardData;
  createdAt: string;
}

export interface EmotionSnapshotRecord {
  id: string;
  conversationId: string;
  pressureSources: string[];
  recoverySignals: string[];
  summary: string;
  createdAt: string;
}

export interface WorkTimelineRecord {
  id: string;
  conversationId: string;
  items: TimelineItem[];
  growthFocus: string;
  createdAt: string;
}

export interface ProviderPreferences {
  kind: "mock" | "anthropic-compatible";
  source: "environment" | "user" | "internal-proxy" | "local-model";
  model: string;
  baseUrl: string;
  apiKey: string;
  embeddingsPath: string;
}

export interface LatestSummaryPreview {
  id: string;
  mode: VersionMode;
  title: string;
  createdAt: string;
  payload: ModeCardData;
}

export interface ConversationListItem {
  id: string;
  title: string;
  mode: VersionMode;
  createdAt: string;
  updatedAt: string;
  latestSummary: LatestSummaryPreview | null;
}

export interface ConversationDetail extends ConversationListItem {
  messages: ChatMessage[];
}
