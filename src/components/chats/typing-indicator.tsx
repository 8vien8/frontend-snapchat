import { AnimatePresence, motion } from "motion/react";
import { useMemo } from "react";

import UserAvatar from "@/components/chats/user-avatar";
import { useChatStore } from "@/stores/use-chat-store";
import { useSocketStore } from "@/stores/use-socket-store";

interface TypingIndicatorProps {
  conversationId: string | null;
}

const EMPTY_ARRAY: never[] = [];

const TypingIndicator = ({ conversationId }: TypingIndicatorProps) => {
  const typingUsers = useSocketStore(
    (state) => state.typingUsers[conversationId ?? ""] ?? EMPTY_ARRAY,
  );

  const conversations = useChatStore((state) => state.conversations);

  const participants = useMemo(() => {
    return (
      conversations.find((c) => c._id === conversationId)?.participants ?? []
    );
  }, [conversations, conversationId]);

  const typingUsersWithAvatar = useMemo(() => {
    return typingUsers.map((typingUser) => {
      const participant = participants.find((p) => p._id === typingUser.userId);

      return {
        ...typingUser,
        avatarUrl: participant?.avatarUrl,
      };
    });
  }, [typingUsers, participants]);

  const label = useMemo(() => {
    if (typingUsers.length === 0) return "";

    if (typingUsers.length === 1) {
      return `${typingUsers[0].displayName} is typing`;
    }

    return `${typingUsers[0].displayName} and ${
      typingUsers.length - 1
    } other${typingUsers.length > 2 ? "s" : ""} are typing`;
  }, [typingUsers]);

  return (
    <AnimatePresence mode="wait">
      {typingUsers.length > 0 && (
        <motion.div
          key="typing"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 6 }}
          transition={{ duration: 0.2 }}
          className="flex items-center gap-2 px-4 py-0.5 text-xs text-muted-foreground"
        >
          <TypingAvatarGroup users={typingUsersWithAvatar} />

          <div className="flex items-center gap-1.5">
            <span className="font-medium">{label}</span>
            <BouncingDots />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface TypingAvatar {
  userId: string;
  displayName: string;
  avatarUrl?: string | null;
}

interface AvatarGroupProps {
  users: TypingAvatar[];
}

const TypingAvatarGroup = ({ users }: AvatarGroupProps) => {
  return (
    <div className="flex -space-x-2">
      {users.slice(0, 3).map((user) => (
        <div key={user.userId} className="rounded-full ring-2 ring-background">
          <UserAvatar
            type="sidebar"
            avatarUrl={user.avatarUrl ?? undefined}
            name={user.displayName}
            className="size-6"
          />
        </div>
      ))}
    </div>
  );
};

const BouncingDots = () => (
  <span className="inline-flex items-center gap-[2px]">
    {[0, 1, 2].map((i) => (
      <motion.span
        key={i}
        className="size-1.5 rounded-full bg-primary"
        animate={{ y: [0, -4, 0] }}
        transition={{
          duration: 0.6,
          repeat: Infinity,
          delay: i * 0.15,
          ease: "easeInOut",
        }}
      />
    ))}
  </span>
);

export default TypingIndicator;
