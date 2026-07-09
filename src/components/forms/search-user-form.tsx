import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { IFormValue } from "@/components/chats/modal/add-friend-modal";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";

interface SearchFormProps {
  register: UseFormRegister<IFormValue>;
  errors: FieldErrors<IFormValue>;
  loading: boolean;
  userNameValue: string;
  isFound: boolean | null;
  searchedUserName: string;
  onSubmit?: (e: React.SubmitEvent<HTMLFormElement>) => void;
  onCancel: () => void;
}

const SearchForm = ({
  register,
  errors,
  loading,
  userNameValue,
  isFound,
  searchedUserName,
  onSubmit,
  onCancel,
}: SearchFormProps) => {
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="username" className="text-sm font-semibold">
          New friend
        </Label>
        <Input
          id="username"
          placeholder="Find your friend here..."
          {...register("userName", {
            required: "Username can not be empty",
          })}
        />

        {errors.userName && (
          <p className="error-message">{errors.userName?.message}</p>
        )}

        {isFound === false && !errors.userName && (
          <span className="error-message">
            Not found <span className="font-semibold">@{searchedUserName}</span>
          </span>
        )}
      </div>
      <DialogFooter>
        <DialogClose asChild>
          <Button
            type="button"
            variant="destructive"
            className="flex-1"
            onClick={onCancel}
          >
            Cancel
          </Button>
        </DialogClose>
        <Button
          type="submit"
          disabled={loading || !userNameValue?.trim()}
          className="flex-1 bg-gradient-chat hover:opacity-90 shadow text-primary hover:text-primary"
        >
          {loading ? (
            <span>Searching ...</span>
          ) : (
            <>
              Search
              <Search className="size-4 mr-2" />
            </>
          )}
        </Button>
      </DialogFooter>
    </form>
  );
};

export default SearchForm;
