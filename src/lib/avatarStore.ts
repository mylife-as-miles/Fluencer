import { create } from "zustand";

export interface Avatar {
  name: string;
  type: string;
  _id: string;
  createdAt: string;
  isExclusive: boolean;
  wl_model: string;
  background_img: string;
  background_color: string;
  videoUrl: string;
  people_img: string;
  lang: string[];
  imageUrl: string;
  favorite: boolean;
}

interface AvatarStore {
  avatars: Avatar[] | null;
  setAvatars: (
    avatars: Avatar[] | ((prevAvatars: Avatar[]) => Avatar[])
  ) => void;
  selectedAvatar: Avatar | null;
  setSelectedAvatar: (avatar: Avatar | null) => void;
  videoAvatar: Avatar | null;
  setVideoAvatar: (avatar: Avatar | null) => void;
  favoriteAvatars: Avatar[] | null;
  setFavoriteAvatars: (avatars: Avatar[] | null) => void;
  showFavorites: boolean;
  setShowFavorites: (show: boolean) => void;
  allAvatars: Avatar[];
  setAllAvatars: (avatars: Avatar[]) => void;
}

export const useAvatarStore = create<AvatarStore>((set) => ({
  avatars: null,
  setAvatars: (newAvatarsOrFn) =>
    set((state) => ({
      avatars:
        typeof newAvatarsOrFn === "function"
          ? newAvatarsOrFn(state.avatars === null ? [] : state.avatars)
          : newAvatarsOrFn,
    })),

  selectedAvatar: null,
  setSelectedAvatar: (avatar) => set({ selectedAvatar: avatar }),
  videoAvatar: null,
  setVideoAvatar: (avatar) => set({ videoAvatar: avatar }),
  favoriteAvatars: null,
  setFavoriteAvatars: (favoriteAvatars) => set({ favoriteAvatars }),
  showFavorites: false,
  setShowFavorites: (show) => set({ showFavorites: show }),
  allAvatars: [],
  setAllAvatars: (avatars) => set({ allAvatars: avatars }),
}));
