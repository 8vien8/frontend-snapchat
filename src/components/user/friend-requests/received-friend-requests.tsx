import { useFriendStore } from "@/stores/use-friend-store";
import FriendRequestItem from "@/components/user/friend-requests/friend-request-item";
import { Button } from "@/components/ui/button";

const ReceivedRequests = () => {
  const { receivedList, acceptRequest, declineRequest, loading } =
    useFriendStore();

  if (!receivedList || receivedList.length === 0) {
    return <p className="text-muted-foreground">No friend requests received</p>;
  }

  const handleAccept = async (requestId: string) => {
    try {
      await acceptRequest(requestId);
    } catch (error) {
      console.error(error);
    }
  };

  const handleDecline = async (requestId: string) => {
    try {
      await declineRequest(requestId);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="mt-4 space-y-3">
      <>
        {receivedList.map((request) => (
          <FriendRequestItem
            key={request._id}
            type="received"
            requestInfor={request}
            actions={
              <div className="flex gap-2">
                <Button
                  variant="destructive"
                  onClick={() => handleDecline(request._id)}
                  disabled={loading}
                >
                  Decline
                </Button>
                <Button
                  onClick={() => handleAccept(request._id)}
                  disabled={loading}
                >
                  Accept
                </Button>
              </div>
            }
          />
        ))}
      </>
    </div>
  );
};
export default ReceivedRequests;
