"use client";

import React, { useEffect, useMemo } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { useGenerateAvatarStore } from "@/lib/generateAvatarStore";
import { useVoiceStore, AvailableVoiceCategory } from "@/lib/voiceStore";
import { useMyAvatarStore } from "@/lib/myAvatarStore";
import { FiX } from "react-icons/fi";

export function AvailableVoiceSelector() {
  const {
    availableVoiceCategories,
    selectedAvailableVoiceCategory,
    selectedAvailableVoice,
    setSelectedAvailableVoiceCategory,
    setSelectedAvailableVoice,
    fetchAvailableVoices,
    isLoadingAvailableVoices,
  } = useVoiceStore();

  const selectedTtsLanguage = useGenerateAvatarStore(
    (state) => state.selectedTtsLanguage
  );
  const selectedTtsRegion = useGenerateAvatarStore(
    (state) => state.selectedTtsRegion
  );
  const { userVoiceId } = useMyAvatarStore();

  // Fetch available voice categories when language/region change
  useEffect(() => {
    if (
      selectedTtsLanguage &&
      selectedTtsRegion &&
      availableVoiceCategories.length === 0
    ) {
      fetchAvailableVoices(selectedTtsLanguage, selectedTtsRegion).catch(
        (err) => {
          console.error("Failed to load available voices:", err);
          toast.error("Failed to load available voices.");
        }
      );
    }
  }, [
    selectedTtsLanguage,
    selectedTtsRegion,
    fetchAvailableVoices,
    availableVoiceCategories.length,
  ]);

  const voices = useMemo(() => {
    if (!selectedAvailableVoiceCategory) return [];
    const cat = availableVoiceCategories.find(
      (c) => c.value === selectedAvailableVoiceCategory
    );
    return cat ? cat.children : [];
  }, [selectedAvailableVoiceCategory, availableVoiceCategories]);

  if (isLoadingAvailableVoices) {
    return (
      <div className="flex items-center justify-center py-4">
        <div className="animate-spin rounded-full h-8 w-8 border-4 border-purple-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="py-2 flex justify-between items-center p-1 gap-3">
      <label className="block font-semibold whitespace-nowrap">
        Select Default Voice
      </label>
      <div className="relative flex flex-col lg:flex-row gap-4">
        <Select
          value={selectedAvailableVoiceCategory ?? ""}
          onValueChange={setSelectedAvailableVoiceCategory}
          disabled={availableVoiceCategories.length === 0 || !!userVoiceId}
        >
          <SelectTrigger
            className="lg:w-40 w-36 border-brand-border"
            onPointerDown={(e) => {
              if (!selectedTtsLanguage) {
                e.preventDefault();
                toast.error("Please select a language first.");
              } else if (!selectedTtsRegion) {
                e.preventDefault();
                toast.error("Please select a region first.");
              } else if (userVoiceId) {
                e.preventDefault();
                toast.error(
                  "You cannot select a default voice while using a custom voice."
                );
              }
            }}
          >
            <SelectValue placeholder="Choose category" />
          </SelectTrigger>
          <SelectContent className="max-h-44">
            {availableVoiceCategories.map((cat: AvailableVoiceCategory) => (
              <SelectItem key={cat.value} value={cat.value}>
                {cat.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={selectedAvailableVoice ?? ""}
          onValueChange={setSelectedAvailableVoice}
          disabled={!selectedAvailableVoiceCategory || voices.length === 0}
        >
          <SelectTrigger className="w-36 border-brand-border">
            <SelectValue placeholder="Choose voice" />
          </SelectTrigger>
          <SelectContent>
            {voices.map((v) => (
              <SelectItem key={v.value} value={v.value}>
                {v.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {selectedAvailableVoiceCategory && (
          <button
            onClick={() => {
              setSelectedAvailableVoiceCategory("");
              setSelectedAvailableVoice("");
              toast.success("Voice selection cleared.");
            }}
            aria-label="Clear selection"
            className="absolute right-0 top-0 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
          >
            <FiX />
          </button>
        )}
      </div>
    </div>
  );
}

export default AvailableVoiceSelector;
