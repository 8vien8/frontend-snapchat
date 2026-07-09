import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useFriendStore } from "@/stores/use-friend-store";
import type { Friend } from "@/types/user";
import { UserPlus, Users } from "lucide-react";
import { useState } from "react";
import InvitedSuggestionList from "@/components/chats/new-group/invited-suggestion-list";
import SelectedFriendReview from "@/components/chats/new-group/selected-friend-review";
import { toastVariants } from "@/components/toaster";
import { useChatStore } from "@/stores/use-chat-store";
import { DotWaveAnimation } from "@/lib/ui/animations/dot-wave.animation";

const CreateGroupChatModal = () => {
  const [groupName, setGroupName] = useState("");
  const [search, setSearch] = useState("");
  const { friends, getFriendList } = useFriendStore();
  const [invitedUsers, setInvitedUsers] = useState<Friend[]>([]);
  const { loading, createConversation, setActiveConversation } = useChatStore();
  const [open, setOpen] = useState(false);

  const handleGetFriend = async () => {
    await getFriendList();
  };

  const handleSelectFriend = (friend: Friend) => {
    setInvitedUsers((prev) => [...prev, friend]);
  };

  const handleRemoveSelectedFriend = (friend: Friend) => {
    setInvitedUsers((prev) => prev.filter((user) => user._id !== friend._id));
  };

  const filteredFriend = friends.filter(
    (friend) =>
      friend.displayName
        .trim()
        .toLowerCase()
        .includes(search.toLowerCase().trim()) &&
      !invitedUsers.some((u) => u._id === friend._id),
  );

  const handleSubmit = async (e: React.SubmitEvent) => {
    try {
      e.preventDefault();
      if (invitedUsers.length === 0) {
        toastVariants.warning(
          "Members empty",
          "You must invite at least 1 member",
        );
        return;
      }

      const conversation = await createConversation(
        "group",
        groupName,
        invitedUsers.map((u) => u._id),
      );

      if (conversation) {
        setActiveConversation(conversation._id);
      }

      setSearch("");
      setGroupName("");
      setInvitedUsers([]);
      setOpen(false);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <div
          onClick={handleGetFriend}
          className="flex justify-center items-center size-4 z-10"
        >
          <Users className="size-4" />
          <span className="sr-only">Create Group Chat</span>
        </div>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="capitalize">Create new group</DialogTitle>
        </DialogHeader>

        <form className="space-y-4" onSubmit={handleSubmit}>
          {/* group name */}
          <div className="space-y-2">
            <Label htmlFor="groupName" className="font-semibold text-sm">
              Group name
            </Label>
            <Input
              id="groupName"
              placeholder="Enter new group's name..."
              className="border-border focus:border-primary/50"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              required
              maxLength={100}
            />
          </div>

          {/* invite  */}
          <div className="space-y-2">
            <Label htmlFor="invite" className="font-semibold">
              Invite members
            </Label>
            <Input
              id="invite"
              placeholder="Search your friends..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              required
            />
            {/* search result */}
            {search && filteredFriend.length > 0 && (
              <InvitedSuggestionList
                filteredFriends={filteredFriend}
                onSelect={handleSelectFriend}
              />
            )}

            {/* selected users */}
            <SelectedFriendReview
              selectedFriends={invitedUsers}
              onRemove={handleRemoveSelectedFriend}
            />
          </div>

          <DialogFooter>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gradient-chat hover:opacity-90 shadow"
            >
              {loading ? (
                <span className="flex text-primary">
                  Creating <DotWaveAnimation />
                </span>
              ) : (
                <>
                  <UserPlus className="text-primary" />
                  <span className="font-semibold text-primary">
                    Create Group
                  </span>
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
export default CreateGroupChatModal;
