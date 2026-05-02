import { z } from "zod";
import { emotionCardSchema, workCardSchema } from "@/lib/schemas/chat";
import { versionModes } from "@/lib/types";

export const latestSummarySchema = z.object({
  id: z.string(),
  mode: z.enum(versionModes),
  title: z.string(),
  createdAt: z.string(),
  payload: z.union([emotionCardSchema, workCardSchema])
});

export const conversationListItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  mode: z.enum(versionModes),
  createdAt: z.string(),
  updatedAt: z.string(),
  latestSummary: latestSummarySchema.nullable()
});

export const conversationDetailSchema = conversationListItemSchema.extend({
  messages: z.array(
    z.object({
      id: z.string(),
      role: z.enum(["user", "assistant", "system"]),
      content: z.string(),
      createdAt: z.string()
    })
  )
});

export const conversationsListResponseSchema = z.object({
  conversations: z.array(conversationListItemSchema)
});
