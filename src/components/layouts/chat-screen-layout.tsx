import { SidebarInset } from "@/components/ui/sidebar";
import { useChatStore } from "@/stores/use-chat-store";
import { useAuthStore } from "@/stores/use-auth.store";

import ChatMessageInput from "@/components/inputs/message-input";
import WelComeScreen from "@/components/welcome-screen";
import { MessageListSkeleton } from "@/components/skeleton/message-list-skeleton";

import ChatWindowHeader from "@/components/layouts/chat/chat-window-header";
import ChatWindowBody from "@/components/layouts/chat/chat-window-body";

const ChatScreenLayout = () => {
  const { activeConversationId, conversations, convoLoading } = useChatStore();
  const { user } = useAuthStore();

  const selectedConvo =
    conversations.find((c) => c._id === activeConversationId) ?? null;

  const currChat = conversations.find((c) => c._id === activeConversationId);

  let otherUser;

  if (currChat?.type === "direct") {
    otherUser = currChat.participants.find((p) => p._id !== user?._id) ?? null;

    if (!user || !otherUser) return null;
  }

  return (
    <SidebarInset className="shadow shadow-primary/15">
      <ChatWindowHeader currChat={currChat} partner={otherUser} />

      {/* Body */}

      {selectedConvo ? (
        <>
          {convoLoading ? <MessageListSkeleton /> : <ChatWindowBody />}

          <ChatMessageInput selectedConvo={selectedConvo} />
        </>
      ) : (
        <WelComeScreen />
      )}
    </SidebarInset>
  );
};

export default ChatScreenLayout;
