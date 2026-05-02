import {
  type AIProvider,
  type EmbedInput,
  type EmbedOutput,
  type GenerateInput,
  type GenerateOutput,
  type ProviderConfig
} from "@/lib/ai/providers/types";

function buildBaseUrl(baseUrl?: string): string {
  if (!baseUrl) {
    throw new Error("Anthropic-compatible provider requires a baseUrl.");
  }

  return baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl;
}

export class AnthropicCompatibleProvider implements AIProvider {
  constructor(private readonly config: ProviderConfig) {}

  async generate(input: GenerateInput): Promise<GenerateOutput> {
    const baseUrl = buildBaseUrl(this.config.baseUrl);
    const response = await fetch(`${baseUrl}/v1/messages`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": this.config.apiKey ?? "",
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: this.config.model,
        max_tokens: 1200,
        temperature: input.temperature ?? 0.5,
        system: input.systemPrompt,
        messages: input.messages.map((message) => ({
          role: message.role,
          content: message.content
        }))
      })
    });

    if (!response.ok) {
      throw new Error(`Provider request failed: ${response.status} ${response.statusText}`);
    }

    const json = await response.json() as {
      content?: Array<{ type: string; text?: string }>;
    };

    const content = json.content?.map((item) => item.text ?? "").join("\n").trim() ?? "";

    return {
      content,
      provider: this.config.kind,
      model: this.config.model
    };
  }

  async stream(input: GenerateInput): Promise<ReadableStream<Uint8Array>> {
    const baseUrl = buildBaseUrl(this.config.baseUrl);
    const response = await fetch(`${baseUrl}/v1/messages`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": this.config.apiKey ?? "",
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: this.config.model,
        max_tokens: 1200,
        temperature: input.temperature ?? 0.5,
        stream: true,
        system: input.systemPrompt,
        messages: input.messages.map((message) => ({
          role: message.role,
          content: message.content
        }))
      })
    });

    if (!response.ok || !response.body) {
      throw new Error(`Provider stream failed: ${response.status} ${response.statusText}`);
    }

    return response.body;
  }

  async embed(input: EmbedInput): Promise<EmbedOutput> {
    if (!this.config.embeddingsPath) {
      throw new Error("Embeddings path is not configured for this provider.");
    }

    const baseUrl = buildBaseUrl(this.config.baseUrl);
    const response = await fetch(`${baseUrl}${this.config.embeddingsPath}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": this.config.apiKey ?? ""
      },
      body: JSON.stringify({
        model: this.config.model,
        input: input.values
      })
    });

    if (!response.ok) {
      throw new Error(`Provider embeddings failed: ${response.status} ${response.statusText}`);
    }

    const json = await response.json() as { data?: Array<{ embedding: number[] }> };

    return {
      vectors: json.data?.map((item) => item.embedding) ?? []
    };
  }
}
