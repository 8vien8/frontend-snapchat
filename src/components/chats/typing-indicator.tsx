import { useSocketStore } from "@/stores/use-socket-store";
import { AnimatePresence, motion } from "motion/react";
import { useMemo } from "react";

interface TypingIndicatorProps {
  conversationId: string | null;
}

const EMPTY_ARRAY: never[] = [];

const TypingIndicator = ({ conversationId }: TypingIndicatorProps) => {
  const allTypingUsers = useSocketStore((state) => state.typingUsers);

  const typingUsers = useMemo(
    () => allTypingUsers[conversationId ?? ""] ?? EMPTY_ARRAY,
    [allTypingUsers, conversationId],
  );

  if (typingUsers.length === 0) return null;

  const label =
    typingUsers.length === 1
      ? `${typingUsers[0].displayName} is typing`
      : `${typingUsers[0].displayName} and ${typingUsers.length - 1} other${typingUsers.length > 2 ? "s" : ""} are typing`;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 6 }}
        transition={{ duration: 0.2 }}
        className="flex items-center gap-1.5 px-4 py-1 text-xs text-muted-foreground select-none"
      >
        <BouncingDots />
        <span className="font-medium">{label}</span>
      </motion.div>
    </AnimatePresence>
  );
};

const BouncingDots = () => {
  return (
    <span className="inline-flex items-center gap-[2px]">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="inline-block size-1.5 rounded-full bg-primary"
          animate={{
            y: [0, -4, 0],
          }}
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
};

export default TypingIndicator;
