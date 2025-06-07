import { create } from "zustand";

interface SelectedAvatar {
  url: string;
  prompt: string;
}

interface SpeechState {
  scriptText: string;
  audioUrl: string | null;
  setScriptText: (text: string) => void;
  customAvatar: string[];
  setCustomAvatar: (url: string) => void;
  selectedAvatar: SelectedAvatar | null;
  setSelectedAvatar: (avatar: SelectedAvatar | null) => void;
  generatedPrompt: string;
  setGeneratedPrompt: (prompt: string) => void;
  trainName: string;
  setTrainName: (name: string) => void;
  trainGender: string;
  setTrainGender: (gender: string) => void;
  currentResolution: string;
  setResolution: (resolution: string) => void;
}

export const useSpeechStore = create<SpeechState>((set) => ({
  scriptText: "",
  audioUrl: null,
  setScriptText: (text) => set({ scriptText: text }),
  customAvatar: [],
  setCustomAvatar: (url) =>
    set((state) => ({ customAvatar: [...state.customAvatar, url] })),
  selectedAvatar: null,
  setSelectedAvatar: (avatar) => set({ selectedAvatar: avatar }),
  generatedPrompt: "",
  setGeneratedPrompt: (prompt) => set({ generatedPrompt: prompt }),
  trainName: "",
  setTrainName: (name) => set({ trainName: name }),
  trainGender: "female",
  setTrainGender: (gender) => set({ trainGender: gender }),
  currentResolution: "4k",
  setResolution: (resolution) => set({ currentResolution: resolution }),
}));
