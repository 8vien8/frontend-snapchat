import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import ToggleSideBarButton from "@/components/animations/toggle-sidebar-button";

export function ChatWindowHeaderSkeleton() {
  return (
    <header className="flex h-12 shrink-0 items-center gap-3 bg-gradient-chat px-4 lg:h-16">
      <ToggleSideBarButton />

      <Separator
        orientation="vertical"
        className="data-[orientation=vertical]:h-6"
      />

      <Skeleton className="size-10 rounded-full" />

      <div className="space-y-2">
        <Skeleton className="h-4 w-32 rounded-sm" />
        <Skeleton className="h-3 w-16 rounded-sm" />
      </div>
    </header>
  );
}
