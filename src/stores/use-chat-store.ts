import { toastVariants } from "@/components/toaster";
import { getErrorMessage } from "@/lib/get-error-message";
import { chatService } from "@/services/chat.service";
import type { ChatState } from "@/types/store";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useAuthStore } from "@/stores/use-auth.store";
import type { Conversation, Message } from "@/types/chat";

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      conversations: [],
      hiddenConversations: [],
      messages: {},
      activeConversationId: null,
      convoLoading: false,
      messagesLoading: false,
      loading: false,
      sendingMessage: false,

      setActiveConversation: (id) => set({ activeConversationId: id }),

      reset: () => {
        set({
          conversations: [],
          messages: {},
          activeConversationId: null,
          convoLoading: false,
          messagesLoading: false,
        });
      },
      fetchConversation: async () => {
        try {
          set({ convoLoading: true });
          const { conversations } = await chatService.fetchConversation();

          set({ conversations, convoLoading: false });
        } catch (error) {
          const message = getErrorMessage(error, "Can not fetch conversations");
          toastVariants.error("Conversations fetching failed", message);
          throw error;
        } finally {
          set({ convoLoading: false });
        }
      },
      fetchHiddenConversations: async () => {
        try {
          const { conversations } = await chatService.fetchHiddenConversations();
          set({ hiddenConversations: conversations });
        } catch (error) {
          console.error("Unable to fetch hidden conversations", error);
        }
      },
      hideConversation: async (conversationId, hidden) => {
        try {
          const conversation = await chatService.hideConversation(
            conversationId,
            hidden,
          );

          set((state) => ({
            conversations: hidden
              ? state.conversations.filter((c) => c._id !== conversationId)
              : [conversation, ...state.conversations],
            hiddenConversations: hidden
              ? [conversation, ...state.hiddenConversations.filter(
                  (c) => c._id !== conversationId,
                )]
              : state.hiddenConversations.filter((c) => c._id !== conversationId),
            activeConversationId:
              hidden && state.activeConversationId === conversationId
                ? null
                : state.activeConversationId,
          }));
        } catch (error) {
          console.error("Unable to update conversation visibility", error);
        }
      },
      unhideConversationLocal: (conversation) => {
        set((state) => ({
          conversations: [
            conversation,
            ...state.conversations.filter((c) => c._id !== conversation._id),
          ],
          hiddenConversations: state.hiddenConversations.filter(
            (c) => c._id !== conversation._id,
          ),
        }));
      },
      restoreConversation: async (conversationId) => {
        await get().hideConversation(conversationId, false);
      },
      leaveConversation: async (conversationId) => {
        try {
          const { conversation } = await chatService.leaveGroupConversation(
            conversationId,
          );

          set((state) => ({
            conversations: state.conversations.filter(
              (c) => c._id !== conversationId,
            ),
            hiddenConversations: state.hiddenConversations.filter(
              (c) => c._id !== conversationId,
            ),
            activeConversationId:
              state.activeConversationId === conversationId
                ? null
                : state.activeConversationId,
          }));

          if (!conversation) {
            return;
          }

          toastVariants.info(
            "Left group",
            "You have left the group conversation.",
          );
        } catch (error) {
          console.error("Unable to leave group conversation", error);
        }
      },
      markMessageRecalled: (messageId, conversationId, conversation) => {
        set((state) => {
          const current = state.messages[conversationId];
          const updatedMessages = current
            ? current.items.map((message) =>
                message._id === messageId ? { ...message, recalled: true } : message,
              )
            : undefined;

          return {
            messages: updatedMessages
              ? {
                  ...state.messages,
                  [conversationId]: {
                    ...current,
                    items: updatedMessages,
                  },
                }
              : state.messages,
            conversations: conversation
              ? state.conversations.map((c) =>
                  c._id === conversation._id ? conversation : c,
                )
              : state.conversations,
          };
        });
      },
      recallMessage: async (messageId, mode) => {
        try {
          const { activeConversationId } = get();
          const response = await chatService.recallMessage(messageId, mode);
          const conversation = response.conversation;

          if (!activeConversationId) return;

          if (mode === "me") {
            set((state) => {
              const current = state.messages[activeConversationId];
              if (!current) return state;
              return {
                messages: {
                  ...state.messages,
                  [activeConversationId]: {
                    ...current,
                    items: current.items.filter(
                      (message) => message._id !== messageId,
                    ),
                  },
                },
              };
            });
          } else {
            set((state) => {
              const current = state.messages[activeConversationId];
              if (!current) return state;
              return {
                messages: {
                  ...state.messages,
                  [activeConversationId]: {
                    ...current,
                    items: current.items.map((message) =>
                      message._id === messageId
                        ? { ...message, recalled: true }
                        : message,
                    ),
                  },
                },
                conversations: conversation
                  ? state.conversations.map((c) =>
                      c._id === conversation._id ? conversation : c,
                    )
                  : state.conversations,
              };
            });
          }
        } catch (error) {
          console.error("Unable to recall message", error);
        }
      },
      fetchMessages: async (conversationId) => {
        if (get().messagesLoading) return;
        const { activeConversationId, messages } = get();
        const { user } = useAuthStore.getState();

        const convoId = conversationId ?? activeConversationId;

        if (!convoId) return;

        const currOpenMessage = messages?.[convoId];
        const nextCursor =
          currOpenMessage?.nextCursor === undefined
            ? ""
            : currOpenMessage?.nextCursor;

        if (nextCursor === null) return;

        set({ messagesLoading: true });

        try {
          const { messages: fetchedMess, cursor } =
            await chatService.fetchMessages(convoId, nextCursor);

          const processed = fetchedMess.map((message: Message) => ({
            ...message,
            isOwn: message.senderId === user?._id,
          }));

          set((state) => {
            const prev = state.messages[convoId]?.items ?? [];
            const merged =
              prev.length > 0 ? [...processed, ...prev] : processed;
            return {
              messages: {
                ...state.messages,
                [convoId]: {
                  items: merged,
                  hasMore: !!cursor,
                  nextCursor: cursor ?? null,
                },
              },
            };
          });
        } catch (error) {
          console.error(error);
        } finally {
          set({ messagesLoading: false });
        }
      },
      sendDirectMessages: async (recipientId, content, image) => {
        const { activeConversationId } = get();
        const { user } = useAuthStore.getState();

        if (!activeConversationId || !user) return;

        const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2)}`;
        const optimisticMsg: Message = {
          _id: tempId,
          conversationId: activeConversationId,
          senderId: user._id,
          content,
          isOwn: true,
          status: "sending",
          createdAt: new Date().toISOString(),
          // thêm các field bắt buộc khác của Message nếu có (vd imageUrl, type...)
        } as Message;

        get().addOptimisticMessage(optimisticMsg);

        try {
          await chatService.sendDirectMessage(
            recipientId,
            content,
            image,
            activeConversationId,
          );

          // Tin nhắn thật sẽ được thêm qua socket -> addMessage.
          // Xoá bản tạm ngay khi gửi thành công để tránh trùng lặp hiển thị.
          get().removeOptimisticMessage(activeConversationId, tempId);

          set((state) => ({
            conversations: state.conversations.map((convo) =>
              convo._id === activeConversationId
                ? { ...convo, seenBy: [] }
                : convo,
            ),
          }));
        } catch (error) {
          console.error(error);
          get().markOptimisticFailed(activeConversationId, tempId);
        }
      },
      sendGroupMessages: async (conversationId, content, image) => {
        const { user } = useAuthStore.getState();
        if (!user) return;

        const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2)}`;
        const optimisticMsg: Message = {
          _id: tempId,
          conversationId,
          senderId: user._id,
          content,
          isOwn: true,
          status: "sending",
          createdAt: new Date().toISOString(),
        } as Message;

        get().addOptimisticMessage(optimisticMsg);

        try {
          await chatService.sendGroupMessage(conversationId, content, image);

          get().removeOptimisticMessage(conversationId, tempId);

          set((state) => ({
            conversations: state.conversations.map((convo: Conversation) =>
              convo._id === conversationId ? { ...convo, seenBy: [] } : convo,
            ),
          }));
        } catch (error) {
          console.error(error);
          get().markOptimisticFailed(conversationId, tempId);
        }
      },

      addMessage: async (message) => {
        try {
          const { user } = useAuthStore.getState();
          const { fetchMessages } = get();

          message.isOwn = message.senderId === user?._id;

          const convoId = message.conversationId;

          let prevItem = get().messages[convoId]?.items ?? [];

          if (prevItem.length === 0) {
            await fetchMessages(message.conversationId);
            prevItem = get().messages[convoId]?.items;
          } // ensure always put lated message into the end of list

          set((state) => {
            if (prevItem.some((m) => m._id === message._id)) {
              return state;
            }

            return {
              messages: {
                ...state.messages,
                [convoId]: {
                  items: [...prevItem, message],
                  hasMore: state.messages[convoId].hasMore,
                  nextCursor: state.messages[convoId].nextCursor ?? undefined,
                },
              },
            };
          });
        } catch (error) {
          console.error("Error when add message", error);
        }
      },

      updateConversation: (conversation) => {
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c._id === conversation._id ? { ...c, ...conversation } : c,
          ),
        }));
      },

      markAsSeen: async () => {
        try {
          const { user } = useAuthStore.getState();
          const { activeConversationId, conversations } = get();

          if (!activeConversationId || !user) return;

          const currConvo = conversations.find(
            (c) => c._id === activeConversationId,
          );

          if (!currConvo) return;

          if ((currConvo.unreadCounts?.[user._id] ?? 0) === 0) return;

          await chatService.markAsSeen(activeConversationId);

          set((state) => ({
            conversations: state.conversations.map((c) =>
              c._id === activeConversationId && c.lastMessage
                ? {
                    ...c,
                    unreadCounts: {
                      ...c.unreadCounts,
                      [user._id]: 0,
                    },
                    seenBy: c.seenBy.some((u) => u._id === user._id)
                      ? c.seenBy
                      : [
                          ...c.seenBy,
                          {
                            _id: user._id,
                            displayName: user.displayName,
                            avatarUrl: user.avatarUrl,
                          },
                        ],
                  }
                : c,
            ),
          }));
        } catch (error) {
          console.error("Can not mark as seen message", error);
        }
      },

      addConvo: (conversation) => {
        set((state) => {
          const exists = state.conversations.some(
            (c) => c._id === conversation._id,
          );

          if (exists) {
            return state;
          }

          return {
            conversations: [conversation, ...state.conversations],
          };
        });
      },

      createConversation: async (type, name, memberIds) => {
        try {
          set({
            loading: true,
          });

          const conversation = await chatService.createConversation(
            type,
            name,
            memberIds,
          );

          get().addConvo(conversation);

          return conversation;
        } catch (error) {
          console.error(error);
          throw error;
        } finally {
          set({
            loading: false,
          });
        }
      },

      addOptimisticMessage: (message) => {
        const convoId = message.conversationId;
        set((state) => {
          const curr = state.messages[convoId];
          return {
            messages: {
              ...state.messages,
              [convoId]: {
                items: [...(curr?.items ?? []), message],
                hasMore: curr?.hasMore ?? false,
                nextCursor: curr?.nextCursor ?? null,
              },
            },
          };
        });
      },

      removeOptimisticMessage: (conversationId, tempId) => {
        set((state) => {
          const curr = state.messages[conversationId];
          if (!curr) return state;
          return {
            messages: {
              ...state.messages,
              [conversationId]: {
                ...curr,
                items: curr.items.filter((m) => m._id !== tempId),
              },
            },
          };
        });
      },

      markOptimisticFailed: (conversationId, tempId) => {
        set((state) => {
          const curr = state.messages[conversationId];
          if (!curr) return state;
          return {
            messages: {
              ...state.messages,
              [conversationId]: {
                ...curr,
                items: curr.items.map((m) =>
                  m._id === tempId ? { ...m, status: "failed" } : m,
                ),
              },
            },
          };
        });
      },
    }),

    {
      name: "chat-storage",
      partialize: (state) => ({
        conversations: state.conversations,
      }),
    },
  ),
);
