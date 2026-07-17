import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import InfiniteScroll from "react-infinite-scroll-component";

import { ArrowDown, Loader } from "lucide-react";

import { Button } from "@/components/ui/button";

import { useChatStore } from "@/stores/use-chat-store";
import { useAuthStore } from "@/stores/use-auth.store";

import MemoizedMessageItem from "@/components/layouts/chat/memoized-message-item";
import type { Message } from "@/types/chat";
import NoChatBeforeScreen from "@/components/no-message-before-screen";
import TypingIndicator from "@/components/chats/typing-indicator";

const NEAR_BOTTOM_THRESHOLD = -120; // px (scrollTop, vì container là column-reverse)

type ScrollRequest = { behavior: ScrollBehavior } | null;

type Track = {
  convoId: string | null;
  firstId: string | null;
  lastId: string | null;
};

const ChatWindowBody = () => {
  const {
    activeConversationId,
    conversations,
    messages: allMessages,
    markAsSeen,
    fetchMessages,
    sendDirectMessages,
    sendGroupMessages,
  } = useChatStore();
  const { user } = useAuthStore();

  const conversationData = allMessages[activeConversationId ?? ""];
  const messages: Message[] = conversationData?.items ?? [];
  const hasMore = conversationData?.hasMore ?? true;

  const selectedConvo = conversations.find(
    (c) => c._id === activeConversationId,
  );

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Toàn bộ giá trị "trước đó" dùng để so sánh giữa các lần render đều
  // là state, không phải ref, vì ta cần đọc chúng ngay trong thân
  // component (render phase) để suy ra hành vi tiếp theo.
  const [track, setTrack] = useState<Track>({
    convoId: undefined as unknown as string | null,
    firstId: null,
    lastId: null,
  });
  const [isNearBottom, setIsNearBottom] = useState(true);
  const [hasNewMessage, setHasNewMessage] = useState(false);
  const [scrollRequest, setScrollRequest] = useState<ScrollRequest>(null);

  // ---- RENDER PHASE: suy ra state dựa trên dữ liệu mới (KHÔNG đụng ref) ----
  if (track.convoId !== activeConversationId) {
    // Đổi cuộc trò chuyện -> reset theo dõi
    const firstId = messages[0]?._id ?? null;
    const lastId = messages[messages.length - 1]?._id ?? null;

    setTrack({ convoId: activeConversationId ?? null, firstId, lastId });
    setIsNearBottom(true);

    if (hasNewMessage) setHasNewMessage(false);
    if (messages.length > 0) {
      setScrollRequest({ behavior: "auto" });
    }
  } else if (messages.length > 0) {
    const firstId = messages[0]._id;
    const lastId = messages[messages.length - 1]._id;

    if (firstId !== track.firstId || lastId !== track.lastId) {
      const appended = lastId !== track.lastId;

      setTrack({ convoId: activeConversationId ?? null, firstId, lastId });

      if (appended) {
        const newMessage = messages[messages.length - 1];
        if (newMessage.isOwn || isNearBottom) {
          setScrollRequest({ behavior: "smooth" });
          if (hasNewMessage) setHasNewMessage(false);
        } else if (!hasNewMessage) {
          setHasNewMessage(true);
        }
      }
      // else: chỉ prepend tin cũ -> không cần làm gì, column-reverse +
      // inverse của InfiniteScroll tự giữ nguyên vị trí đọc.
    }
  }

  const handleRetry = useCallback(
    (message: Message) => {
      if (!selectedConvo) return;
      // xoá bản lỗi rồi gửi lại
      useChatStore
        .getState()
        .removeOptimisticMessage(selectedConvo._id, message._id);
      if (selectedConvo.type === "direct") {
        const other = selectedConvo.participants.find(
          (p) => p._id !== user?._id,
        );
        if (other) sendDirectMessages(other._id, message.content ?? "");
      } else {
        sendGroupMessages(selectedConvo._id, message.content ?? "");
      }
    },
    [selectedConvo, user],
  );

  // ---- LAYOUT EFFECT: chỉ thao tác DOM thuần tuý, KHÔNG setState ----
  useLayoutEffect(() => {
    if (!scrollRequest) return;
    const container = scrollContainerRef.current;
    if (!container) return;

    // column-reverse: scrollTop = 0 chính là đáy (tin mới nhất)
    container.scrollTo({ top: 0, behavior: "smooth" });
  }, [scrollRequest]);

  useEffect(() => {
    if (!selectedConvo || !isNearBottom) return;

    const markSeen = async () => {
      try {
        await markAsSeen();
      } catch (error) {
        console.error(error);
      }
    };

    markSeen();
  }, [markAsSeen, selectedConvo, isNearBottom]);

  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const nearBottom = container.scrollTop > NEAR_BOTTOM_THRESHOLD;
    setIsNearBottom((prev) => (prev !== nearBottom ? nearBottom : prev));

    if (nearBottom) {
      setHasNewMessage(false);
    }
  }, []);

  const fetchMoreMessages = useCallback(() => {
    if (!activeConversationId) return;
    fetchMessages(activeConversationId);
  }, [activeConversationId, fetchMessages]);

  const scrollToBottom = () => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    setHasNewMessage(false);
  };

  if (messages.length === 0 || !selectedConvo) {
    const partner = selectedConvo?.participants.find(
      (p) => p._id !== user?._id,
    );
    return (
      <div className="flex-1 min-h-0 overflow-y-auto">
        <NoChatBeforeScreen conversation={selectedConvo!} partner={partner!} />
      </div>
    );
  }

  return (
    <div className="relative flex-1 min-h-0">
      <div
        id="chat-scroll-container"
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="bg-gradient-chat h-full overflow-y-auto bg-primary-foreground flex flex-col-reverse scrollbar-thin"
      >
        <InfiniteScroll
          dataLength={messages.length}
          next={fetchMoreMessages}
          hasMore={hasMore}
          inverse={true}
          scrollableTarget="chat-scroll-container"
          style={{ display: "flex", flexDirection: "column-reverse" }}
          loader={
            <div className="flex justify-center py-2 text-xs text-muted-foreground gap-1">
              Loading messages <Loader className="size-4 animate-spin" />
            </div>
          }
        >
          <div className="flex flex-col px-4 py-2">
            {messages.map((message, index) => {
              const isLastMessage = index === messages.length - 1;
              let status: "delivered" | "seen" = "delivered";
              if (
                isLastMessage &&
                selectedConvo.seenBy &&
                selectedConvo.seenBy.length > 0
              ) {
                const otherSeen = selectedConvo.seenBy.some(
                  (u) => u._id !== message.senderId,
                );
                if (otherSeen) {
                  status = "seen";
                }
              }
              return (
                <MemoizedMessageItem
                  key={message._id}
                  index={index}
                  messages={messages}
                  message={message}
                  selectedConvo={selectedConvo}
                  lastMessageStatus={status}
                  onRetry={handleRetry}
                />
              );
            })}
          </div>
        </InfiniteScroll>
      </div>
      <div className="absolute bottom-0 left-0 right-0 z-10 pointer-events-none">
        <TypingIndicator conversationId={activeConversationId} />
      </div>

      {hasNewMessage && (
        <Button
          variant={"ghost"}
          onClick={scrollToBottom}
          className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-full px-5 bg-primary text-primary-foreground shadow-lg animate-fade-in hover:opacity-90 border-foreground/20"
        >
          Tin nhắn mới
          <ArrowDown className="size-3.5 animate-bounce" />
        </Button>
      )}
    </div>
  );
};

export default ChatWindowBody;
