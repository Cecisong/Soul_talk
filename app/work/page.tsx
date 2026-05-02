import { Suspense } from "react";
import { ChatWorkspace } from "@/components/chat-workspace";

export default function WorkPage() {
  return (
    <Suspense fallback={null}>
      <ChatWorkspace mode="work" />
    </Suspense>
  );
}
