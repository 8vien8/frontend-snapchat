import { type LucideIcon } from "lucide-react";
import { DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface DialogTitleSectionProps {
  title: string;
  icon: LucideIcon;
  className?: string;
}

const DialogTitleSection = ({
  title,
  icon: Icon,
  className,
}: DialogTitleSectionProps) => {
  return (
    <div className={cn("space-y-1", className)}>
      <DialogTitle className="flex items-center justify-center">
        <div className="flex gap-2 px-2 py-1 items-center justify-center rounded-md bg-primary/10 text-primary">
          <Icon className="size-4" />
          <span className="font-semibold">{title}</span>
        </div>
      </DialogTitle>
    </div>
  );
};

export default DialogTitleSection;
