import { toastVariants } from "@/components/toaster";
import { friendService } from "@/services/friend.service";
import type { FriendState } from "@/types/store";
import { create } from "zustand";

export const useFriendStore = create<FriendState>((set) => ({
  loading: false,
  receivedList: [],
  sentList: [],
  friends: [],

  searchByUserName: async (userName) => {
    try {
      set({ loading: true });
      const user = await friendService.searchByUserName(userName);
      return user;
    } catch (error) {
      console.error(error);
      return null;
    } finally {
      set({ loading: false });
    }
  },

  addFriend: async (toUser, message) => {
    try {
      set({ loading: true });
      const res = await friendService.sendFriendRequest(toUser, message);
      return res;
    } catch (error) {
      console.error(error);
      return "Can not add friend, Please try again";
    } finally {
      set({ loading: false });
    }
  },

  getAllFriendRequest: async () => {
    try {
      set({ loading: true });
      const result = await friendService.getAllFriendRequest();
      if (!result) return;

      const { received, sent } = result;

      set({ receivedList: received, sentList: sent });
    } catch (error) {
      console.error(error);
    } finally {
      set({ loading: false });
    }
  },

  acceptRequest: async (requestId) => {
    try {
      set({ loading: true });
      if (!requestId) return;
      await friendService.acceptRequest(requestId);

      set((state) => ({
        receivedList: state.receivedList.filter(
          (item) => item._id !== requestId,
        ),
      }));
    } catch (error) {
      console.error(error);
    } finally {
      set({ loading: false });
      toastVariants.success(
        "Accepted friend request",
        "You two are friend now. Let's chat!",
      );
    }
  },

  declineRequest: async (requestId) => {
    try {
      set({ loading: true });
      if (!requestId) return;
      await friendService.declineRequest(requestId);

      set((state) => ({
        receivedList: state.receivedList.filter(
          (item) => item._id !== requestId,
        ),
      }));
    } catch (error) {
      console.error(error);
    } finally {
      set({ loading: false });
      toastVariants.info("Declined friend request", "");
    }
  },

  getFriendList: async () => {
    try {
      set({ loading: true });
      const friends = await friendService.getFriendList();
      set({ friends: friends });
    } catch (error) {
      console.error(error);
    } finally {
      set({ loading: false });
    }
  },
}));
