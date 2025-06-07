import { create } from "zustand";

interface TutorialState {
  showTutorials: boolean;
  openTutorials: () => void;
  closeTutorials: () => void;
  setShowTutorials: (show: boolean) => void;
}

const useTutorialStore = create<TutorialState>((set) => ({
  showTutorials: false,
  openTutorials: () => set({ showTutorials: true }),
  closeTutorials: () => set({ showTutorials: false }),
  setShowTutorials: (show) => set({ showTutorials: show }),
}));

export default useTutorialStore;
