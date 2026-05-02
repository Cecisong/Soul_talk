import { z } from "zod";
import { versionModes } from "@/lib/types";

export const providerConfigSchema = z.object({
  kind: z.enum(["mock", "anthropic-compatible"]).default("mock"),
  source: z.enum(["environment", "user", "internal-proxy", "local-model"]).default("environment"),
  model: z.string().min(1),
  baseUrl: z.string().default(""),
  apiKey: z.string().default(""),
  embeddingsPath: z.string().default("")
});

export const chatRequestSchema = z.object({
  conversationId: z.string().optional(),
  mode: z.enum(versionModes),
  message: z.string().min(1),
  provider: providerConfigSchema.optional()
});

export const summaryBaseSchema = z.object({
  title: z.string().min(1),
  keyPoints: z.array(z.string().min(1)).min(2).max(5),
  gentleResponse: z.string().min(1),
  nextStep: z.string().min(1),
  stageFocus: z.string().min(1),
  highlightLabel: z.string().min(1),
  highlightContent: z.string().min(1)
});

export const emotionCardSchema = summaryBaseSchema.extend({
  pressureSources: z.array(z.string().min(1)).min(1).max(4),
  recoverySignals: z.array(z.string().min(1)).min(1).max(4)
});

export const workCardSchema = summaryBaseSchema.extend({
  timeline: z.array(
    z.object({
      label: z.string().min(1),
      detail: z.string().min(1)
    })
  ).min(2).max(5)
});

export const chatResponseSchema = z.object({
  conversationId: z.string(),
  mode: z.enum(versionModes),
  intent: z.enum([
    "emotion_expression",
    "work_organize",
    "reflection_request",
    "planning_request",
    "mixed"
  ]),
  assistantMessage: z.string().min(1),
  summary: z.union([emotionCardSchema, workCardSchema])
});

export type ChatRequest = z.infer<typeof chatRequestSchema>;
export type ChatResponse = z.infer<typeof chatResponseSchema>;
export type ProviderConfigInput = z.infer<typeof providerConfigSchema>;
