import { Skeleton } from "@/components/ui/skeleton";

export function ChatInputSkeleton() {
  return (
    <div className="border-t bg-background p-3">
      <div className="flex items-center gap-3">
        <Skeleton className="size-8" />

        <Skeleton className="h-10 flex-1" />

        <Skeleton className="size-8" />
      </div>
    </div>
  );
}
