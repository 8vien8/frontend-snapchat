import { cn, formatMessageTime } from "@/lib/utils";
import type { Conversation, Message, Participant } from "@/types/chat";
import UserAvatar from "@/components/chats/user-avatar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/stores/use-auth.store";
import { useChatStore } from "@/stores/use-chat-store";
import { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Loader2, RotateCcw, RotateCw } from "lucide-react";

interface MessageItemProps {
  messages: Message[];
  message: Message;
  index: number;
  selectedConvo: Conversation;
  lastMessageStatus: "delivered" | "seen";
  onRetry?: (message: Message) => void;
}

const MessageItem = ({
  messages,
  message,
  index,
  lastMessageStatus,
  selectedConvo,
  onRetry,
}: MessageItemProps) => {
  const { user } = useAuthStore();
  const [isImageOpen, setIsImageOpen] = useState(false);
  const prev = messages[index - 1];

  const isShowTime =
    index === 0 ||
    new Date(message.createdAt).getTime() -
      new Date(prev?.createdAt || 0).getTime() >
      300000; // 5mins

  const isGroupBreak = index === 0 || isShowTime;

  const participant = selectedConvo.participants.find(
    (p: Participant) => p._id.toString() === message.senderId.toString(),
  );

  const isSending = message.status === "sending";
  const isFailed = message.status === "failed";
  const isPending = isSending || isFailed;
  const { recallMessage } = useChatStore();

  const handleRecall = async (mode: "me" | "everyone") => {
    try {
      await recallMessage(message._id, mode);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <>
      {/* Time */}
      {isShowTime && (
        <span className="text-xs text-muted-foreground px-1 text-center mt-3">
          {formatMessageTime(new Date(message.createdAt))}
        </span>
      )}
      <div
        className={cn(
          "flex gap-2 mt-1.5",
          message.isOwn ? "justify-end" : "justify-start",
        )}
      >
        {/* Avatar*/}
        {!message.isOwn && (
          <div className="w-8">
            {isGroupBreak && (
              <UserAvatar
                type="chat"
                avatarUrl={participant?.avatarUrl ?? undefined}
                name={participant?.displayName ?? "Snap"}
              />
            )}
          </div>
        )}
        {/* Messages */}
        <div
          className={cn(
            "max-w-xs lg:max-w-md space-y-2 flex flex-col",
            message.isOwn ? "items-end" : "items-start",
          )}
        >
          {message.recalled ? (
            <Card className="p-2 border rounded-sm chat-bubble-received">
              <p className="text-sm text-muted-foreground italic">
                Message recalled
              </p>
            </Card>
          ) : (
            <>
              {/* Image */}
              {message.imageUrl && (
                <div className="group flex items-center gap-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        className="opacity-0 group-hover:opacity-100 transition-smooth rounded-full p-1 text-muted-foreground hover:bg-primary/10"
                      >
                        <RotateCcw className="size-4" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="rounded-sm">
                      <DropdownMenuItem onSelect={() => handleRecall("me")}>
                        Recall for me
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onSelect={() => handleRecall("everyone")}
                      >
                        Recall for All
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <img
                    src={message.imageUrl}
                    alt="Shared image"
                    className={cn(
                      "max-w-full max-h-16 md:max-h-20 object-cover rounded-sm cursor-pointer hover:opacity-90 transition-opacity",
                      isSending && "opacity-60",
                    )}
                    onClick={() => setIsImageOpen(true)}
                  />
                </div>
              )}
              {/* Text content */}
              {message.content && (
                <div className="group flex items-center gap-2">
                  {message.isOwn && !message.recalled && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          type="button"
                          className="opacity-0 group-hover:opacity-100 transition-smooth rounded-full p-1 text-muted-foreground hover:bg-primary/10"
                        >
                          <RotateCcw className="size-4" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="rounded-sm">
                        <DropdownMenuItem onSelect={() => handleRecall("me")}>
                          Recall for me
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onSelect={() => handleRecall("everyone")}
                        >
                          Recall for All
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                  <Card
                    className={cn(
                      "p-1 border rounded-sm overflow-hidden transition-opacity",
                      message.isOwn
                        ? "chat-bulbble-sent "
                        : " chat-bubble-received ",
                      isSending && "opacity-60",
                      isFailed && "border-destructive/50",
                    )}
                  >
                    <p className={cn("text-sm leading-relaxed wrap-anywhere")}>
                      {message.content}
                    </p>
                  </Card>
                </div>
              )}
            </>
          )}

          {/* Sending / failed status for optimistic messages */}
          {message.isOwn && isSending && (
            <div className="flex items-center gap-1 text-[10px] text-muted-foreground px-1 animate-fade-in">
              <Loader2 className="size-3 animate-spin" />
              <span>Sending...</span>
            </div>
          )}
          {message.isOwn && isFailed && (
            <button
              type="button"
              onClick={() => onRetry?.(message)}
              className="flex items-center gap-1 text-[10px] text-destructive px-1 hover:underline animate-fade-in"
            >
              <RotateCw className="size-3" />
              <span>Failed · Retry</span>
            </button>
          )}

          {/* message status (delivered/seen) - only for confirmed messages */}
          {!isPending && message._id === selectedConvo.lastMessage?._id && (
            <div className="flex flex-col items-end mt-1">
              {selectedConvo.type === "direct"
                ? message.isOwn && (
                    <Badge
                      variant="outline"
                      className={cn(
                        "text-xs px-1 py-0.5 border-none animate-fade-in",
                        lastMessageStatus === "seen"
                          ? "bg-primary/20 text-primary"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      {lastMessageStatus === "seen" ? "Seen" : "Delivered"}
                    </Badge>
                  )
                : (() => {
                    const seenByOthers = (selectedConvo.seenBy || []).filter(
                      (u) => u._id !== message.senderId && u._id !== user?._id,
                    );
                    if (seenByOthers.length > 0) {
                      return (
                        <div className="flex items-center gap-1 mt-0.5 pr-1 animate-fade-in">
                          <div className="flex -space-x-1.5">
                            {seenByOthers.slice(0, 5).map((u) => (
                              <div key={u._id} title={u.displayName || "User"}>
                                <UserAvatar
                                  type="seen"
                                  name={u.displayName || "User"}
                                  avatarUrl={u.avatarUrl ?? undefined}
                                  className="border border-background hover:scale-110 transition-transform duration-200"
                                />
                              </div>
                            ))}
                          </div>
                          <span className="text-[10px] text-muted-foreground ml-1 font-medium select-none">
                            {seenByOthers.length} seen
                          </span>
                        </div>
                      );
                    }
                    return message.isOwn ? (
                      <Badge
                        variant="outline"
                        className="text-xs px-1 py-0.5 border-none bg-muted text-muted-foreground animate-fade-in"
                      >
                        Delivered
                      </Badge>
                    ) : null;
                  })()}
            </div>
          )}
        </div>
      </div>

      {/* Fullscreen image dialog */}
      {message.imageUrl && (
        <Dialog open={isImageOpen} onOpenChange={setIsImageOpen}>
          <DialogContent className="max-w-3xl p-0 bg-none backdrop-blur-sm border-none">
            <DialogTitle className="sr-only">Image preview</DialogTitle>
            <img
              src={message.imageUrl}
              alt="Full size image"
              className="w-full h-auto max-h-[85vh] object-contain rounded-lg"
            />
          </DialogContent>
        </Dialog>
      )}
    </>
  );
};
export default MessageItem;
