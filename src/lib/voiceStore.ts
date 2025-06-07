import { create } from "zustand";
import { toast } from "sonner";
import api from "@/lib/api";
import { uploadMultipleFilesToSupabase } from "@/lib/supabaseUploader";

export interface Voice {
  _id: string; // Changed from id: number and removed voice_id
  name: string;
  voice_urls: string[];
  current_status: string; // Changed from status
  gender: string;
  createdAt: string;
  updatedAt: string;
  train_mode: string; // Added
  lang: string; // Added
}

// Types for available voice categories from API
export interface AvailableVoiceChild {
  value: string;
  label: string;
}
export interface AvailableVoiceCategory {
  value: string;
  label: string;
  children: AvailableVoiceChild[];
}

interface VoiceState {
  // Form state
  name: string;
  voiceUrls: string[];
  trainMode: string;
  gender: string;
  isUploading: boolean;
  isSubmitting: boolean;

  // Voice list state
  voices: Voice[];
  isLoadingVoices: boolean;
  showForm: boolean;

  // Preview state
  previewAudioUrl: string | null;
  isPreviewOpen: boolean;

  // Available voices from external API
  availableVoiceCategories: AvailableVoiceCategory[];
  isLoadingAvailableVoices: boolean;
  selectedAvailableVoiceCategory: string | null;
  selectedAvailableVoice: string | null;

  // Actions
  setName: (name: string) => void;
  setVoiceUrls: (urls: string[]) => void;
  addVoiceUrls: (urls: string[]) => void;
  removeVoiceUrl: (index: number) => void;
  setTrainMode: (mode: string) => void;
  setGender: (gender: string) => void;
  setPreviewAudioUrl: (url: string | null) => void;
  setIsPreviewOpen: (isOpen: boolean) => void;
  toggleShowForm: () => void;

  // Setters for available voice selection
  setSelectedAvailableVoiceCategory: (category: string) => void;
  setSelectedAvailableVoice: (voiceId: string) => void;

  // Setters for available voice categories
  setAvailableVoiceCategories: (categories: AvailableVoiceCategory[]) => void;

  // API actions
  uploadFiles: (bucketName: string, files: FileList) => Promise<string[]>;
  submitVoiceForm: () => Promise<void>;
  fetchVoices: () => Promise<void>;
  deleteVoice: (_id: string) => Promise<void>; // Changed parameter name
  fetchAvailableVoices: (country: string, region: string) => Promise<void>;

  // Validation
  validateAudioDuration: (file: File) => Promise<boolean>;
}

