import { create } from 'zustand';

export type BackgroundType = 'solid' | 'gradient' | 'image' | 'video';

interface BackgroundState {
  type: BackgroundType;
  color: string;
  gradientFrom: string;
  gradientTo: string;
  gradientAngle: number;
  imageUrl: string;
  videoUrl: string;
  isBackgroundDialogOpen: boolean;
  setType: (type: BackgroundType) => void;
  setColor: (color: string) => void;
  setGradientFrom: (color: string) => void;
  setGradientTo: (color: string) => void;
  setGradientAngle: (angle: number) => void;
  setImageUrl: (url: string) => void;
  setVideoUrl: (url: string) => void;
  toggleBackgroundDialog: (open?: boolean) => void;
  customBackgrounds: string[];
  addCustomBackground: (url: string) => void;
}

export const useBackgroundStore = create<BackgroundState>((set) => ({
  type: 'solid',
  color: '#000000',
  gradientFrom: '#3b82f6',
  gradientTo: '#8b5cf6',
  gradientAngle: 90,
  imageUrl: '',
  videoUrl: '',
  isBackgroundDialogOpen: false,
  setType: (type) => set({ type }),
  setColor: (color) => set({ color }),
  setGradientFrom: (gradientFrom) => set({ gradientFrom }),
  setGradientTo: (gradientTo) => set({ gradientTo }),
  setGradientAngle: (gradientAngle) => set({ gradientAngle }),
  setImageUrl: (imageUrl) => set({ imageUrl }),
  setVideoUrl: (videoUrl) => set({ videoUrl }),
  toggleBackgroundDialog: (open) => 
    set((state) => ({ isBackgroundDialogOpen: open !== undefined ? open : !state.isBackgroundDialogOpen })),
  customBackgrounds: [],
  addCustomBackground: (url) => set((state) => ({ customBackgrounds: [...state.customBackgrounds, url] })),
}));