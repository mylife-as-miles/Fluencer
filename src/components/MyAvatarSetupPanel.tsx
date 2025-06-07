import { useEffect } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ImagePlaceholder from "./ImagePlaceholder";
import { useGenerateAvatarStore } from "@/lib/generateAvatarStore";
import Image from "next/image";
import GenerateAvatarButton from "./GenerateAvatarButton";
import { toast } from "sonner";
import api from "@/lib/api";
import { FiX } from "react-icons/fi";
import axios, { AxiosError } from "axios";
import { ApiErrorResponse } from "@/lib/loadingStore";

interface SupportedLanguagesResponse {
  supportedLanguages: string[];
}

const MyAvatarSetupPanel = () => {
  const { calibrationImageUrls } = useGenerateAvatarStore();

  const language = useGenerateAvatarStore((state) => state.language);
  const setLanguage = useGenerateAvatarStore((state) => state.setLanguage);
  const name = useGenerateAvatarStore((state) => state.name);
  const setName = useGenerateAvatarStore((state) => state.setName);
  const supportedLanguages = useGenerateAvatarStore(
    (state) => state.supportedLanguages
  );
  const setSupportedLanguages = useGenerateAvatarStore(
    (state) => state.setSupportedLanguages
  );
  const removeCalibrationImageUrl = useGenerateAvatarStore(
    (state) => state.removeCalibrationImageUrl
  );

  const handleLanguageChange = (value: string) => {
    setLanguage(value);
  };

  const handleNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setName(event.target.value);
  };

  const handleRemoveImage = (index: number) => {
    removeCalibrationImageUrl(index);
  };

  useEffect(() => {
    const fetchSupportedLanguages = async () => {
      try {
        const response = await api.post<SupportedLanguagesResponse>(
          "/api/languages/avatar/supported-languages/",
          {}
        );

        setSupportedLanguages(response.data.supportedLanguages);
      } catch (error: unknown) {
        let errorMessage = "Error loading supported languages";
        if (axios.isAxiosError(error)) {
          const axiosError = error as AxiosError;
          const errorResponse = axiosError.response?.data as ApiErrorResponse;
          if (errorResponse?.errors) {
            errorMessage += `: ${JSON.stringify(errorResponse.errors)}`;
          } else if (axiosError.message) {
            errorMessage += `: ${axiosError.message}`;
          } else if (axiosError.response?.status) {
            errorMessage += `: Request failed with status ${axiosError.response.status}`;
          }
          console.error("Error fetching supported languages:", axiosError);
          toast.error(errorMessage);
        } else if (error instanceof Error) {
          errorMessage += `: ${error.message}`;
          console.error("Error fetching supported languages:", error);
          toast.error(errorMessage);
        } else {
          console.error("Error fetching supported languages:", error);
          toast.error(errorMessage);
        }
      }
    };

    fetchSupportedLanguages();
  }, [setSupportedLanguages]);

  return (
    <div className="bg-dark-gradient rounded-lg md:p-8 p-2 space-y-6 col-span-3 border border-blue-950/80">
      <div className="hidden lg:block">
        <h2 className="text-2xl font-bold text-white">Generate your Avatar</h2>
        <p className="text-sm text-gray-300">
          Create a custom AI avatar for yourself
        </p>
      </div>
      <div className="flex w-full justify-between gap-2">
        <input
          type="text"
          placeholder="Avatar Name"
          value={name}
          onChange={handleNameChange}
          className="w-1/2 bg-transparent px-3 text-sm border border-brand-border rounded-lg text-white placeholder:text-gray-500 focus:outline-none focus:ring-0"
        />
        <Select value={language} onValueChange={handleLanguageChange}>
          <SelectTrigger className="w-1/2 border-brand-border border">
            <SelectValue placeholder="Select Language" />
          </SelectTrigger>
          <SelectContent className="max-h-40">
            {supportedLanguages.map((lang: string) => (
              <SelectItem
                className="focus:bg-brand-input-background focus:text-brand-text-secondary"
                key={lang}
                value={lang.toLowerCase()}
              >
                {lang}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>{" "}
      </div>
      <div className="border border-brand-border p-3 rounded-lg">
        <h3 className="text-lg font-semibold text-white">Calibration Photos</h3>
        <div className="grid grid-cols-3 gap-4 mt-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="relative aspect-square rounded-md overflow-hidden"
            >
              {calibrationImageUrls[index] ? (
                <div className="relative w-full h-full">
                  <Image
                    src={calibrationImageUrls[index]}
                    alt={`Calibration Image ${index + 1}`}
                    width={100}
                    height={100}
                    unoptimized={true}
                    className="rounded-md w-full h-full object-cover"
                  />
                  <button
                    onClick={() => handleRemoveImage(index)}
                    className="absolute top-1 right-1 bg-gray-800 bg-opacity-75 text-white rounded-full p-0.5 cursor-pointer shadow-md hover:bg-gray-700"
                  >
                    <FiX className="h-3 w-3" />
                  </button>
                </div>
              ) : (
                <ImagePlaceholder />
              )}
            </div>
          ))}
        </div>
      </div>
      <GenerateAvatarButton />
    </div>
  );
};

export default MyAvatarSetupPanel;
