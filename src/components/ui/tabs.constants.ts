import { cva } from "class-variance-authority"

export const tabsListVariants = cva(
  "group/tabs-list inline-flex items-center justify-center gap-1 rounded-lg border border-border bg-muted p-1 text-xs/relaxed",
  {
    variants: {
      variant: {
        default: "",
        outline: "border-border bg-transparent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)
