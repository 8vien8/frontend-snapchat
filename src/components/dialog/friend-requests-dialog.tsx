import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { UserRoundPlus } from "lucide-react";

import { Dialog, DialogContent, DialogHeader } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import DialogTitleSection from "@/components/ui/dialog-title-section";

import ReceivedRequests from "@/components/user/friend-requests/received-friend-requests";
import SentRequests from "@/components/user/friend-requests/sent-friend-requests";

import { useFriendStore } from "@/stores/use-friend-store";

interface FriendRequestDialogProps {
  isOpen: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
}

const FriendRequestDialog = ({ isOpen, setOpen }: FriendRequestDialogProps) => {
  const [tab, setTab] = useState("received");

  const { getAllFriendRequest } = useFriendStore();

  useEffect(() => {
    if (!isOpen) return;

    const loadRequest = async () => {
      try {
        await getAllFriendRequest();
      } catch (error) {
        console.error(error);
      }
    };

    loadRequest();
  }, [isOpen, getAllFriendRequest]);

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitleSection title="Friend Requests" icon={UserRoundPlus} />
        </DialogHeader>

        <Tabs
          value={tab}
          onValueChange={setTab}
          className="mt-2 transition-smooth"
        >
          <TabsList className="grid w-full grid-cols-2 rounded-md gap-2 p-1 mb-4">
            <TabsTrigger value="received" className="rounded-sm">
              Received
            </TabsTrigger>

            <TabsTrigger value="sent" className="rounded-sm">
              Sent
            </TabsTrigger>
          </TabsList>

          <TabsContent value="received">
            <ReceivedRequests />
          </TabsContent>

          <TabsContent value="sent">
            <SentRequests />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default FriendRequestDialog;
