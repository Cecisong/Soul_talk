import { emotionCardSchema, workCardSchema } from "@/lib/schemas/chat";
import { extractJsonObject } from "@/lib/utils/json";
import { type ModeCardData, type VersionMode } from "@/lib/types";

export function parseStructuredCard(mode: VersionMode, content: string): ModeCardData {
  const jsonText = extractJsonObject(content);

  if (!jsonText) {
    throw new Error("Provider response does not contain a JSON object.");
  }

  const value = JSON.parse(jsonText);

  return mode === "emotion"
    ? emotionCardSchema.parse(value)
    : workCardSchema.parse(value);
}
