"use client";

import React, { useEffect, useState, useMemo } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useGenerateAvatarStore,
  TTSLanguage,
  TTSLanguageRegion,
} from "@/lib/generateAvatarStore";
import api from "@/lib/api";
import { toast } from "sonner";

export function TTSLanguageSelector() {
  const {
    ttsSupportedLanguages,
    setTtsSupportedLanguages,
    selectedTtsLanguage,
    setSelectedTtsLanguage,
    selectedTtsRegion,
    setSelectedTtsRegion,
  } = useGenerateAvatarStore();

  const availableRegions = useMemo((): TTSLanguageRegion[] => {
    if (!selectedTtsLanguage) {
      return [];
    }
    const language = ttsSupportedLanguages.find(
      (lang) => lang.value === selectedTtsLanguage
    );
    return language ? language.children : [];
  }, [selectedTtsLanguage, ttsSupportedLanguages]);

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchLanguages = async () => {
      if (ttsSupportedLanguages.length > 0) {
        return;
      }
      setIsLoading(true);
      try {
        const response = await api.get<{
          code: number;
          data: TTSLanguage[];
          trace_id: string;
        }>("/api/languages/tts-supported/");
        if (response.data.code === 0 && response.data.data) {
          setTtsSupportedLanguages(response.data.data);
        } else {
          throw new Error("Failed to fetch TTS languages from API");
        }
      } catch (err) {
        console.error("Error fetching TTS languages:", err);
        toast.error(
          err instanceof Error
            ? err.message
            : "An unknown error occurred while fetching languages."
        );
        setTtsSupportedLanguages([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLanguages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setTtsSupportedLanguages]);

  const handleLanguageChange = (value: string) => {
    setSelectedTtsLanguage(value);
  };

  const handleRegionChange = (value: string) => {
    setSelectedTtsRegion(value);
  };

  if (isLoading) {
    return <div>Loading languages...</div>;
  }

  return (
    <div className="py-2 flex justify-between items-center p-1 gap-3">
      <label className="block font-semibold whitespace-nowrap">
        Select Language
      </label>
      <div className="flex flex-col lg:flex-row gap-4">
        <Select
          value={selectedTtsLanguage ?? ""}
          onValueChange={handleLanguageChange}
          disabled={ttsSupportedLanguages.length === 0}
        >
          <SelectTrigger className="lg:w-40 w-36 border-brand-border">
            <SelectValue placeholder="Select Language" />
          </SelectTrigger>
          <SelectContent className="max-h-44">
            {ttsSupportedLanguages.map((lang) => (
              <SelectItem key={lang.value} value={lang.value}>
                {lang.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={selectedTtsRegion ?? ""}
          onValueChange={handleRegionChange}
          disabled={!selectedTtsLanguage || availableRegions.length === 0}
        >
          <SelectTrigger className="w-36 border-brand-border">
            <SelectValue placeholder="Select Region" />
          </SelectTrigger>
          <SelectContent className="max-h-44">
            {availableRegions.map((region) => (
              <SelectItem key={region.value} value={region.value}>
                {region.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

export default TTSLanguageSelector;
