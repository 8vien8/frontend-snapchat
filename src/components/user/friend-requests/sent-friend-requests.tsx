import { useFriendStore } from "@/stores/use-friend-store";
import FriendRequestItem from "@/components/user/friend-requests/friend-request-item";

const SentRequests = () => {
  const { sentList } = useFriendStore();

  if (!sentList || sentList.length === 0) {
    return <p className="text-muted-foreground">No friend requests sent</p>;
  }

  return (
    <div className="mt-4 space-y-3">
      <>
        {sentList.map((request) => (
          <FriendRequestItem
            requestInfor={request}
            type="sent"
            actions={
              <p className="text-muted-foreground">Waiting for response...</p>
            }
          />
        ))}
      </>
    </div>
  );
};
export default SentRequests;
