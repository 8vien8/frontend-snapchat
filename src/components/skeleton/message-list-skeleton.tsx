import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const messagePattern = [
  { right: false, width: "w-52" },
  { right: false, width: "w-36" },
  { right: true, width: "w-28" },
  { right: false, width: "w-64" },
  { right: true, width: "w-44" },
  { right: true, width: "w-32" },
  { right: false, width: "w-72" },
  { right: false, width: "w-40" },
  { right: true, width: "w-56" },
  { right: false, width: "w-30" },
  { right: true, width: "w-64" },
  { right: false, width: "w-48" },
];

function MessageItemSkeleton({
  right,
  width,
}: {
  right: boolean;
  width: string;
}) {
  return (
    <div
      className={cn(
        "mb-4 flex w-full",
        right ? "justify-end" : "justify-start",
      )}
    >
      <div
        className={cn(
          "flex max-w-[75%] items-end gap-2",
          right && "flex-row-reverse",
        )}
      >
        {!right && <Skeleton className="size-8 shrink-0 rounded-full" />}

        <Skeleton
          className={cn(
            "h-10 rounded-2xl",
            width,
            right ? "rounded-br-md" : "rounded-bl-md",
          )}
        />
      </div>
    </div>
  );
}

export function MessageListSkeleton() {
  return (
    <div className="bg-gradient-chat flex-1 overflow-hidden px-4 py-5">
      {messagePattern.map((item, index) => (
        <MessageItemSkeleton
          key={index}
          right={item.right}
          width={item.width}
        />
      ))}
    </div>
  );
}
