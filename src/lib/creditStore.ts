import { create } from "zustand";
import api from "./api";
import { toast } from "sonner";

interface CreditState {
  credits: number | null; // Allow null for initial state
  setCredits: (credits: number) => void;
  fetchCredits: () => Promise<void>; // Add fetchCredits function signature
}

const useCreditStore = create<CreditState>((set) => ({
  credits: null, // Initial credits, will be updated by fetchCredits
  setCredits: (credits) => set({ credits }),
  // Implement fetchCredits function
  fetchCredits: async () => {
    try {
      // Use the endpoint from Navbar.tsx
      const response = await api.get<{ credits: number }>(
        "/api/credits/balance/"
      );
      if (typeof response.data.credits === "number") {
        set({ credits: response.data.credits });
      } else {
        console.error("Fetched credits is not a number:", response.data);
        toast.error("Failed to parse credit balance."); // Optional error feedback
      }
    } catch (error) {
      console.error("Failed to fetch credits:", error);
      toast.error("Failed to fetch credit balance."); // Optional error feedback
    }
  },
}));

export default useCreditStore;
