"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

function ChatItemSkeleton() {
  return (
    <div className="flex items-center gap-3 p-3">
      <Skeleton className="size-9 rounded-full shrink-0" />

      <div className="min-w-0 flex-1 space-y-2">
        <Skeleton className="h-3 w-28 rounded-sm" />
        <Skeleton className="h-2.5 w-20 rounded-sm" />
      </div>
    </div>
  );
}

function ChatSectionSkeleton({
  titleWidth = "w-14",
  count = 5,
}: {
  titleWidth?: string;
  count?: number;
}) {
  return (
    <>
      <SidebarGroup>
        <div className="mb-2 flex items-center justify-between px-2">
          <SidebarGroupLabel>
            <Skeleton className={`h-5 ${titleWidth} rounded-sm`} />
          </SidebarGroupLabel>

          <Skeleton className="size-5 rounded-sm" />
        </div>

        <SidebarGroupContent className="space-y-1">
          {Array.from({ length: count }).map((_, index) => (
            <ChatItemSkeleton key={index} />
          ))}
        </SidebarGroupContent>
      </SidebarGroup>

      <Separator />
    </>
  );
}

export function AppSidebarSkeleton() {
  return (
    <Sidebar variant="inset">
      {/* Header */}
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="xl"
              className="pointer-events-none cursor-default"
            >
              <Skeleton className="size-10" />

              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-28 rounded-sm" />
                <Skeleton className="h-3 w-18 rounded-sm" />
              </div>

              <Skeleton className="size-8" />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      {/* Content */}
      <SidebarContent>
        {/* New Chat */}
        <SidebarGroup>
          <SidebarGroupContent>
            <Skeleton className="h-12 w-full rounded-xl" />
          </SidebarGroupContent>
        </SidebarGroup>

        <Separator />

        <ChatSectionSkeleton titleWidth="w-16" count={5} />

        <ChatSectionSkeleton titleWidth="w-14" count={4} />
      </SidebarContent>

      {/* Footer */}
      <SidebarFooter className="p-2">
        <div className="flex items-center gap-3 p-2">
          <Skeleton className="size-10 rounded-full" />

          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-24 rounded-sm" />
            <Skeleton className="h-2.5 w-18 rounded-sm" />
          </div>

          <Skeleton className="size-5 rounded-sm" />
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
