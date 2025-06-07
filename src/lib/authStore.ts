import { create } from "zustand";
import { StateCreator } from "zustand";
import Cookies from "js-cookie";

interface AuthState {
  accessToken: string | null;
  setAccessToken: (token: string | null) => void;
  clearAccessToken: () => void;
  isAuthenticated: () => boolean;
  userEmail: string | null;
  setUserEmail: (email: string | null) => void;
  userName: string | null;
  setUserName: (name: string | null) => void;
  userAvatar: string | null;
  setUserAvatar: (avatar: string | null) => void;
}

const authStore: StateCreator<AuthState> = (set, get) => ({
  accessToken: Cookies.get("access_token") || null,
  setAccessToken: (token) => set({ accessToken: token }),
  clearAccessToken: () => set({ accessToken: null }),
  isAuthenticated: () => !!get().accessToken,
  userEmail: null,
  setUserEmail: (email) => set({ userEmail: email }),
  userName: null,
  setUserName: (name) => set({ userName: name }),
  userAvatar: null,
  setUserAvatar: (avatar) => set({ userAvatar: avatar }),
});

const useAuthStore = create<AuthState>(authStore);

export default useAuthStore;
