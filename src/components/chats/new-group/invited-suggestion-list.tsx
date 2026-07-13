import { Card } from "@/components/ui/card";
import type { Friend } from "@/types/user";
import UserAvatar from "@/components/chats/user-avatar";
import { Button } from "@/components/ui/button";

interface InvitedSuggestionListProps {
  filteredFriends: Friend[];
  onSelect: (friend: Friend) => void;
}

const InvitedSuggestionList = ({
  filteredFriends,
  onSelect,
}: InvitedSuggestionListProps) => {
  if (filteredFriends.length === 0) {
    return;
  }

  return (
    <div className="space-y-3 border border-sidebar-accent rounded-lg p-2 max-h-48 w-full overflow-y-auto divide-accent">
      {filteredFriends.map((friend) => (
        <Card
          key={friend._id}
          className="p-3 cursor-pointer hover:shadow hover:bg-muted/30 group/friendCard rounded-md transition-smooth"
        >
          <div className="flex items-center gap-3">
            <div className="relative">
              <UserAvatar
                type="sidebar"
                name={friend.displayName}
                avatarUrl={friend.avatarUrl}
              />
            </div>

            <div className="flex-1 min-w-0 flex flex-col">
              <h2 className="font-semibold text-sm wrap-anywhere line-clamp-1">
                {friend.displayName}
              </h2>
              <span className="text-sm text-muted-foreground">
                @{friend.username}
              </span>
            </div>
            <Button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onSelect(friend);
              }}
            >
              Invite
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
};
export default InvitedSuggestionList;
