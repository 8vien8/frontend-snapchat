import type { Friend, FriendRequest, User } from "@/types/user";
import type { SignInPayload, SignUpPayload } from "@/services/auth.service";
import type { Conversation, Message } from "@/types/chat";
import type { Socket } from "socket.io-client";

export interface AuthState {
  accessToken: string | null;
  user: User | null;
  isLoading: boolean;

  signUp: (payload: SignUpPayload) => Promise<void>;

  signIn: (payload: SignInPayload) => Promise<void>;

  setAccessToken: (accessToken: string | null) => void;

  clearState: () => void;

  logOut: () => Promise<void>;

  getMe: () => Promise<void>;

  refreshAccessToken: () => Promise<string | null>;

  initializeAuth: () => Promise<void>;
}

export interface ChatState {
  conversations: Conversation[];
  messages: Record<
    string,
    {
      items: Message[];
      hasMore: boolean;
      nextCursor?: string | null;
    }
  >;

  activeConversationId: string | null;
  convoLoading: boolean;
  messagesLoading: boolean;
  loading: boolean;
  reset: () => void;

  setActiveConversation: (conversationId: string | null) => void;
  fetchConversation: () => Promise<void>;
  fetchMessages: (conversationId?: string) => Promise<void>;
  sendDirectMessages: (
    recipientId: string,
    content: string,
    imageUrl?: string,
  ) => Promise<void>;
  sendGroupMessages: (
    conversationId: string,
    content: string,
    imageUrl?: string,
  ) => Promise<void>;

  addMessage: (message: Message) => Promise<void>;
  updateConversation: (conversation: Conversation) => void;
  markAsSeen: () => Promise<void>;
  addConvo: (convo: Conversation) => void;
  createConversation: (
    type: "direct" | "group",
    name: string,
    memberIds: string[],
  ) => Promise<void>;
}

export interface SocketState {
  socket: Socket | null;
  onlineUsers: string[];
  connectSocket: () => void;
  disConnectSocket: () => void;
}

export interface FriendState {
  friends: Friend[];
  loading: boolean;
  receivedList: FriendRequest[];
  sentList: FriendRequest[];
  searchByUserName: (userName: string) => Promise<User | null>;
  addFriend: (to: string, message: string) => Promise<string>;
  getAllFriendRequest: () => Promise<void>;
  acceptRequest: (requestId: string) => Promise<void>;
  declineRequest: (requestId: string) => Promise<void>;
  getFriendList: () => Promise<void>;
}
