import AddFriendForm from "@/components/forms/add-friend-form";
import SearchForm from "@/components/forms/search-user-form";
import { toastVariants } from "@/components/toaster";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTrigger,
} from "@/components/ui/dialog";
import DialogTitleSection from "@/components/ui/dialog-title-section";
import { useFriendStore } from "@/stores/use-friend-store";
import type { User } from "@/types/user";
import axios from "axios";
import { UserSearch } from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

export interface IFormValue {
  userName: string;
  message: string;
}

const AddFriendModal = () => {
  const [isFound, setIsFound] = useState<boolean | null>(null);
  const [searchUser, setSearchUser] = useState<User>();
  const [searchedUsername, setSearchedUsername] = useState("");
  const { loading, addFriend, searchByUserName } = useFriendStore();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<IFormValue>({
    defaultValues: {
      userName: "",
      message: "",
    },
  });

  const userNameValue = useWatch({
    control,
    name: "userName",
    defaultValue: "",
  });

  const message = useWatch({
    control,
    name: "message",
    defaultValue: "",
  });

  const handleSearch = handleSubmit(async (data) => {
    const userName = data.userName.trim();
    if (!userName) return;

    setIsFound(null);
    setSearchedUsername(userName);

    try {
      const foundUser = await searchByUserName(userName);

      if (foundUser) {
        setIsFound(true);
        setSearchUser(foundUser);
      } else {
        setIsFound(false);
      }
    } catch (error) {
      console.error(error);
      setIsFound(false);
    }
  });

  const handleSend = handleSubmit(async (data) => {
    if (!searchUser) return;

    try {
      const message = await addFriend(searchUser._id, data.message.trim());

      toastVariants.success("Friend request sent!", message);

      handleCancel();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toastVariants.error(
          "Failed to send friend request",
          error.response?.data?.message ?? "Something went wrong.",
        );
      } else if (error instanceof Error) {
        toastVariants.error("Failed to send friend request", error.message);
      } else {
        toastVariants.error(
          "Failed to send friend request",
          "Something went wrong.",
        );
      }
    }
  });

  const handleCancel = () => {
    reset();
    setSearchedUsername("");
    setIsFound(null);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <div className="flex justify-center items-center size-4 z-10 text-muted hover:text-primary hover:scale-110 transition-smooth">
          <UserSearch className="size-4" />
          <span className="sr-only">Find friend</span>
        </div>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md rounded-sm">
        <DialogHeader>
          <DialogTitleSection title="Find Your Friend" icon={UserSearch} />
        </DialogHeader>

        {!isFound && (
          <SearchForm
            register={register}
            errors={errors}
            userNameValue={userNameValue}
            loading={loading}
            isFound={isFound}
            searchedUserName={searchedUsername}
            onCancel={handleCancel}
            onSubmit={handleSearch}
          />
        )}

        {isFound && (
          <AddFriendForm
            register={register}
            searchedUserName={searchedUsername}
            loading={loading}
            onBack={handleCancel}
            onSubmit={handleSend}
            message={message}
            searchedUser={searchUser!}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};
export default AddFriendModal;
