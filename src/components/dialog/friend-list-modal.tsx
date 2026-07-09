import { useFriendStore } from "@/stores/use-friend-store";
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MessageCircleMore, User } from "lucide-react";
import { Card } from "@/components/ui/card";
import UserAvatar from "@/components/chats/user-avatar";
import { useChatStore } from "@/stores/use-chat-store";

type FriendListModalProps = {
  onClose: () => void;
};

const FriendListModal = ({ onClose }: FriendListModalProps) => {
  const { friends } = useFriendStore();
  const { createConversation, setActiveConversation } = useChatStore();

  const handleAddConversation = async (friendId: string) => {
    const conversation = await createConversation("direct", "", [friendId]);

    if (conversation) {
      setActiveConversation(conversation._id);
    }

    onClose();
  };

  return (
    <DialogContent className="max-w-md rounded-lg">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-3 text-lg capitalize justify-center">
          <MessageCircleMore className="size-5 text-primary" />
          Start new conversation
        </DialogTitle>
      </DialogHeader>

      {/* friend list */}
      <div className="space-y-4">
        <h1 className="font-semibold text-muted-foreground mb-3 uppercase tracking-wider">
          Friend list
        </h1>

        <div className="space-y-3 max-h-72 overflow-y-auto p-2">
          {friends.map((friend) => (
            <Card
              onClick={() => handleAddConversation(friend._id)}
              key={friend._id}
              className="p-3 cursor-pointer hover:shadow hover:bg-muted/30 group/friendCard rounded-md"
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
              </div>
            </Card>
          ))}
          {friends.length === 0 && (
            <div className="text-center py-2 text-muted-foreground">
              <User className="size-10 mx-auto mb-3 opacity-50" />
              No friends yet, add some friends to start chatting!
            </div>
          )}
        </div>
      </div>
    </DialogContent>
  );
};
export default FriendListModal;
