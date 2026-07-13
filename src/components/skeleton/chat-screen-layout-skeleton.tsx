import { SidebarInset } from "@/components/ui/sidebar";
import { ChatWindowHeaderSkeleton } from "@/components/skeleton/chat-window-header-skeleton";
import { MessageListSkeleton } from "@/components/skeleton/message-list-skeleton";
import { ChatInputSkeleton } from "@/components/skeleton/chat-input-skeleton";

export function ChatScreenLayoutSkeleton() {
  return (
    <SidebarInset className="m-0! h-screen rounded-none! shadow shadow-primary/15">
      <ChatWindowHeaderSkeleton />

      <MessageListSkeleton />

      <ChatInputSkeleton />
    </SidebarInset>
  );
}
