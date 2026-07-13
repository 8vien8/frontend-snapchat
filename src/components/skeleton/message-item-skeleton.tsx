import { Skeleton } from "@/components/ui/skeleton";

export function MessageItemSkeleton() {
  return (
    <div className="flex gap-3 px-4 py-3">
      <Skeleton className="mt-1 size-10 rounded-full" />

      <div className="flex-1">
        <div className="mb-2 flex items-center gap-3">
          <Skeleton className="h-4 w-28 rounded-sm" />
          <Skeleton className="h-3 w-12 rounded-sm" />
        </div>

        <Skeleton className="mb-2 h-4 w-80 rounded-sm" />
        <Skeleton className="h-4 w-60 rounded-sm" />
      </div>
    </div>
  );
}
