import { type VersionMode } from "@/lib/types";
import { zh } from "@/lib/copy/zh";

export const modeCopy: Record<VersionMode, { label: string; description: string }> = {
  emotion: {
    label: zh.modes.emotionLabel,
    description: zh.modes.emotionDescription
  },
  work: {
    label: zh.modes.workLabel,
    description: zh.modes.workDescription
  }
};
