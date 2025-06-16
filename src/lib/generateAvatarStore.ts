import { create } from "zustand";

export interface GeneratedVideo {
  id: number;
  video_url: string;
  created_at: string;
}

export interface TTSLanguageRegion {
  value: string;
  label: string;
}

export interface TTSLanguage {
  label: string;
  value: string;
  children: TTSLanguageRegion[];
}

interface GenerateAvatarStore {
  generatedAvatars: GeneratedVideo[];
  setGeneratedAvatars: (generatedAvatars: GeneratedVideo[]) => void;
  selectedAvatar: GeneratedVideo | null;
  setSelectedAvatar: (avatar: GeneratedVideo | null) => void;
  videoAvatar: GeneratedVideo | null;
  setVideoAvatar: (avatar: GeneratedVideo | null) => void;
  calibrationImageUrls: string[];
  removeCalibrationImageUrl: (index: number) => void;
  addCalibrationImageUrls: (urls: string[]) => void;
  resetCalibrationImages: () => void;
  calibrationVideoUrl: string | null;
  setCalibrationVideoUrl: (url: string | null) => void;
  language: string;
  setLanguage: (language: string) => void;
  name: string;
  setName: (name: string) => void;
  generatedAvatarUrl: string | null;
  setGeneratedAvatarUrl: (url: string | null) => void;
  supportedLanguages: string[];
  setSupportedLanguages: (languages: string[]) => void;
  showMagicWandDialog: boolean;
  setShowMagicWandDialog: (value: boolean) => void;

  // New TTS state variables
  ttsSupportedLanguages: TTSLanguage[];
  setTtsSupportedLanguages: (languages: TTSLanguage[]) => void;
  selectedTtsLanguage: string | null; // Store the 'value' of the selected language
  setSelectedTtsLanguage: (languageValue: string | null) => void;
  selectedTtsRegion: string | null; // Store the 'value' of the selected region
  setSelectedTtsRegion: (regionValue: string | null) => void;
}

export const useGenerateAvatarStore = create<GenerateAvatarStore>((set) => ({
  generatedAvatars: [],
  setGeneratedAvatars: (avatars) => set({ generatedAvatars: avatars }),
  selectedAvatar: null,
  setSelectedAvatar: (avatar) => set({ selectedAvatar: avatar }),
  videoAvatar: null,
  setVideoAvatar: (avatar) => set({ videoAvatar: avatar }),
  calibrationImageUrls: [],
  removeCalibrationImageUrl: (index) =>
    set((state) => ({
      calibrationImageUrls: state.calibrationImageUrls.filter(
        (_, i) => i !== index
      ),
    })),
  addCalibrationImageUrls: (urls) =>
    set((state) => ({
      calibrationImageUrls: [...state.calibrationImageUrls, ...urls],
    })),
  resetCalibrationImages: () => set({ calibrationImageUrls: [] }),
  calibrationVideoUrl: null,
  setCalibrationVideoUrl: (url) => set({ calibrationVideoUrl: url }),
  language: "",
  setLanguage: (language) => set({ language }),
  name: "",
  setName: (name) => set({ name }),
  generatedAvatarUrl: null,
  setGeneratedAvatarUrl: (url) => set({ generatedAvatarUrl: url }),
  supportedLanguages: [],
  setSupportedLanguages: (languages) => set({ supportedLanguages: languages }),
  showMagicWandDialog: false,
  setShowMagicWandDialog: (value) => set({ showMagicWandDialog: value }),

  // New TTS state initializers and setters
  ttsSupportedLanguages: [],
  setTtsSupportedLanguages: (languages) =>
    set({ ttsSupportedLanguages: languages }),
  selectedTtsLanguage: null,
  setSelectedTtsLanguage: (languageValue) => {
    // Reset region when language changes
    set({ selectedTtsLanguage: languageValue, selectedTtsRegion: null });
  },
  selectedTtsRegion: null,
  setSelectedTtsRegion: (regionValue) =>
    set({ selectedTtsRegion: regionValue }),
}));

export const selectTtsRegionsForSelectedLanguage = (
  state: GenerateAvatarStore
): TTSLanguageRegion[] => {
  if (!state.selectedTtsLanguage) {
    return [];
  }
  const language = state.ttsSupportedLanguages.find(
    (lang) => lang.value === state.selectedTtsLanguage
  );
  return language ? language.children : [];
};
