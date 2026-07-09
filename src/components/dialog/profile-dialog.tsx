import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuthStore } from "@/stores/use-auth.store";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  profileEditSchema,
  type ProfileEditFormValue,
} from "@/components/forms/validation.form";
import { Camera, Loader2 } from "lucide-react";
import { useRef, useState } from "react";
import { toastVariants } from "@/components/toaster";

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
    formState: { errors, isDirty },
  } = useForm<ProfileEditFormValue>({
    resolver: zodResolver(profileEditSchema),
    values: {
      displayName: user?.displayName ?? "",
      bio: user?.bio ?? "",
      phone: user?.phone?.toString() ?? "",
    },
  });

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
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            Edit Profile
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Avatar */}
          <div className="flex justify-center">
            <div className="relative group">
              <Avatar className="h-24 w-24 border-2 border-primary/30 shadow-md">
                <AvatarImage
                  src={avatarPreview ?? user?.avatarUrl}
                  alt={user?.displayName}
                />
                <AvatarFallback className="text-2xl font-bold bg-primary/10 text-primary">
                  {user?.displayName?.charAt(0)?.toUpperCase() ?? "S"}
                </AvatarFallback>
              </Avatar>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleAvatarSelect}
                accept="image/jpeg,image/png,image/gif,image/webp"
                hidden
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 bg-primary text-primary-foreground rounded-full p-1.5 shadow-md opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              >
                <Camera className="size-3.5" />
              </button>
            </div>
          </div>

          {/* Username (read-only) */}
          <div className="space-y-2">
            <Label className="text-muted-foreground text-xs">Username</Label>
            <Input
              value={`@${user?.username ?? ""}`}
              disabled
              className="bg-muted/50 text-muted-foreground"
            />
          </div>

          {/* Display Name */}
          <div className="space-y-2">
            <Label htmlFor="displayName">Display Name</Label>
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

          {/* Bio */}
          <div className="space-y-2">
            <Label htmlFor="bio">Bio</Label>
            <Textarea
              id="bio"
              placeholder="Tell us about yourself..."
              className="resize-none h-20"
              {...register("bio")}
            />
            {errors.bio && (
              <p className="text-xs text-destructive">{errors.bio.message}</p>
            )}
          </div>

          {/* Phone */}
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
