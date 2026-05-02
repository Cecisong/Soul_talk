import { type InputIntent } from "@/lib/types";

const emotionHints = ["累", "烦", "焦虑", "难受", "压", "委屈", "撑不住", "疲惫", "情绪"];
const workHints = ["项目", "任务", "排期", "进度", "需求", "开会", "工作", "复盘", "目标", "timeline"];
const planHints = ["计划", "下一步", "怎么做", "安排", "拆解"];
const reflectionHints = ["总结", "回顾", "复盘", "阶段", "这一段", "最近"];

export function detectIntent(message: string): InputIntent {
  const text = message.toLowerCase();
  const hasEmotion = emotionHints.some((hint) => text.includes(hint));
  const hasWork = workHints.some((hint) => text.includes(hint));
  const hasPlan = planHints.some((hint) => text.includes(hint));
  const hasReflection = reflectionHints.some((hint) => text.includes(hint));

  if ((hasEmotion && hasWork) || (hasPlan && hasReflection)) {
    return "mixed";
  }

  if (hasReflection) {
    return "reflection_request";
  }

  if (hasPlan) {
    return "planning_request";
  }

  if (hasWork) {
    return "work_organize";
  }

  if (hasEmotion) {
    return "emotion_expression";
  }

  return "mixed";
}
