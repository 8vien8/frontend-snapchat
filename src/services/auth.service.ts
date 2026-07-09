import api from "@/lib/axios";

export type SignUpPayload = {
  firstname: string;
  lastname: string;
  username: string;
  email: string;
  password: string;
};

export type SignInPayload = {
  email: string;
  password: string;
};

export const authService = {
  signUp: async (payload: SignUpPayload) => {
    const { data } = await api.post("auth/signup", payload, {
      withCredentials: true,
    });

    return data;
  },

  signIn: async (payload: SignInPayload) => {
    const { data } = await api.post("auth/signin", payload, {
      withCredentials: true,
    });
    return data;
  },

  logOut: async () => {
    return api.post("auth/logout", {}, { withCredentials: true });
  },

  refreshAccessToken: async () => {
    const { data } = await api.post(
      "auth/refresh",
      {},
      { withCredentials: true, skipAuthRefresh: true },
    );

    return data.accessToken as string;
  },

  getMe: async () => {
    const res = await api.get("/user/me", { withCredentials: true });
    return res?.data.user;
  },

  updateProfile: async (formData: FormData) => {
    const res = await api.patch("/user/me", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data.user;
  },
};
