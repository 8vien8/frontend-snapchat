import api from "@/lib/axios";

export const friendService = {
  async searchByUserName(userName: string) {
    const res = await api.get(`/user/search?userName=${userName}`);
    return res.data.user;
  },

  async sendFriendRequest(toUser: string, message?: string) {
    const res = await api.post("/friends/requests", {
      to: toUser,
      message,
    });

    return res.data.message;
  },

  async getAllFriendRequest() {
    try {
      const res = await api.get("/friends/requests");
      const { sent, received } = res.data;
      return { sent, received };
    } catch (error) {
      console.error(error);
    }
  },

  async acceptRequest(requestId: string) {
    try {
      const res = await api.post(`/friends/requests/${requestId}/accept`);
      return res.data.requestAcceptedBy;
    } catch (error) {
      console.error(error);
    }
  },

  async declineRequest(requestId: string) {
    try {
      await api.post(`/friends/requests/${requestId}/decline`);
    } catch (error) {
      console.error(error);
    }
  },

  async getFriendList() {
    const res = await api.get("/friends");
    return res.data.friends;
  },
};
