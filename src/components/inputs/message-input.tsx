import { useAuthStore } from "@/stores/use-auth.store";
import type { Conversation } from "@/types/chat";
import { Button } from "@/components/ui/button";
import { ImagePlus, SendIcon, X } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import EmojiPick from "@/components/chats/emoji-picker";
import { useChatStore } from "@/stores/use-chat-store";
import { useSocketStore } from "@/stores/use-socket-store";
import { toastVariants } from "@/components/toaster";

const ChatMessageInput = ({
  selectedConvo,
}: {
  selectedConvo: Conversation;
}) => {
  const { user } = useAuthStore();
  const { sendDirectMessages, sendGroupMessages, convoLoading } =
    useChatStore();
  const { emitTypingStart, emitTypingStop } = useSocketStore();
  const [value, setValue] = useState("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isTypingRef = useRef(false);

  const handleTyping = useCallback(() => {
    if (!isTypingRef.current) {
      isTypingRef.current = true;
      emitTypingStart(selectedConvo._id);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      isTypingRef.current = false;
      emitTypingStop(selectedConvo._id);
    }, 2000);
  }, [selectedConvo._id, emitTypingStart, emitTypingStop]);

  const stopTyping = useCallback(() => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    if (isTypingRef.current) {
      isTypingRef.current = false;
      emitTypingStop(selectedConvo._id);
    }
  }, [selectedConvo._id, emitTypingStop]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toastVariants.error(
        "File too large",
        "Please select an image under 5MB.",
      );
      return;
    }

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      toastVariants.error(
        "Invalid file type",
        "Only JPEG, PNG, GIF, and WebP are allowed.",
      );
      return;
    }

    setSelectedImage(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Reset input so same file can be selected again
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
  };

  const sendMessage = async () => {
    if (!value.trim() && !selectedImage) return;
    const currValue = value;
    const currImage = selectedImage;
    setValue("");
    removeImage();
    stopTyping();
    try {
      if (selectedConvo.type === "direct") {
        const participants = selectedConvo.participants;
        const otherUser = participants.filter((p) => p._id !== user?._id)[0];
        await sendDirectMessages(
          otherUser._id,
          currValue,
          currImage ?? undefined,
        );
      } else {
        await sendGroupMessages(
          selectedConvo._id,
          currValue,
          currImage ?? undefined,
        );
      }
    } catch (error) {
      console.error(error);
      toastVariants.error(
        "Can not send message",
        "Error occurred when send message, please try again!",
      );
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      sendMessage();
    }
  };

  if (!user) return;

  return (
    <div className="flex flex-col bg-transparent">
      {/* Image Preview */}
      {imagePreview && (
        <div className="flex items-center gap-2 px-4 pt-2">
          <div className="relative group">
            <img
              src={imagePreview}
              alt="Preview"
              className="h-20 w-20 rounded-lg object-cover border-2 border-primary/30 shadow-sm"
            />
            <button
              onClick={removeImage}
              className="absolute -top-1.5 -right-1.5 bg-destructive text-destructive-foreground rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity shadow-md cursor-pointer"
            >
              <X className="size-3" />
            </button>
          </div>
        </div>
      )}

      {/* Input Bar */}
      <div className="flex items-center gap-2 p-1 md:p-1.5 min-h-12 bg-gradient-chat">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleImageSelect}
          accept="image/jpeg,image/png,image/gif,image/webp"
          hidden
        />
        <Button
          variant={"ghost"}
          size={"icon-lg"}
          className="hover:bg-primary/20"
          onClick={() => fileInputRef.current?.click()}
        >
          <ImagePlus className="size-4 md:size-5 text-primary" />
        </Button>

        <div className="relative flex-1">
          <Input
            onKeyDown={handleKeyPress}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (e.target.value.trim()) handleTyping();
            }}
            placeholder="Send your message here..."
            className="pr-10 md:pr-20 h-9 resize-none border-2"
          />
          <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center gap-1">
            <EmojiPick onChange={(emoji) => setValue(`${value}${emoji}`)} />
          </div>
        </div>
        <Button
          variant={"ghost"}
          size={"icon-lg"}
          className="bg-primary hover:[&_svg]:scale-120 text-white hover:text-primary"
          onClick={sendMessage}
          disabled={(value === "" && !selectedImage) || convoLoading}
        >
          <SendIcon className="size-4" />
        </Button>
      </div>
    </div>
  );
};
export default ChatMessageInput;
