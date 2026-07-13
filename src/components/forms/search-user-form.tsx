import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { IFormValue } from "@/components/chats/modal/add-friend-modal";

import { Search, Loader2 } from "lucide-react";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";

interface SearchFormProps {
  register: UseFormRegister<IFormValue>;
  errors: FieldErrors<IFormValue>;
  loading: boolean;
  userNameValue: string;
  isFound: boolean | null;
  searchedUserName: string;
  onSubmit?: (e: React.FormEvent<HTMLFormElement>) => void;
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
        <Label htmlFor="username">Username</Label>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            id="username"
            placeholder="e.g. johndoe"
            className="pl-9"
            {...register("userName", {
              required: "Username cannot be empty",
            })}
          />
        </div>

        {errors.userName && (
          <p className="text-xs font-medium text-destructive">
            {errors.userName.message}
          </p>
        )}

        {!errors.userName && isFound === false && (
          <p className="text-xs font-medium text-destructive">
            User <span className="font-semibold">@{searchedUserName}</span> was
            not found.
          </p>
        )}
      </div>

      <DialogFooter className="gap-2">
        <DialogClose asChild>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        </DialogClose>

        <Button type="submit" disabled={loading || !userNameValue.trim()}>
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Searching...
            </>
          ) : (
            <>
              <Search className="size-4" />
              Search
            </>
          )}
        </Button>
      </DialogFooter>
    </form>
  );
};

export default SearchForm;
