import { create } from "zustand";
import { io, type Socket } from "socket.io-client";
import { useAuthStore } from "@/stores/use-auth.store";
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
      useChatStore.getState().addMessage(message);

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

      if (
        useChatStore.getState().activeConversationId === message.conversationId
      ) {
        useChatStore.getState().markAsSeen();
      }

      useChatStore.getState().updateConversation(updatedConversation);
    });

    // read message
    socket.on("read-message", ({ conversation, lastMessage }) => {
      const updated = {
        ...conversation,
        lastMessage,
      };

      useChatStore.getState().updateConversation(updated);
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
