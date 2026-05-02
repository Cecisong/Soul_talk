import { NextResponse } from "next/server";
import { getConversationDetail } from "@/lib/db/repositories";
import { conversationDetailSchema } from "@/lib/schemas/conversations";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const detail = await getConversationDetail(id);

    if (!detail) {
      return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
    }

    return NextResponse.json(conversationDetailSchema.parse(detail));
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
