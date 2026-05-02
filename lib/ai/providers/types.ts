import { type MessageRole, type VersionMode } from "@/lib/types";

export type ProviderKind = "mock" | "anthropic-compatible";
export type ProviderSource = "environment" | "user" | "internal-proxy" | "local-model";

export interface ProviderConfig {
  kind: ProviderKind;
  source: ProviderSource;
  model: string;
  baseUrl?: string;
  apiKey?: string;
  embeddingsPath?: string;
}

export interface ProviderMessage {
  role: Exclude<MessageRole, "system">;
  content: string;
}

export interface GenerateInput {
  systemPrompt: string;
  messages: ProviderMessage[];
  temperature?: number;
  metadata?: {
    mode: VersionMode;
    intent?: string;
    task: "respond" | "summarize" | "classify";
  };
}

export interface GenerateOutput {
  content: string;
  provider: ProviderKind;
  model: string;
}

export interface EmbedInput {
  values: string[];
}

export interface EmbedOutput {
  vectors: number[][];
}

export interface AIProvider {
  generate(input: GenerateInput): Promise<GenerateOutput>;
  stream(input: GenerateInput): Promise<ReadableStream<Uint8Array>>;
  embed(input: EmbedInput): Promise<EmbedOutput>;
}
