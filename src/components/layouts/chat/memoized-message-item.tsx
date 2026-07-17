import { memo } from "react";
import MessageItem from "@/components/chats/message-item";

/**
 * memo hoá MessageItem: so sánh theo "danh tính" tin nhắn (id chính nó +
 * id tin trước/sau) thay vì index tuyệt đối, để khi prepend tin cũ vào
 * đầu mảng (làm index các tin cũ hơn bị dịch) thì các item đã render
 * trước đó KHÔNG bị re-render.
 */
const MemoizedMessageItem = memo(MessageItem, (prev, next) => {
  if (prev.message._id !== next.message._id) return false;
  if (prev.message.status !== next.message.status) return false;
  if (prev.lastMessageStatus !== next.lastMessageStatus) return false;
  if (prev.selectedConvo._id !== next.selectedConvo._id) return false;
  if (prev.selectedConvo.seenBy !== next.selectedConvo.seenBy) return false;

  const prevBefore = prev.messages[prev.index - 1]?._id;
  const nextBefore = next.messages[next.index - 1]?._id;
  if (prevBefore !== nextBefore) return false;

  const prevAfter = prev.messages[prev.index + 1]?._id;
  const nextAfter = next.messages[next.index + 1]?._id;
  if (prevAfter !== nextAfter) return false;

  return true;
});

export default MemoizedMessageItem;
