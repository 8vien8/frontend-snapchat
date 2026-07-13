import { SidebarInset } from "@/components/ui/sidebar";
import { MessageCircleMore, Sparkles, Users } from "lucide-react";
import { ChatWindowHeader } from "@/components/layouts/chat-screen-layout";

const WelComeScreen = () => {
  return (
    <SidebarInset>
      <ChatWindowHeader />
      <div className="flex h-full items-center justify-center px-6 bg-gradient-chat">
        <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-border/60 bg-card/70 p-6 md:p-10 shadow-xl backdrop-blur-xl">
          {/* Background glow */}
          <div className="absolute inset-0 bg-linear-to-br from-primary/10 via-transparent to-cyan-500/5" />
          <div className="absolute -top-24 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" />

          <div className="relative flex flex-col items-center text-center">
            {/* Icon */}
            <div className="mb-6 flex size-20 items-center justify-center rounded-full bg-primary/10 text-primary ring-8 ring-primary/5">
              <MessageCircleMore className="size-10" />
            </div>

            {/* Title */}
            <h2 className="text-2xl font-bold tracking-tight">
              Welcome to your chats
            </h2>

            {/* Description */}
            <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
              Select a conversation from the sidebar or start a new one to begin
              chatting with your friends.
            </p>

            {/* Tips */}
            <div className="mt-8 grid w-full gap-3">
              <div className="flex items-center gap-3 rounded-lg border bg-secondary/40 px-4 py-3">
                <Users className="size-5 text-primary" />
                <div className="text-left">
                  <p className="text-sm font-medium">Create a group</p>
                  <p className="text-xs text-muted-foreground">
                    Invite multiple friends into one conversation.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-lg border bg-secondary/40 px-4 py-3">
                <Sparkles className="size-5 text-primary" />
                <div className="text-left">
                  <p className="text-sm font-medium">Start a new chat</p>
                  <p className="text-xs text-muted-foreground">
                    Search for a friend and send your first message.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SidebarInset>
  );
};
export default WelComeScreen;
