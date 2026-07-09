import type { UseFormRegister } from "react-hook-form";
import type { IFormValue } from "@/components/chats/modal/add-friend-modal";
import { ArrowLeft, PartyPopper, UserPlus } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { User } from "@/types/user";
import UserAvatar from "@/components/chats/user-avatar";

interface AddFriendRequest {
  register: UseFormRegister<IFormValue>;
  loading: boolean;
  searchedUserName: string;
  onSubmit?: (e: React.SubmitEvent<HTMLFormElement>) => void;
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
}: AddFriendRequest) => {
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div>
        <span className="success-message inline-flex gap-1">
          Founded
          <span className="font-bold">@{searchedUserName}</span>
          <PartyPopper className="size-4 text-rose-500" />
        </span>

        <div className="flex items-center gap-4 rounded-lg bg-auth-light shadow p-2">
          <UserAvatar
            avatarUrl={searchedUser.avatarUrl}
            type="sidebar"
            name={searchedUser.displayName}
          />

          <div className="flex-1 overflow-hidden">
            <h3 className="line-clamp-1 font-semibold">
              {searchedUser.displayName}
            </h3>

            <p className="line-clamp-2">
              {searchedUser.bio || "No bio available"}
            </p>
          </div>
        </div>

        <div className="space-y-2 mt-3">
          <Label htmlFor="message" className="text-sm font-semibold">
            Write something for{" "}
            <span className="font-bold text-primary">@{searchedUserName}</span>
          </Label>
          <Textarea
            id="message"
            placeholder="Hi ~ Have a nice day"
            className="resize-none rounded-sm border-2 whitespace-pre-wrap wrap-anywhere min-h-22"
            {...register("message")}
            maxLength={200}
          />
          <div className="text-right text-xs text-muted-foreground">
            {message.length}/200
          </div>
        </div>
      </div>
      <DialogFooter>
        <Button
          type="button"
          variant="destructive"
          className="flex-1"
          onClick={onBack}
        >
          <ArrowLeft />
          Back
        </Button>

        <Button
          type="submit"
          disabled={loading}
          className="flex-1 bg-gradient-chat hover:opacity-90 shadow text-primary hover:text-primary"
          variant="outline"
        >
          {loading ? (
            <span>Sending...</span>
          ) : (
            <>
              <UserPlus className="size-4 mr-2" /> Add friend
            </>
          )}
        </Button>
      </DialogFooter>
    </form>
  );
};

export default AddFriendForm;
