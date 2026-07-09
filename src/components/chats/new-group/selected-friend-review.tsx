import type { Friend } from "@/types/user";
import UserAvatar from "@/components/chats/user-avatar";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

interface SelectedFriendReviewProps {
  selectedFriends: Friend[];
  onRemove: (friend: Friend) => void;
}

const SelectedFriendReview = ({
  selectedFriends,
  onRemove,
}: SelectedFriendReviewProps) => {
  if (selectedFriends.length === 0) {
    return;
  }

  return (
    <div className="grid max-h-40 grid-cols-3 gap-3 overflow-y-auto rounded-md border p-3 sm:grid-cols-4">
      {selectedFriends.map((friend) => (
        <div
          key={friend._id}
          className="relative flex flex-col items-center rounded-lg border bg-background p-2"
        >
          <div>
            <UserAvatar
              type="card"
              name={friend.displayName}
              avatarUrl={friend.avatarUrl}
            />

            <Button
              type="button"
              variant="destructive"
              size="icon-xs"
              onClick={() => onRemove(friend)}
              className="absolute top-0.5 right-0.5 h-5 w-5 rounded-full p-0"
            >
              <X className="size-3" />
            </Button>
          </div>

          <p
            className="mt-2 w-full text-center text-xs font-medium line-clamp-2 wrap-break-words"
            title={friend.displayName}
          >
            {friend.displayName}
          </p>
        </div>
      ))}
    </div>
  );
};

export default SelectedFriendReview;
