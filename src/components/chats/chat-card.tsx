import { Card } from "@/components/ui/card";
import { cn, formatOnlineTime } from "@/lib/utils";
import { MoreHorizontal } from "lucide-react";

interface ChatCardProps {
  conversationId: string;
  name: string;
  timestamp?: Date;
  isActive: boolean;
  onSelect: (id: string) => void;
  unreadCount?: number;
  leftSection: React.ReactNode;
  subtitle: React.ReactNode;
  action?: React.ReactNode;
}

const ChatCard = ({
  conversationId,
  name,
  timestamp,
  isActive,
  onSelect,
  unreadCount,
  leftSection,
  subtitle,
  action,
}: ChatCardProps) => {
  return (
    <Card
      key={conversationId}
      className={cn(
        "group/chat-card border-none p-3 cursor-pointer transition-smooth hover:bg-primary/20 rounded-md",
        isActive && "ring-2 ring-primary/50 bg-primary/10",
      )}
      onClick={() => onSelect(conversationId)}
    >
      <div className="flex items-center gap-3">
        <div className="relative">{leftSection}</div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h3
              className={cn(
                "font-semibold text-sm truncate",
                unreadCount && unreadCount > 0 && "text-foreground",
              )}
            >
              {name}
            </h3>
            <span className="text-xs text-muted-foreground">
              {timestamp ? formatOnlineTime(timestamp) : ""}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 flex-1 min-w-0">
              {subtitle}
            </div>
            <div className="flex items-center gap-2">
              {action}
              {!action && (
                <MoreHorizontal className="size-4 text-muted-foreground opacity-0 group-hover/chat-card:opacity-100 transition-smooth" />
              )}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};
export default ChatCard;
