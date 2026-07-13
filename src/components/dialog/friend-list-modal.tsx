import { MessageCircleMore, UserRoundPlus } from "lucide-react";
import UserAvatar from "@/components/chats/user-avatar";
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useChatStore } from "@/stores/use-chat-store";
import { useFriendStore } from "@/stores/use-friend-store";
type FriendListModalProps = { onClose: () => void };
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
    <DialogContent className="max-w-md overflow-hidden rounded-2xl border border-border bg-card p-0 shadow-xl">
      <DialogHeader className="border-b border-border px-6 py-3">
        <DialogTitle className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-full bg-primary/15 text-primary">
            <MessageCircleMore className="size-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold"> New Message </h2>
            <p className="text-xs font-normal text-muted-foreground">
              Select a friend
            </p>
          </div>
        </DialogTitle>
      </DialogHeader>
      <div className="px-4 py-2">
        <p className="mb-3 px-2 font-semibold uppercase tracking-widest text-muted-foreground">
          Friends ({friends.length})
        </p>
        <div className="max-h-80 space-y-2 overflow-y-auto p-2">
          {friends.length > 0 ? (
            friends.map((friend) => (
              <button
                key={friend._id}
                onClick={() => handleAddConversation(friend._id)}
                className="group cursor-pointer flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-sidebar-accent shadow-md transition-smooth border border-sidebar-accent"
              >
                <UserAvatar
                  type="sidebar"
                  name={friend.displayName}
                  avatarUrl={friend.avatarUrl}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{friend.displayName}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    @{friend.username}
                  </p>
                </div>
                <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary opacity-0 transition-smooth duration-500 group-hover:opacity-100 group-hover:bg-primary group-hover:text-primary-foreground ">
                  <MessageCircleMore className="size-4" />
                </div>
              </button>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-muted">
                <UserRoundPlus className="size-8 text-muted-foreground" />
              </div>
              <h3 className="text-base font-semibold"> No friends yet </h3>
              <p className="mt-2 max-w-xs text-sm text-muted-foreground">
                Add friends first, then you can start a direct conversation with
                them.
              </p>
            </div>
          )}
        </div>
      </div>
    </DialogContent>
  );
};
export default FriendListModal;
