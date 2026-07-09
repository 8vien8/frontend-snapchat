import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface IUserAvatarProps {
  type: "sidebar" | "chat" | "profile" | "seen" | "card";
  name: string;
  avatarUrl?: string;
  className?: string;
}

const BRAND_NAME = "Snap";

const UserAvatar = ({ type, name, avatarUrl, className }: IUserAvatarProps) => {
  const bgColor = !avatarUrl ? "bg-blue-500" : "";
  const displayName = name ? name : BRAND_NAME;
  const avatarSize =
    type === "sidebar"
      ? "size-9 md:size-10"
      : type === "chat"
        ? "size-7 md:size-8"
        : type === "profile"
          ? "size-20 shadow-md"
          : type === "card"
            ? "size-12 md:size-14"
            : "size-4";

  const textSize =
    type === "sidebar"
      ? "text-base"
      : type === "chat"
        ? "text-sm"
        : type === "profile"
          ? "text-2xl"
          : type === "card"
            ? "text-lg"
            : "text-[8px]";

  return (
    <Avatar className={cn(avatarSize, className)}>
      <AvatarImage src={avatarUrl} alt={name} />
      <AvatarFallback
        className={cn(bgColor, textSize, "font-semibold text-white")}
      >
        {displayName.charAt(0)}
      </AvatarFallback>
    </Avatar>
  );
};
export default UserAvatar;
