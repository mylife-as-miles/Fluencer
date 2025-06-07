import { create } from "zustand";

export interface Voice {
  id: string;
  name: string;
  sample: string | null;
  accent: string;
  gender: string;
  language: string;
  voice_engine: string;
}

interface VoiceDropdownStore {
  position: string;
  setPosition: (position: string) => void;
  voices: Voice[];
  setVoices: (voices: Voice[]) => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
  error: string | null;
  setError: (error: string | null) => void;
  isDropdownOpen: boolean;
  setIsDropdownOpen: (isDropdownOpen: boolean) => void;
  voiceId: string;
  setVoiceId: (voiceId: string) => void;
}

export const useVoiceDropdownStore = create<VoiceDropdownStore>((set) => ({
  position: "",
  setPosition: (position) => set({ position }),
  voices: [],
  setVoices: (voices) => set({ voices }),
  loading: true,
  setLoading: (loading) => set({ loading }),
  error: null,
  setError: (error) => set({ error }),
  isDropdownOpen: false,
  setIsDropdownOpen: (isDropdownOpen) => set({ isDropdownOpen }),
  voiceId: "",
  setVoiceId: (voiceId) => set({ voiceId }),
}));
