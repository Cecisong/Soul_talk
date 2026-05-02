import { Suspense } from "react";
import { ChatWorkspace } from "@/components/chat-workspace";

export default function EmotionPage() {
  return (
    <Suspense fallback={null}>
      <ChatWorkspace mode="emotion" />
    </Suspense>
  );
}
