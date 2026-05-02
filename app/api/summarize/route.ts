import { NextResponse } from "next/server";
import { handleChat } from "@/lib/ai/orchestrator";
import { chatRequestSchema } from "@/lib/schemas/chat";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const payload = chatRequestSchema.parse(body);
    const result = await handleChat(payload);

    return NextResponse.json({
      conversationId: result.conversationId,
      mode: result.mode,
      intent: result.intent,
      summary: result.summary
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown server error.";

    return NextResponse.json(
      {
        error: message
      },
      { status: 400 }
    );
  }
}
