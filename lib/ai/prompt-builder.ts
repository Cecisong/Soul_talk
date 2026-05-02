import { modePrompts } from "@/lib/prompts/modes";
import { personaPrompt } from "@/lib/prompts/persona";
import { classifierTaskPrompt, responseTaskPrompt } from "@/lib/prompts/tasks";
import { type InputIntent, type VersionMode } from "@/lib/types";

export function buildPrompt(mode: VersionMode, intent: InputIntent, task: "classify" | "respond"): string {
  const taskPrompt = task === "classify" ? classifierTaskPrompt : responseTaskPrompt;

  return [
    personaPrompt,
    modePrompts[mode],
    `当前识别意图：${intent}`,
    taskPrompt
  ].join("\n\n");
}
