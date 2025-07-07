import { create } from "zustand";

interface Character {
  id: number;
  name: string;
  image_url: string;
}

interface Draft {
  name: string;
  prompt: string;
  aspect_ratio: string;
  model: string;
}

interface PollingInfo {
  taskId: string;
  requestId: number;
  model: string;
}

interface MyCharacterStore {
  history: Character[];
  setHistory: (h: Character[]) => void;
  previews: string[];
  setPreviews: (p: string[]) => void;
  showPopup: boolean;
  setShowPopup: (v: boolean) => void;
  uploading: boolean;
  setUploading: (v: boolean) => void;
  draft: Draft | null;
  setDraft: (d: Draft | null) => void;
  pollingInfo: PollingInfo | null;
  setPollingInfo: (p: PollingInfo | null) => void;
  sectionKey: number;
  setSectionKey: (k: number) => void;
}

export const useMyCharacterStore = create<MyCharacterStore>((set) => ({
  history: [],
  setHistory: (h) => set({ history: h }),
  previews: [],
  setPreviews: (p) => set({ previews: p }),
  showPopup: false,
  setShowPopup: (v) => set({ showPopup: v }),
  uploading: false,
  setUploading: (v) => set({ uploading: v }),
  draft: null,
  setDraft: (d) => set({ draft: d }),
  pollingInfo: null,
  setPollingInfo: (p) => set({ pollingInfo: p }),
  sectionKey: 0,
  setSectionKey: (k) => set({ sectionKey: k }),
}));
