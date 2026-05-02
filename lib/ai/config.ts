import { type ProviderConfig } from "@/lib/ai/providers/types";

export function getDefaultProviderConfig(): ProviderConfig {
  const kind = (process.env.AI_PROVIDER_KIND as ProviderConfig["kind"] | undefined) ?? "mock";
  const source = (process.env.AI_PROVIDER_SOURCE as ProviderConfig["source"] | undefined) ?? "environment";

  return {
    kind,
    source,
    model: process.env.AI_PROVIDER_MODEL ?? "claude-3-5-sonnet-latest",
    baseUrl: process.env.AI_PROVIDER_BASE_URL || process.env.AI_INTERNAL_BASE_URL || undefined,
    apiKey: process.env.AI_PROVIDER_API_KEY || process.env.AI_INTERNAL_API_KEY || undefined,
    embeddingsPath: process.env.AI_PROVIDER_EMBEDDINGS_PATH || undefined
  };
}
