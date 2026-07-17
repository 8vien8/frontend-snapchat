import ChatScreenLayout from "@/components/layouts/chat-screen-layout";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { AppSidebarSkeleton } from "@/components/skeleton/app-sidebar-skeleton";
import { SidebarProvider } from "@/components/ui/sidebar";
import { useAuthStore } from "@/stores/use-auth.store";
import { ChatScreenLayoutSkeleton } from "@/components/skeleton/chat-screen-layout-skeleton";

const ChatApp = () => {
  const { isLoading } = useAuthStore();
  return (
    <SidebarProvider className="h-svh">
      {isLoading ? (
        <>
          <AppSidebarSkeleton />
          <ChatScreenLayoutSkeleton />
        </>
      ) : (
        <>
          <AppSidebar />
          <ChatScreenLayout />
        </>
      )}
    </SidebarProvider>
  );
};
export default ChatApp;
