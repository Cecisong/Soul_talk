import { NextResponse } from "next/server";
import { listConversations } from "@/lib/db/repositories";
import { conversationsListResponseSchema } from "@/lib/schemas/conversations";

export async function GET() {
  try {
    const conversations = await listConversations();

    return NextResponse.json(
      conversationsListResponseSchema.parse({
        conversations
      })
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown server error.";

    return NextResponse.json(
      {
        error: message
      },
      { status: 500 }
    );
  }
}
