import type { Conversation } from "@/types/chat";
import ChatCard from "@/components/chats/chat-card";
import { useAuthStore } from "@/stores/use-auth.store";
import { useChatStore } from "@/stores/use-chat-store";
import { cn } from "@/lib/utils";
import UserAvatar from "@/components/chats/user-avatar";
import StatusBadge from "@/components/chats/status-badge";
import UnreadCountBadge from "@/components/chats/unread-count-badge";
import { useSocketStore } from "@/stores/use-socket-store";
import { EyeOff, Image, MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

const DirectMessageCard = ({ convo }: { convo: Conversation }) => {
  const { user } = useAuthStore();
  const {
    activeConversationId,
    setActiveConversation,
    messages,
    fetchMessages,
    hideConversation,
  } = useChatStore();

  const { onlineUsers } = useSocketStore();

  if (!user) return;
  const otherUser = convo.participants.find((p) => p._id !== user?._id);
  if (!otherUser) return;

  const unreadCount = convo.unreadCounts[user._id];
  const lastMessage = convo.lastMessage;

  const handleSelectConversation = async (id: string) => {
    setActiveConversation(id);
    if (!messages[id]) {
      await fetchMessages(id);
    }
  };

  const handleHide = async () => {
    await hideConversation(convo._id, true);
  };

  return (
    <ChatCard
      conversationId={convo._id}
      name={otherUser?.displayName ?? ""}
      timestamp={
        convo.lastMessage?.createdAt
          ? new Date(convo.lastMessage.createdAt)
          : undefined
      }
      isActive={activeConversationId === convo._id}
      onSelect={handleSelectConversation}
      unreadCount={unreadCount}
      leftSection={
        <>
          <UserAvatar
            type="sidebar"
            name={otherUser.displayName ?? ""}
            avatarUrl={otherUser.avatarUrl ?? ""}
          />
          <StatusBadge
            status={
              onlineUsers.includes(otherUser?._id ?? "") ? "online" : "offline"
            }
          />

          {unreadCount > 0 && <UnreadCountBadge unreadCount={unreadCount} />}
        </>
      }
      subtitle={
        <p
          className={cn(
            "text-xs line-clamp-1 wrap-anywhere",
            unreadCount > 0
              ? "font-medium text-foreground"
              : "text-muted-foreground",
          )}
        >
          {lastMessage === null ? (
            <span className="text-primary/80 italic">
              No messages yet. Snap now!
            </span>
          ) : lastMessage.content === null ? (
            <span className="flex gap-1 items-center">
              <Image className="size-3" /> Image
            </span>
          ) : (
            lastMessage.content
          )}
        </p>
      }
      action={
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="rounded-full cursor-pointer p-1 text-muted-foreground hover:bg-primary/10"
              onClick={(event) => event.stopPropagation()}
            >
              <MoreHorizontal className="size-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="rounded-sm">
            <DropdownMenuItem onSelect={handleHide}>
              <EyeOff className="size-4" />
              Hide now
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      }
    />
  );
};
export default DirectMessageCard;
