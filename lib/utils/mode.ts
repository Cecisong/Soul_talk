import { type VersionMode } from "@/lib/types";

export const modeCopy: Record<VersionMode, { label: string; description: string }> = {
  emotion: {
    label: "Emotion",
    description: "Review emotional patterns, pressure sources, and ways you have been recovering."
  },
  work: {
    label: "Work",
    description: "Sort project progress, blockers, and growth-oriented next steps without turning this into a task board."
  }
};
