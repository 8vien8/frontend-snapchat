import type { Conversation } from "@/types/chat";
import ChatCard from "@/components/chats/chat-card";
import { useAuthStore } from "@/stores/use-auth.store";
import { useChatStore } from "@/stores/use-chat-store";
import { cn } from "@/lib/utils";
import UserAvatar from "@/components/chats/user-avatar";
import StatusBadge from "@/components/chats/status-badge";
import UnreadCountBadge from "@/components/chats/unread-count-badge";
import { useSocketStore } from "@/stores/use-socket-store";
import { Image } from "lucide-react";

const DirectMessageCard = ({ convo }: { convo: Conversation }) => {
  const { user } = useAuthStore();
  const {
    activeConversationId,
    setActiveConversation,
    messages,
    fetchMessages,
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
          {/* {lastMessage === null ? null : lastMessage.content === null ? (
            <span className="flex gap-1 items-center">
              <Image className="size-3" /> Hình ảnh
            </span>
          ) : (
            lastMessage
          )} */}

          {lastMessage === null ? (
            <span className="text-primary/80 italic">
              No messages yet. Snap now!
            </span>
          ) : lastMessage.content === null ? (
            <span className="flex gap-1 items-center">
              <Image className="size-3" /> Hình ảnh
            </span>
          ) : (
            lastMessage.content
          )}
        </p>
      }
    />
  );
};
export default DirectMessageCard;
