import api from "@/lib/axios";
import { type Message, type ConversationResponse } from "@/types/chat";

interface FetchMessagesProps {
  messages: Message[];
  cursor?: string;
}

const pageLimit = 10;

export const chatService = {
  async fetchConversation(): Promise<ConversationResponse> {
    const res = await api.get("/conversations");
    return res.data;
  },

  async fetchMessages(id: string, cursor: string): Promise<FetchMessagesProps> {
    const res = await api.get(
      `/conversations/${id}/messages?limit=${pageLimit}&cursor=${cursor}`,
    );
    return { messages: res.data.messages, cursor: res.data.nextCursor };
  },

  async sendDirectMessage(
    recipientId: string,
    content: string,
    image?: File,
    conversationId?: string,
  ) {
    const formData = new FormData();
    formData.append("recipientId", recipientId);
    if (content) formData.append("content", content);
    if (image) formData.append("image", image);
    if (conversationId) formData.append("conversationId", conversationId);

    const res = await api.post("/message/direct", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data.message;
  },

  async sendGroupMessage(
    conversationId: string,
    content: string,
    image?: File,
  ) {
    const formData = new FormData();
    formData.append("conversationId", conversationId);
    if (content) formData.append("content", content);
    if (image) formData.append("image", image);

    const res = await api.post("/message/group", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data.message;
  },

  async markAsSeen(conversationId: string) {
    const res = await api.patch(`conversations/${conversationId}/seen`);
    return res.data;
  },

  async hideConversation(conversationId: string, hidden: boolean) {
    const res = await api.patch(`conversations/${conversationId}/hidden`, {
      hidden,
    });
    return res.data.conversation;
  },

  async leaveGroupConversation(conversationId: string) {
    const res = await api.patch(`conversations/${conversationId}/leave`);
    return res.data;
  },

  async recallMessage(messageId: string, mode: "me" | "everyone") {
    const res = await api.patch(`message/${messageId}/recall`, { mode });
    return res.data;
  },

  async fetchHiddenConversations(): Promise<ConversationResponse> {
    const res = await api.get(`/conversations?hidden=true`);
    return res.data;
  },

  async createConversation(
    type: "direct" | "group",
    name: string,
    memberIds: string[],
  ) {
    const res = await api.post("/conversations", { type, name, memberIds });
    return res.data.conversation;
  },
};
