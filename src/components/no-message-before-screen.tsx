import { Sparkles, MessageCircleMore, Lock } from "lucide-react";
import type { Conversation, Participant } from "@/types/chat";
import UserAvatar from "@/components/chats/user-avatar";
import GroupAvatar from "@/components/chats/group/group-avatar";

interface NoChatBeforeScreenProps {
  conversation: Conversation;
  partner: Participant;
}

const starters = [
  "👋 Say hello!",
  "😊 How's your day going?",
  "🚀 What are you working on lately?",
  "🎉 Share something exciting today.",
];

const NoChatBeforeScreen = ({
  conversation,
  partner,
}: NoChatBeforeScreenProps) => {
  const isDirect = conversation.type === "direct";

  return (
    <div className="bg-gradient-chat flex h-full items-center justify-center px-6">
      <div className="w-full max-w-xl text-center">
        {/* Avatar */}
        <div className="relative mx-auto mb-6 flex justify-center">
          <div className="absolute size-36 rounded-full bg-primary/15 blur-3xl" />

          <div className="relative">
            {isDirect && partner ? (
              <UserAvatar
                avatarUrl={partner.avatarUrl ?? undefined}
                name={partner.displayName}
                type="profile"
              />
            ) : (
              <GroupAvatar
                participants={conversation.participants}
                type="profile"
              />
            )}
          </div>
        </div>

        {/* Title */}
        <h1 className="text-3xl font-bold tracking-tight">
          {isDirect
            ? `Start chatting with ${partner?.displayName}`
            : conversation.group?.name}
        </h1>

        {/* Description */}
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">
          {isDirect ? (
            <>
              This is the beginning of your conversation with{" "}
              <span className="font-semibold text-primary">
                {partner?.displayName}
              </span>
              .
            </>
          ) : (
            <>
              This group doesn't have any messages yet.
              <br />
              Be the first one to start the conversation.
            </>
          )}
        </p>

        {/* Privacy */}
        <div className="mt-5 inline-flex items-center gap-2 rounded-full border bg-card/60 px-4 py-2 text-xs text-muted-foreground backdrop-blur-md">
          <Lock className="size-3.5" />
          Messages are end-to-end encrypted
        </div>

        {/* Conversation starters */}
        <div className="mt-10">
          <div className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-primary">
            <Sparkles className="size-4" />
            Conversation starters
          </div>

          <div className="grid gap-3">
            {starters.map((starter) => (
              <div
                key={starter}
                className="rounded-lg border bg-card/50 px-4 py-3 text-left transition-all hover:border-primary/40 hover:bg-primary/5"
              >
                <div className="flex items-center gap-3">
                  <MessageCircleMore className="size-4 text-primary" />
                  <span>{starter}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NoChatBeforeScreen;
