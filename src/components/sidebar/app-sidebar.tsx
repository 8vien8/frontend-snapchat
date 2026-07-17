"use client";

import * as React from "react";

// import { NavMain } from "@/components/sidebar/nav-main";
// import { NavProjects } from "@/components/sidebar/nav-projects";
// import { NavSecondary } from "@/components/sidebar/nav-secondary";
import { NavUser } from "@/components/sidebar/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

import { BrandName } from "@/components/ui/brand-name";
import { ThemeToggle } from "@/components/theme-toggle";
import DirectMessageList from "@/components/chats/direct/direct-message-list";
import GroupMessageList from "@/components/chats/group/group-message-list";
import CreateGroupChat from "@/components/chats/modal/create-group-chat-modal";
import CreateNewChat from "@/components/chats/modal/create-new-chat-modal";
import AddFriendModal from "@/components/chats/modal/add-friend-modal";
import { Separator } from "@/components/ui/separator";
import { useAuthStore } from "@/stores/use-auth.store";
import { useChatStore } from "@/stores/use-chat-store";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { user } = useAuthStore();
  const {
    hiddenConversations,
    fetchHiddenConversations,
    setActiveConversation,
    fetchMessages,
    restoreConversation,
  } = useChatStore();

  React.useEffect(() => {
    void fetchHiddenConversations();
  }, [fetchHiddenConversations]);

  const handleSelectHiddenConversation = async (conversationId: string) => {
    setActiveConversation(conversationId);
    await fetchMessages(conversationId);
  };

  const handleRestoreConversation = async (conversationId: string) => {
    await restoreConversation(conversationId);
    setActiveConversation(conversationId);
  };

  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="xl" asChild className="transition-smooth">
              <a href="#">
                <div className="p-0.5 flex aspect-square size-10 items-center justify-center rounded-sm bg-sidebar-primary text-sidebar-primary-foreground shadow shadow-primary">
                  <img src="icons.svg" alt="logo" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">
                    <BrandName className="text-lg" />
                  </span>
                  <span className="truncate text-xs capitalize">
                    Connect cats
                  </span>
                </div>
                <ThemeToggle />
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {/* New chat */}
        <SidebarGroup>
          <SidebarGroupContent>
            <CreateNewChat />
          </SidebarGroupContent>
        </SidebarGroup>
        <Separator />
        {/* Direct chat */}
        <SidebarGroup>
          <SidebarGroupLabel className="uppercase">Friends</SidebarGroupLabel>
          <SidebarGroupAction
            title="Find friend"
            className="cursor-pointer rounded-xs hover:bg-transparent"
          >
            <AddFriendModal />
          </SidebarGroupAction>
          <SidebarGroupContent>
            <DirectMessageList />
          </SidebarGroupContent>
        </SidebarGroup>
        <Separator />
        {/* Group chat */}
        <SidebarGroup>
          <SidebarGroupLabel className="uppercase"> Group</SidebarGroupLabel>
          <SidebarGroupAction
            title="Create Group"
            className="cursor-pointer rounded-xs hover:bg-transparent"
          >
            <CreateGroupChat />
          </SidebarGroupAction>
          <SidebarGroupContent>
            <GroupMessageList />
          </SidebarGroupContent>
        </SidebarGroup>

        {hiddenConversations.length > 0 && (
          <>
            <Separator />
            <SidebarGroup>
              <SidebarGroupLabel className="uppercase">
                Hidden
              </SidebarGroupLabel>
              <SidebarGroupContent>
                {hiddenConversations.map((conversation) => {
                  const name =
                    conversation.type === "direct"
                      ? (conversation.participants.find(
                          (participant) => participant._id !== user?._id,
                        )?.displayName ?? "Unknown")
                      : (conversation.group?.name ?? "Hidden group");

                  const preview =
                    conversation.lastMessage?.content ??
                    (conversation.lastMessage?.content === null
                      ? "📷 Hình ảnh"
                      : "No messages yet");

                  return (
                    <div key={conversation._id} className="mb-2">
                      <div
                        className="flex w-full justify-between rounded-sm border border-input/70 bg-background px-3 py-2 shadow-sm hover:border-primary/70 cursor-pointer"
                        onClick={() =>
                          handleSelectHiddenConversation(conversation._id)
                        }
                      >
                        <div className="flex flex-col items-start gap-1 min-w-0">
                          <span className="truncate font-semibold">{name}</span>
                          <span className="text-xs text-muted-foreground truncate">
                            {preview}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="rounded-md border border-primary/20 bg-primary/5 px-3 py-1 text-xs text-primary hover:bg-primary/10"
                          onClick={(event) => {
                            event.stopPropagation();
                            void handleRestoreConversation(conversation._id);
                          }}
                        >
                          Restore
                        </button>
                      </div>
                    </div>
                  );
                })}
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        )}
      </SidebarContent>
      <SidebarFooter className="p-1.5">
        {user && <NavUser user={user} />}
      </SidebarFooter>
    </Sidebar>
  );
}
