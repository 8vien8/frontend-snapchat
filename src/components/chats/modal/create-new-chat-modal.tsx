import FriendListModal from "@/components/dialog/friend-list-modal";
import { Card } from "@/components/ui/card";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { useFriendStore } from "@/stores/use-friend-store";
import { MessageCircleMore } from "lucide-react";
import { useState } from "react";

const CreateNewChat = () => {
  const { getFriendList } = useFriendStore();
  const [isOpen, setIsOpen] = useState(false);

  const handGetFriends = async () => {
    await getFriendList();
  };

  return (
    <div className="flex gap-2 rounded-md overflow-hidden shadow border">
      <Card className="flex-1 p-2 group/card" onClick={handGetFriends}>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger className="group-hover/card:cursor-pointer">
            <div className="flex gap-2 items-center">
              <div className="size-7 bg-gradient-chat rounded-full flex items-center justify-center group-hover/card:scale-110 transition-smooth shadow">
                <MessageCircleMore className="size-5 text-primary" />
              </div>
              <span className="text-sm font-medium capitalize">
                New message
              </span>
            </div>
          </DialogTrigger>

          <FriendListModal onClose={() => setIsOpen(false)} />
        </Dialog>
      </Card>
    </div>
  );
};
export default CreateNewChat;
