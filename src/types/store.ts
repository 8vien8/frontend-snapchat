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

  updateProfile: (formData: FormData) => Promise<void>;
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
  hiddenConversations: Conversation[];
  fetchHiddenConversations: () => Promise<void>;
  hideConversation: (conversationId: string, hidden: boolean) => Promise<void>;
  restoreConversation: (conversationId: string) => Promise<void>;
  leaveConversation: (conversationId: string) => Promise<void>;
  recallMessage: (messageId: string, mode: "me" | "everyone") => Promise<void>;
  markMessageRecalled: (
    messageId: string,
    conversationId: string,
    conversation?: Conversation,
  ) => void;
  unhideConversationLocal: (conversation: Conversation) => void;

  reset: () => void;

  setActiveConversation: (conversationId: string | null) => void;
  fetchConversation: () => Promise<void>;
  fetchMessages: (conversationId?: string) => Promise<void>;
  sendDirectMessages: (
    recipientId: string,
    content: string,
    image?: File,
  ) => Promise<void>;
  sendGroupMessages: (
    conversationId: string,
    content: string,
    image?: File,
  ) => Promise<void>;

  addMessage: (message: Message) => Promise<void>;
  updateConversation: (conversation: Conversation) => void;
  markAsSeen: () => Promise<void>;
  addConvo: (convo: Conversation) => void;
  createConversation: (
    type: "direct" | "group",
    name: string,
    memberIds: string[],
  ) => Promise<Conversation>;

  addOptimisticMessage: (message: Message) => void;
  removeOptimisticMessage: (conversationId: string, tempId: string) => void;
  markOptimisticFailed: (conversationId: string, tempId: string) => void;
}

export interface TypingUser {
  userId: string;
  displayName: string;
}

export interface SocketState {
  socket: Socket | null;
  onlineUsers: string[];
  typingUsers: Record<string, TypingUser[]>;
  connectSocket: () => void;
  disConnectSocket: () => void;
  emitTypingStart: (conversationId: string) => void;
  emitTypingStop: (conversationId: string) => void;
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
