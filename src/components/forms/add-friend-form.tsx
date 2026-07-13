import type { UseFormRegister } from "react-hook-form";
import type { IFormValue } from "@/components/chats/modal/add-friend-modal";
import type { User } from "@/types/user";

import { ArrowLeft, Loader2, PartyPopper, UserPlus } from "lucide-react";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";

import UserAvatar from "@/components/chats/user-avatar";

interface AddFriendRequestProps {
  register: UseFormRegister<IFormValue>;
  loading: boolean;
  searchedUserName: string;
  onSubmit?: (e: React.FormEvent<HTMLFormElement>) => void;
  onBack: () => void;
  message: string;
  searchedUser: User;
}

const AddFriendForm = ({
  register,
  loading,
  searchedUserName,
  onBack,
  onSubmit,
  message,
  searchedUser,
}: AddFriendRequestProps) => {
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {/* User Preview */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full bg-success/10 px-3 py-1 text-xs font-medium text-success">
          <PartyPopper className="size-3.5" />
          User found
        </div>

        <div className="rounded-lg border border-sidebar-accent bg-card p-3 shadow-sm bg-auth-light">
          <div className="flex items-baseline-last gap-3">
            <div className="flex flex-col">
              <div className="rounded-full ring-2 ring-primary/20">
                <UserAvatar
                  avatarUrl={searchedUser.avatarUrl}
                  type="sidebar"
                  name={searchedUser.displayName}
                />
              </div>
              <p className="text-muted-foreground">@{searchedUserName}</p>
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="truncate font-semibold">
                {searchedUser.displayName}
              </h3>

              <p className="line-clamp-3 text-xs text-muted-foreground">
                {searchedUser.bio || "No bio available."}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Message */}
      <div className="space-y-2">
        <Label htmlFor="message" className="text-primary">
          Invitation message
        </Label>

        <Textarea
          id="message"
          placeholder="Hi! I'd like to add you as a friend 👋..."
          maxLength={200}
          className="resize-none rounded-sm border-2 whitespace-pre-wrap wrap-anywhere min-h-24"
          {...register("message")}
        />

        <div className="flex justify-end">
          <span
            className={`rounded-sm px-1.5 py-0.5 text-xs font-medium transition-colors ${
              message.length >= 190
                ? "bg-destructive/10 text-destructive"
                : "text-muted-foreground"
            }`}
          >
            {message.length}/200
          </span>
        </div>
      </div>

      {/* Footer */}
      <DialogFooter className="gap-2">
        <Button type="button" variant="outline" onClick={onBack}>
          <ArrowLeft className="size-4" />
          Back
        </Button>

        <Button type="submit" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Sending...
            </>
          ) : (
            <>
              <UserPlus className="size-4" />
              Add Friend
            </>
          )}
        </Button>
      </DialogFooter>
    </form>
  );
};

export default AddFriendForm;
