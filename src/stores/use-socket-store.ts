import { create } from "zustand";
import { io, type Socket } from "socket.io-client";
import { useAuthStore } from "@/stores/use-auth.store";
import { toastVariants } from "@/components/toaster";
import type { SocketState, TypingUser } from "@/types/store";
import { useChatStore } from "@/stores/use-chat-store";

const baseURL = import.meta.env.VITE_SOCKET_URL;

export const useSocketStore = create<SocketState>((set, get) => ({
  socket: null,
  onlineUsers: [],
  typingUsers: {},

  connectSocket: () => {
    const accessToken = useAuthStore.getState().accessToken;
    const existingSocket = get().socket;

    if (existingSocket) return;

    const socket: Socket = io(baseURL, {
      auth: { token: accessToken },
      transports: ["websocket"],
    });

    set({ socket });

    // online user
    socket.on("online-users", (userIds) => {
      set({ onlineUsers: userIds });
    });

    // new message
    socket.on("new-message", ({ message, conversation, unreadCounts }) => {
      const chatStore = useChatStore.getState();
      const activeConversationId = chatStore.activeConversationId;
      const currentConversation = chatStore.conversations.find(
        (c) => c._id === conversation._id,
      );
      const hiddenConversation = chatStore.hiddenConversations.find(
        (c) => c._id === conversation._id,
      );

      chatStore.addMessage(message);

      const lastMessage = {
        _id: conversation.lastMessage._id,
        content: conversation.lastMessage.content,
        createdAt: conversation.lastMessage.createdAt,
        sender: {
          _id: conversation.lastMessage.senderId,
          displayName: "",
          avatarUrl: null,
        },
      };

      const updatedConversation = {
        ...conversation,
        lastMessage,
        unreadCounts,
      };

      if (activeConversationId === message.conversationId) {
        chatStore.markAsSeen();
      }

      if (currentConversation) {
        chatStore.updateConversation(updatedConversation);
      } else if (hiddenConversation) {
        chatStore.unhideConversationLocal({
          ...hiddenConversation,
          ...updatedConversation,
        });
      }

      if (activeConversationId !== message.conversationId) {
        const sender = currentConversation?.participants.find(
          (p) => p._id === message.senderId,
        );
        const chatName =
          currentConversation?.type === "group"
            ? currentConversation.group?.name
            : (sender?.displayName ??
              currentConversation?.group?.name ??
              "New message");

        const preview = message.content
          ? message.content
          : message.imageUrl
            ? "📷 Image"
            : "New message";

        toastVariants.info(chatName, preview);
      }
    });

    // read message
    socket.on("read-message", ({ conversation, lastMessage }) => {
      const updated = {
        ...conversation,
        lastMessage,
      };

      useChatStore.getState().updateConversation(updated);
    });

    socket.on(
      "message-recalled",
      ({ message, conversation: updatedConversation }) => {
        useChatStore
          .getState()
          .markMessageRecalled(
            message._id,
            message.conversationId,
            updatedConversation,
          );
        // toastVariants.info(
        //   "Tin nhắn đã được thu hồi",
        //   "Một tin nhắn trong trò chuyện đã bị thu hồi.",
        // );
      },
    );

    socket.on("group-member-left", ({ conversation, user: leftUser }) => {
      useChatStore.getState().updateConversation(conversation);
      const currentUser = useAuthStore.getState().user;

      const showToastForUser =
        leftUser._id.toString() !== currentUser?._id.toString();

      if (showToastForUser) {
        toastVariants.info(
          "Member leaved",
          `${leftUser.displayName} has leaved`,
        );
      }
    });

    socket.on("new-conversation", (conversation) => {
      useChatStore.getState().addConvo(conversation);

      socket.emit("join-conversation", conversation._id);
    });

    // typing indicators
    socket.on(
      "user-typing",
      ({
        conversationId,
        userId,
        displayName,
      }: {
        conversationId: string;
        userId: string;
        displayName: string;
      }) => {
        set((state) => {
          const current = state.typingUsers[conversationId] ?? [];
          if (current.some((u: TypingUser) => u.userId === userId))
            return state;

          return {
            typingUsers: {
              ...state.typingUsers,
              [conversationId]: [...current, { userId, displayName }],
            },
          };
        });
      },
    );

    socket.on(
      "user-stop-typing",
      ({
        conversationId,
        userId,
      }: {
        conversationId: string;
        userId: string;
      }) => {
        set((state) => {
          const current = state.typingUsers[conversationId] ?? [];
          return {
            typingUsers: {
              ...state.typingUsers,
              [conversationId]: current.filter(
                (u: TypingUser) => u.userId !== userId,
              ),
            },
          };
        });
      },
    );
  },

  disConnectSocket: () => {
    const socket = get().socket;
    if (socket) {
      socket.disconnect();
      set({ socket: null, typingUsers: {} });
    }
  },

  emitTypingStart: (conversationId) => {
    const socket = get().socket;
    if (socket) {
      socket.emit("typing-start", { conversationId });
    }
  },

  emitTypingStop: (conversationId) => {
    const socket = get().socket;
    if (socket) {
      socket.emit("typing-stop", { conversationId });
    }
  },
}));
