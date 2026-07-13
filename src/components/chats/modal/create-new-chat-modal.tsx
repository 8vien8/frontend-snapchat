import { useState } from "react";
import { MessageCircleMore } from "lucide-react";
import FriendListModal from "@/components/dialog/friend-list-modal";
import { Card } from "@/components/ui/card";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { useFriendStore } from "@/stores/use-friend-store";
const CreateNewChat = () => {
  const { getFriendList } = useFriendStore();
  const [open, setOpen] = useState(false);
  const handleOpenChange = async (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen) {
      await getFriendList();
    }
  };
  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Card className="group/new-chat cursor-pointer rounded-xl border border-border hover:border-primary bg-card p-2 shadow-sm transition-smooth hover:bg-sidebar-accent">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-full bg-primary/15 text-primary transition-smooth group-hover/new-chat:scale-105 group-hover/new-chat:bg-primary group-hover/new-chat:text-primary-foreground ">
              <MessageCircleMore className="size-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-medium group-hover/new-chat:text-primary">
                New message
              </span>
              <span className="text-xs text-muted-foreground">
                Start a conversation
              </span>
            </div>
          </div>
        </Card>
      </DialogTrigger>
      <FriendListModal onClose={() => setOpen(false)} />
    </Dialog>
  );
};
export default CreateNewChat;
