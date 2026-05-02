import { getDefaultProviderConfig } from "@/lib/ai/config";
import { detectIntent } from "@/lib/ai/intent";
import { parseStructuredCard } from "@/lib/ai/parse";
import { buildPrompt } from "@/lib/ai/prompt-builder";
import { resolveProvider } from "@/lib/ai/providers";
import { type ProviderConfig } from "@/lib/ai/providers/types";
import { type ChatRequest, chatResponseSchema } from "@/lib/schemas/chat";
import {
  appendMessage,
  getMessages,
  saveEmotionSnapshot,
  saveStageSummary,
  saveWorkTimeline,
  upsertConversation
} from "@/lib/db/repositories";
import { type EmotionCardData, type VersionMode, type WorkCardData } from "@/lib/types";

const DEMO_USER_ID = process.env.DEMO_USER_ID ?? "local-user";

function normalizeProviderConfig(config?: ChatRequest["provider"]): ProviderConfig {
  const defaults = getDefaultProviderConfig();

  if (!config) {
    return defaults;
  }

  return {
    ...defaults,
    ...config,
    apiKey: config.apiKey || defaults.apiKey,
    baseUrl: config.baseUrl || defaults.baseUrl
  };
}

export async function handleChat(input: ChatRequest) {
  const intent = detectIntent(input.message);
  const providerConfig = normalizeProviderConfig(input.provider);
  const provider = resolveProvider(providerConfig);

  const conversation = await upsertConversation({
    conversationId: input.conversationId,
    userId: DEMO_USER_ID,
    mode: input.mode,
    title: input.message.slice(0, 18) || (input.mode === "emotion" ? "Emotion check-in" : "Work review")
  });

  await appendMessage(conversation.id, {
    role: "user",
    content: input.message
  });

  const previousMessages = await getMessages(conversation.id);
  const providerOutput = await provider.generate({
    systemPrompt: buildPrompt(input.mode, intent, "respond"),
    messages: previousMessages
      .filter((item) => item.role !== "system")
      .slice(-10)
      .map((item) => ({
        role: item.role === "assistant" ? "assistant" : "user",
        content: item.content
      })),
    metadata: {
      mode: input.mode,
      intent,
      task: "respond"
    }
  });

  const summary = parseStructuredCard(input.mode, providerOutput.content);

  const assistantMessage =
    input.mode === "emotion"
      ? `${summary.gentleResponse}\n\nLet us hold onto this for now: ${summary.stageFocus}`
      : `${summary.gentleResponse}\n\nThe main thread of this work stretch is: ${summary.stageFocus}`;

  await appendMessage(conversation.id, {
    role: "assistant",
    content: assistantMessage
  });

  await saveStageSummary({
    conversationId: conversation.id,
    mode: input.mode,
    title: summary.title,
    payload: summary as EmotionCardData | WorkCardData
  });

  if (input.mode === "emotion") {
    await saveEmotionSnapshot(conversation.id, summary as EmotionCardData);
  } else {
    await saveWorkTimeline(conversation.id, summary as WorkCardData);
  }

  return chatResponseSchema.parse({
    conversationId: conversation.id,
    mode: input.mode as VersionMode,
    intent,
    assistantMessage,
    summary
  });
}
