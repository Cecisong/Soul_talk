import { type AIProvider, type EmbedInput, type EmbedOutput, type GenerateInput, type GenerateOutput, type ProviderConfig } from "@/lib/ai/providers/types";

function buildEmotionPayload(message: string): string {
  const short = message.trim().slice(0, 36);

  return JSON.stringify({
    title: "This stretch feels like it needs a softer landing",
    keyPoints: [
      "You are not doing nothing. You are carrying many small drains at the same time.",
      "The pressure sounds more like interruption and friction than a lack of effort.",
      "You have already been trying to recover. It may just need a little more room."
    ],
    gentleResponse: `I can hear how tense this feels. We do not need to solve everything at once. We can just place "${short || "this feeling"}" somewhere clearer first.`,
    nextStep: "Write one sentence about the part of today that cost you the most energy.",
    stageFocus: "This is a good moment for a weekly emotional check-in rather than more self-questioning.",
    highlightLabel: "Worth noticing",
    highlightContent: "You have still been holding things together, even if the way you are doing it feels clumsy right now.",
    pressureSources: [
      "Too many interruptions without closure",
      "Ongoing low-grade tension",
      "Feelings with no place to settle"
    ],
    recoverySignals: [
      "You need more quiet and clearer boundaries",
      "You want to empty your mind somewhere safe",
      "You are willing to begin with a very small sort"
    ]
  });
}

function buildWorkPayload(message: string): string {
  const short = message.trim().slice(0, 30);

  return JSON.stringify({
    title: "This work rhythm needs a lighter sort",
    keyPoints: [
      "You seem pulled by several things at once instead of blocked by just one thing.",
      "The main difficulty may be mixed priorities rather than a lack of capability.",
      "If we separate the stage nodes first, momentum will likely return."
    ],
    gentleResponse: `It sounds like work has been dragging you from one thing to another. We can start by separating "${short || "this work knot"}" into a few lighter stages.`,
    nextStep: "Write down the one thing you most want to move, and name the exact point where it sticks.",
    stageFocus: "This looks like a project-stage sort focused on progress, resistance, and the next gentle push.",
    highlightLabel: "Current focus",
    highlightContent: "You already have motion in the system. What is missing is lighter sequencing, not a heavier plan.",
    timeline: [
      {
        label: "Starting point",
        detail: "The work began with a goal, but the boundary of the task stayed blurry."
      },
      {
        label: "Current stage",
        detail: "Several threads are active, and priority is mixing with emotional load."
      },
      {
        label: "Next move",
        detail: "Anchor one very small action first, then decide whether it needs more breakdown."
      }
    ]
  });
}

export class MockProvider implements AIProvider {
  constructor(private readonly config: ProviderConfig) {}

  async generate(input: GenerateInput): Promise<GenerateOutput> {
    const message = input.messages.at(-1)?.content ?? "";
    const content = input.metadata?.mode === "work" ? buildWorkPayload(message) : buildEmotionPayload(message);

    return {
      content,
      provider: this.config.kind,
      model: this.config.model
    };
  }

  async stream(input: GenerateInput): Promise<ReadableStream<Uint8Array>> {
    const payload = await this.generate(input);
    const encoder = new TextEncoder();

    return new ReadableStream({
      start(controller) {
        controller.enqueue(encoder.encode(payload.content));
        controller.close();
      }
    });
  }

  async embed(input: EmbedInput): Promise<EmbedOutput> {
    return {
      vectors: input.values.map((value) => Array.from({ length: 8 }, (_, index) => (value.length + index) / 100))
    };
  }
}
