import AddFriendForm from "@/components/forms/add-friend-form";
import SearchForm from "@/components/forms/search-user-form";
import { toastVariants } from "@/components/toaster";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useFriendStore } from "@/stores/use-friend-store";
import type { User } from "@/types/user";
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
      toastVariants.success("Add friend request send successful!", message);

      handleCancel();
    } catch (error) {
      console.error(error);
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
        <Button
          variant="ghost"
          className="flex justify-center items-center size-4 z-10"
        >
          <UserSearch />
          <span className="sr-only">Find friend</span>
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md rounded-sm">
        <DialogHeader>
          <DialogTitle className="text-center">Add Friend</DialogTitle>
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
