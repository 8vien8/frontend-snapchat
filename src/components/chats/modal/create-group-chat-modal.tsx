import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useFriendStore } from "@/stores/use-friend-store";
import type { Friend } from "@/types/user";
import { Search, UserPlus, Users } from "lucide-react";
import { useState } from "react";
import InvitedSuggestionList from "@/components/chats/new-group/invited-suggestion-list";
import SelectedFriendReview from "@/components/chats/new-group/selected-friend-review";
import { toastVariants } from "@/components/toaster";
import { useChatStore } from "@/stores/use-chat-store";
import { DotWaveAnimation } from "@/lib/ui/animations/dot-wave.animation";
import DialogTitleSection from "@/components/ui/dialog-title-section";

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

  const keyword = search.trim().toLowerCase();

  const filteredFriend =
    keyword === ""
      ? []
      : friends.filter(
          (friend) =>
            friend.displayName.toLowerCase().includes(keyword) &&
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
          className="flex justify-center items-center size-4 z-10 text-muted hover:text-primary hover:scale-110 transition-smooth"
        >
          <Users className="size-4" />
          <span className="sr-only">Create Group Chat</span>
        </div>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitleSection title="Create Group" icon={Users} />
        </DialogHeader>

        <form className="space-y-4" onSubmit={handleSubmit}>
          {/* group name */}
          <div className="space-y-2">
            <Label htmlFor="groupName">Group name</Label>

            <div className="relative">
              <Users className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                id="groupName"
                placeholder="e.g. Weekend Team"
                value={groupName}
                maxLength={100}
                onChange={(e) => setGroupName(e.target.value)}
                className="pl-9"
                required
              />
            </div>

            <p className="text-right text-xs text-muted-foreground">
              {groupName.length}/100
            </p>
          </div>

          {/* invite  */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                id="invite"
                placeholder="Search friends..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-20"
              />

              <span className="absolute right-1 top-1/2 -translate-y-1/2 rounded-md bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
                {filteredFriend.length > 99 ? "99+" : filteredFriend.length}{" "}
                found
              </span>
            </div>

            {search && filteredFriend.length > 0 && (
              <InvitedSuggestionList
                filteredFriends={filteredFriend}
                onSelect={handleSelectFriend}
              />
            )}

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="invite">Invite members</Label>

                <span className="rounded-md bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
                  {invitedUsers.length} selected
                </span>
              </div>
              <SelectedFriendReview
                selectedFriends={invitedUsers}
                onRemove={handleRemoveSelectedFriend}
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={loading || invitedUsers.length === 0}
            >
              {loading ? (
                <>
                  Creating
                  <DotWaveAnimation />
                </>
              ) : (
                <>
                  <UserPlus className="size-4" />
                  Create Group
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