export const useVoiceStore = create<VoiceState>((set, get) => ({
  // Form state
  name: "",
  voiceUrls: [],
  trainMode: "best",
  gender: "female",
  isUploading: false,
  isSubmitting: false,

  // Voice list state
  voices: [],
  isLoadingVoices: false,
  showForm: false,

  // Preview state
  previewAudioUrl: null,
  isPreviewOpen: false,

  // Available voices from external API
  availableVoiceCategories: [],
  isLoadingAvailableVoices: false,
  selectedAvailableVoiceCategory: null,
  selectedAvailableVoice: null,

  // Actions
  setName: (name) => set({ name }),
  setVoiceUrls: (urls) => set({ voiceUrls: urls }),
  addVoiceUrls: (urls) =>
    set((state) => ({ voiceUrls: [...state.voiceUrls, ...urls] })),
  removeVoiceUrl: (index) =>
    set((state) => ({
      voiceUrls: state.voiceUrls.filter((_, i) => i !== index),
    })),
  setTrainMode: (mode) => set({ trainMode: mode }),
  setGender: (gender) => set({ gender }),
  setPreviewAudioUrl: (url) => set({ previewAudioUrl: url }),
  setIsPreviewOpen: (isOpen) => set({ isPreviewOpen: isOpen }),
  toggleShowForm: () => set((state) => ({ showForm: !state.showForm })),

  // Setters for available voice selection
  setSelectedAvailableVoiceCategory: (category) => {
    set({
      selectedAvailableVoiceCategory: category,
      selectedAvailableVoice: null,
    });
  },
  setSelectedAvailableVoice: (voiceId) =>
    set({ selectedAvailableVoice: voiceId }),
  setAvailableVoiceCategories: (categories) =>
    set({ availableVoiceCategories: categories }),

  // API actions
  uploadFiles: async (bucketName, files) => {
    const { validateAudioDuration } = get();
    set({ isUploading: true });
    try {
      const validFiles: File[] = [];

      for (const file of Array.from(files)) {
        const isValid = await validateAudioDuration(file);
        if (isValid) {
          validFiles.push(file);
        }
      }

      if (validFiles.length > 0) {
        // Convert the validFiles array to a FileList before passing it to uploadMultipleFilesToSupabase
        const fileList = new DataTransfer();
        validFiles.forEach((file) => fileList.items.add(file));
        const urls = await uploadMultipleFilesToSupabase(
          bucketName,
          fileList.files
        );
        console.log("Uploaded audio URLs:", urls);
        toast.success("Audio files uploaded successfully!");
        return urls;
      } else {
        toast.error("No valid audio files to upload.");
        return [];
      }
    } catch (error) {
      console.error("Error uploading audio files to Supabase:", error);
      toast.error("Failed to upload audio files. Please try again.");
      return [];
    } finally {
      set({ isUploading: false });
    }
  },

  submitVoiceForm: async () => {
    const { name, voiceUrls, trainMode, gender } = get();

    if (!name || voiceUrls.length === 0 || !trainMode || !gender) {
      toast.error("Please fill in all required fields.");
      return;
    }

    set({ isSubmitting: true });
    try {
      const payload = {
        name,
        voice_urls: voiceUrls,
        mode: trainMode,
        gender,
        lang: "en-US",
      };

      const response = await api.post(`/api/clone-voice/training/`, payload);

      toast.success("Voice clone training initiated successfully!");
      console.log("Form submission response:", response.data);

      // Refresh voice list
      get().fetchVoices();

      // Reset form
      set({
        name: "",
        voiceUrls: [],
        showForm: false,
      });
    } catch (error: unknown) {
      if (typeof error === "object" && error !== null) {
        const errorObject = error as {
          response?: { data?: { error?: string; details?: string } };
        };

        if (errorObject.response?.data?.error) {
          toast.error(errorObject.response.data.error);
          if (errorObject.response.data.details) {
            console.error("Error details:", errorObject.response.data.details);
          }
        } else {
          toast.error("An error occurred. Please try again.");
        }
      } else {
        toast.error("An unexpected error occurred. Please try again.");
      }
    } finally {
      set({ isSubmitting: false });
    }
  },

  fetchVoices: async () => {
    set({ isLoadingVoices: true });
    try {
      // Fetch array of voices from API (with camelCase date fields)
      const response = await api.get<Voice[]>(`/api/clone-voice/list/`);
      set({ voices: response.data });
    } catch (error) {
      console.error("Error fetching voices:", error);
      // Optionally set voices to an empty array or handle the error state
      set({ voices: [] });
    } finally {
      set({ isLoadingVoices: false });
    }
  },

  deleteVoice: async (_id: string) => {
    // Changed parameter name
    console.log("Delete endpoint called with _id:", _id); // Changed log message
    try {
      // Update the API endpoint for deleting a voice using _id
      await api.delete(`/api/clone-voice/delete/${_id}/`); // Use _id in the URL

      toast.success("Voice clone deleted successfully!");

      // Remove the voice from the local state using _id
      set((state) => ({
        voices: state.voices.filter((voice) => voice._id !== _id), // Filter by _id
      }));
    } catch (error) {
      console.error("Error deleting voice:", error);
      toast.error("Failed to delete voice. Please try again.");
    }
  },

  fetchAvailableVoices: async (country: string, region: string) => {
    set({ isLoadingAvailableVoices: true });
    try {
      const response = await api.post<{
        code: number;
        data: AvailableVoiceCategory[];
      }>(`/api/clone-voice/available-voices/`, {
        country,
        region,
        voice_map_type: `${country}-${region}`,
      });
      if (response.data.code === 0 && response.data.data) {
        set({ availableVoiceCategories: response.data.data });
      } else {
        throw new Error("Failed to fetch available voices");
      }
    } catch (error) {
      console.error("Error fetching available voices:", error);
      set({ availableVoiceCategories: [] });
      toast.error(
        error instanceof Error
          ? error.message
          : "An error occurred while loading voices."
      );
    } finally {
      set({ isLoadingAvailableVoices: false });
    }
  },

  validateAudioDuration: async (file: File): Promise<boolean> => {
    return new Promise((resolve) => {
      const audio = document.createElement("audio");
      audio.src = URL.createObjectURL(file);
      audio.addEventListener("loadedmetadata", () => {
        const duration = audio.duration;
        console.log("Audio duration:", duration);
        if (duration >= 15 && duration <= 80) {
          resolve(true);
        } else {
          toast.error("Audio duration must be between 15 and 80 seconds.");
          resolve(false);
        }
      });
    });
  },
}));
