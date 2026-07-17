import { useAuthStore } from "@/stores/use-auth.store";
import { useChatStore } from "@/stores/use-chat-store";
import type { Conversation } from "@/types/chat";
import ChatCard from "@/components/chats/chat-card";
import UnreadCountBadge from "@/components/chats/unread-count-badge";
import GroupAvatar from "@/components/chats/group/group-avatar";
import StatusBadge from "@/components/chats/status-badge";
import { useSocketStore } from "@/stores/use-socket-store";
import {
  ArrowLeftToLine,
  DoorOpen,
  EyeOff,
  MoreHorizontal,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const GrouptMessageCard = ({ convo }: { convo: Conversation }) => {
  const { user } = useAuthStore();
  const { onlineUsers } = useSocketStore();
  const {
    activeConversationId,
    setActiveConversation,
    messages,
    fetchMessages,
    hideConversation,
    leaveConversation,
  } = useChatStore();

  if (!user) return;

  const unreadCount = convo.unreadCounts[user._id];
  const name = convo.group?.name ?? "";
  const hasOnlineMember = convo.participants.some(
    (participant) =>
      participant._id !== user._id && onlineUsers.includes(participant._id),
  );

  const handleSelectConversation = async (id: string) => {
    setActiveConversation(id);
    if (!messages[id]) {
      await fetchMessages(id);
    }
  };
  const handleHide = async () => {
    await hideConversation(convo._id, true);
  };

  const handleLeave = async () => {
    await leaveConversation(convo._id);
  };

  return (
    <ChatCard
      conversationId={convo._id}
      name={name}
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
          <GroupAvatar participants={convo.participants} type="chat" />
          <StatusBadge status={hasOnlineMember ? "online" : "offline"} />
          {unreadCount > 0 && <UnreadCountBadge unreadCount={unreadCount} />}
        </>
      }
      subtitle={
        <p className="text-sm truncate text-muted-foreground">
          {convo.participants.length} members
        </p>
      }
      action={
        <AlertDialog>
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
              <AlertDialogTrigger asChild>
                <DropdownMenuItem variant="destructive">
                  <ArrowLeftToLine /> Leave
                </DropdownMenuItem>
              </AlertDialogTrigger>
            </DropdownMenuContent>
          </DropdownMenu>
          <AlertDialogContent className="rounded-md">
            <AlertDialogHeader>
              <AlertDialogTitle>
                <div className="flex gap-2 px-2 py-1 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <DoorOpen className="size-4" />
                  <span className="font-semibold">Leave this group?</span>
                </div>
              </AlertDialogTitle>

              <AlertDialogDescription className="p-2">
                You will no longer receive messages from this group. You'll need
                to be invited again to rejoin.
              </AlertDialogDescription>
            </AlertDialogHeader>

            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>

              <AlertDialogAction onClick={handleLeave} variant={"destructive"}>
                Leave
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      }
    />
  );
};
export default GrouptMessageCard;
