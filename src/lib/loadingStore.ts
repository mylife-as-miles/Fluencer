import { create } from "zustand";

export interface ApiErrorResponse {
  errors?: string[] | { [key: string]: string[] } | string;
  message?: string;
}

interface LoadingState {
  isLoading: boolean;
  startLoading: () => void;
  stopLoading: () => void;
  setLoading: (isLoading: boolean) => void;
  pollResult: PollVideoResponse | null; // Change to PollVideoResponse type
  setPollResult: (pollResult: PollVideoResponse | null) => void;
  generateVideoLoading: boolean;
  setGenerateVideoLoading: (generateVideoLoading: boolean) => void;
}

interface PollVideoResponse {
  url?: string;
  state: string;
  progress?: number;
}

const useLoadingStore = create<LoadingState>((set) => ({
  isLoading: false,
  startLoading: () => set({ isLoading: true }),
  stopLoading: () => set({ isLoading: false }),
  setLoading: (isLoading: boolean) => set({ isLoading }),
  pollResult: null,
  setPollResult: (pollResult) => set({ pollResult }),
  generateVideoLoading: false,
  setGenerateVideoLoading: (generateVideoLoading) => set({ generateVideoLoading }),
}));

export default useLoadingStore;
