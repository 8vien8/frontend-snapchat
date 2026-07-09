import UserAvatar from "@/components/chats/user-avatar";
import type { FriendRequest } from "@/types/user";
import type { ReactNode } from "react";

interface FriendRequestItemProps {
  requestInfor: FriendRequest;
  actions: ReactNode;
  type: "sent" | "received";
}

const FriendRequestItem = ({
  requestInfor,
  actions,
  type,
}: FriendRequestItemProps) => {
  if (!requestInfor) return;

  const infor = type === "received" ? requestInfor.from : requestInfor.to;

  if (!infor) return;

  return (
    <div className="bg-auth-light flex items-center justify-between rounded-lg shadow border border-primary-foreground p-3">
      <div className="flex items-center gap-3">
        <UserAvatar
          type="sidebar"
          avatarUrl={infor.avatarUrl}
          name={infor.displayName}
        />
        <div>
          <p className="text-sm font-semibold line-clamp-1">
            {infor.displayName}
          </p>
          <p className="text-muted-foreground line-clamp-1">
            @{infor.username}
          </p>
        </div>
      </div>
      {actions}
    </div>
  );
};
export default FriendRequestItem;
