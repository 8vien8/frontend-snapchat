import { Dialog, DialogContent, DialogHeader } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuthStore } from "@/stores/use-auth.store";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  profileEditSchema,
  type ProfileEditFormValue,
} from "@/components/forms/validation.form";
import { Camera, Loader2, UserPen } from "lucide-react";
import { useRef, useState } from "react";
import { toastVariants } from "@/components/toaster";
import DialogTitleSection from "@/components/ui/dialog-title-section";
import { cn } from "@/lib/utils";

interface ProfileDialogProps {
  isOpen: boolean;
  setOpen: () => void;
}

const ProfileDialog = ({ isOpen, setOpen }: ProfileDialogProps) => {
  const { user, updateProfile, isLoading } = useAuthStore();
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [selectedAvatar, setSelectedAvatar] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isDirty },
  } = useForm<ProfileEditFormValue>({
    resolver: zodResolver(profileEditSchema),
    values: {
      displayName: user?.displayName ?? "",
      bio: user?.bio ?? "",
      phone: user?.phone?.toString() ?? "",
    },
  });

  const bio =
    useWatch({
      control,
      name: "bio",
      defaultValue: "",
    }) ?? "";

  const handleAvatarSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toastVariants.error("File too large", "Please select an image under 5MB");
      return;
    }

    setSelectedAvatar(file);
    const reader = new FileReader();
    reader.onloadend = () => setAvatarPreview(reader.result as string);
    reader.readAsDataURL(file);

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const onSubmit = async (data: ProfileEditFormValue) => {
    try {
      const formData = new FormData();
      formData.append("displayName", data.displayName);
      if (data.bio !== undefined) formData.append("bio", data.bio);
      if (data.phone !== undefined) formData.append("phone", data.phone);
      if (selectedAvatar) formData.append("avatar", selectedAvatar);

      await updateProfile(formData);
      setSelectedAvatar(null);
      setAvatarPreview(null);
      setOpen();
    } catch {
      // error handled in store
    }
  };

  const hasChanges = isDirty || selectedAvatar !== null;

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitleSection title="Edit Profile" icon={UserPen} />
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          {/* Avatar */}
          <div className="flex justify-center bg-auth-light p-2">
            <div className="flex flex-col items-center">
              <div className="group relative">
                <Avatar className="h-28 w-28 border-4 border-card shadow-xl ring-2 ring-primary/20 transition-all duration-300 group-hover:ring-primary/40">
                  <AvatarImage
                    src={avatarPreview ?? user?.avatarUrl}
                    alt={user?.displayName}
                  />

                  <AvatarFallback className="bg-primary/10 text-3xl font-bold text-primary">
                    {user?.displayName?.charAt(0)?.toUpperCase() ?? "S"}
                  </AvatarFallback>
                </Avatar>

                <input
                  ref={fileInputRef}
                  type="file"
                  hidden
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  onChange={handleAvatarSelect}
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute inset-0 flex cursor-pointer items-center justify-center rounded-full bg-black/45 opacity-0 backdrop-blur-[1px] transition-all duration-300 group-hover:opacity-100"
                >
                  <div className="flex flex-col items-center gap-1 text-white">
                    <Camera className="size-5" />
                    <span className="text-[10px] font-medium tracking-wide uppercase">
                      Change
                    </span>
                  </div>
                </button>
              </div>

              <p className="mt-0.5 text-muted-foreground">@{user?.username}</p>
            </div>
          </div>

          {/* Display Name  + Phone */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-5">
            <div className="space-y-2">
              <Label htmlFor="displayName">Name</Label>
              <Input
                id="displayName"
                placeholder="Your display name"
                {...register("displayName")}
              />
              {errors.displayName && (
                <p className="text-xs text-destructive">
                  {errors.displayName.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                placeholder="Your phone number"
                {...register("phone")}
              />
              {errors.phone && (
                <p className="text-xs text-destructive">
                  {errors.phone.message}
                </p>
              )}
            </div>
          </div>

          {/* Bio */}
          <div className="space-y-2">
            <Label htmlFor="bio">Bio</Label>
            <Textarea
              id="bio"
              placeholder="Tell us about yourself..."
              className="resize-none rounded-sm border-2 whitespace-pre-wrap wrap-anywhere min-h-24"
              maxLength={200}
              {...register("bio")}
            />
            <div className="flex justify-between items-center">
              <p className="text-xs text-destructive">
                {errors.bio ? errors.bio.message : ""}
              </p>
              <span
                className={cn(
                  "rounded-sm px-1.5 text-xs font-medium transition-colors",
                  bio.length >= 190
                    ? "bg-destructive/10 text-destructive"
                    : "text-muted-foreground",
                )}
              >
                {bio.length}/200
              </span>
            </div>
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={setOpen}>
              Cancel
            </Button>
            <Button type="submit" disabled={!hasChanges || isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="size-4 animate-spin mr-1" /> Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ProfileDialog;
