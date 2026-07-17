import { Separator } from "@/components/ui/separator";
import ToggleSideBarButton from "@/components/animations/toggle-sidebar-button";
import UserAvatar from "@/components/chats/user-avatar";
import GroupAvatar from "@/components/chats/group/group-avatar";
import StatusBadge from "@/components/chats/status-badge";

import { useSocketStore } from "@/stores/use-socket-store";
import { useAuthStore } from "@/stores/use-auth.store";

import type { Conversation, Participant } from "@/types/chat";

const ChatWindowHeader = ({
  currChat,
  partner,
}: {
  currChat?: Conversation;
  partner?: Participant;
}) => {
  const { user } = useAuthStore();
  const { onlineUsers } = useSocketStore();
  const hasOnlineMember = currChat?.participants.some(
    (participant) =>
      onlineUsers.includes(participant._id) && participant._id !== user?._id,
  );
  return (
    <header className="flex items-center gap-2 px-4 py-1.5 shrink-0 h-12 lg:h-14 bg-gradient-chat">
      <ToggleSideBarButton />
      <Separator
        orientation="vertical"
        className="data-[orientation=vertical]:h-6"
      />
      {partner && (
        <>
          <div className="relative">
            <UserAvatar
              type="sidebar"
              avatarUrl={partner?.avatarUrl ?? undefined}
              name={partner.displayName}
            />
            <StatusBadge
              status={
                onlineUsers.includes(partner?._id ?? "") ? "online" : "offline"
              }
            />
          </div>
          <h2 className="ml-3 font-semibold text-foreground">
            {partner.displayName}
          </h2>
        </>
      )}
      {currChat && !partner && (
        <>
          <div className="relative">
            <GroupAvatar type="sidebar" participants={currChat?.participants} />
            <StatusBadge status={hasOnlineMember ? "online" : "offline"} />
          </div>
          <div className="ml-3 grid grid-cols-1">
            <h2 className="font-semibold text-foreground">
              {currChat?.group?.name}
            </h2>
            <p className="text-xs">{currChat?.participants?.length} members</p>
          </div>
        </>
      )}
    </header>
  );
};

export default ChatWindowHeader;
