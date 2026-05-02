import { AnthropicCompatibleProvider } from "@/lib/ai/providers/anthropic-compatible-provider";
import { MockProvider } from "@/lib/ai/providers/mock-provider";
import { type AIProvider, type ProviderConfig } from "@/lib/ai/providers/types";

export function resolveProvider(config: ProviderConfig): AIProvider {
  switch (config.kind) {
    case "anthropic-compatible":
      return new AnthropicCompatibleProvider(config);
    case "mock":
    default:
      return new MockProvider(config);
  }
}
