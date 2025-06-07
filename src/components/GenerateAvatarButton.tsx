"use client";

import { Button } from "@/components/ui/button";
import { useGenerateAvatarStore } from "@/lib/generateAvatarStore";
import useLoadingStore, { ApiErrorResponse } from "@/lib/loadingStore";
import { toast } from "sonner";
import Cookies from "js-cookie";
import { FaCoins } from "react-icons/fa";
import api from "@/lib/api";
import axios, { AxiosError } from "axios";
import useCreditStore from "@/lib/creditStore";
import { useMyAvatarStore } from "@/lib/myAvatarStore";

interface StartTrainingResponse {
  id: number;
  name: string;
  avatar_id: string;
  gender: string;
  video_url: string;
  status: string;
  created_at: string;
  updated_at: string;
}

interface AvatarStatusResponse {
  id: number;
  name: string;
  avatar_id: string;
  gender: string;
  video_url: string;
  status: string;
  created_at: string;
  updated_at: string;
}

const GenerateAvatarButton = () => {
  const { generateVideoLoading, setGenerateVideoLoading, setPollResult } =
    useLoadingStore();
  const {
    // calibrationImageUrls,
    calibrationVideoUrl,
    setCalibrationVideoUrl,
    // language,
    setName,
    name,
    setGeneratedAvatarUrl,
  } = useGenerateAvatarStore();
  const { fetchCredits } = useCreditStore(); // Get fetchCredits function
  const { setAvatarViewMode } = useMyAvatarStore(); // Get the action from myAvatar store

  const handleButtonDisabled = () => {
    return !name || !calibrationVideoUrl;
  };

  const generateAvatar = async () => {
    try {
      const startTraining = async (): Promise<string | null> => {
        const url = "/api/myavatar/start-training/";
        const payload = {
          name: name,
          gender: "female", // Default gender as it wasn't in the previous implementation
          video_url: calibrationVideoUrl,
          skipPreview: false,
        };

        setGenerateVideoLoading(true);
        try {
          const csrfToken = Cookies.get("csrf_token");
          if (!csrfToken) {
            toast.error("CSRF token not found");
            return null;
          }

          const response = await api.post<StartTrainingResponse>(url, payload, {
            headers: {
              "X-CSRFTOKEN": csrfToken,
            },
          });
          return response.data.avatar_id;
        } catch (error: unknown) {
          let errorMessage = "Failed to start avatar training";
          if (axios.isAxiosError(error)) {
            const axiosError = error as AxiosError;
            const errorResponse = axiosError.response?.data as ApiErrorResponse;
            if (errorResponse?.errors) {
              errorMessage += `: ${JSON.stringify(errorResponse.errors)}`;
              toast.error(`${JSON.stringify(errorResponse.errors)}`);
            } else if (axiosError.message) {
              errorMessage += `: ${axiosError.message}`;
              const backendError = axiosError.response?.data as {
                error?: string;
              };
              if (backendError?.error) {
                toast.error(`${backendError.error}`);
              } else {
                toast.error("Something went wrong. Please try again.");
              }
            }
            console.error("Start Training Error:", axiosError);
          } else if (error instanceof Error) {
            errorMessage += `: ${error.message}`;
            console.error("Start Training Error:", error);
          } else {
            console.error("Start Training Error:", error);
          }
          toast.error(errorMessage);
          return null;
        }
      };

      const pollAvatarStatus = async (
        avatarId: string
      ): Promise<AvatarStatusResponse | null> => {
        const url = `/api/myavatar/status/${avatarId}/`;

        try {
          const csrfToken = Cookies.get("csrf_token");
          if (!csrfToken) {
            toast.error("CSRF token not found");
            return null;
          }
          const response = await api.get<AvatarStatusResponse>(url, {
            headers: {
              "X-CSRFTOKEN": csrfToken,
            },
          });
          return response.data;
        } catch (error: unknown) {
          let errorMessage = "Failed to get avatar status";
          if (axios.isAxiosError(error)) {
            const axiosError = error as AxiosError;
            const errorResponse = axiosError.response?.data as ApiErrorResponse;
            if (errorResponse?.errors) {
              errorMessage += `: ${JSON.stringify(errorResponse.errors)}`;
            } else if (axiosError.message) {
              errorMessage += `: ${axiosError.message}`;
              const backendError = axiosError.response?.data as {
                error?: string;
              };
              if (backendError?.error) {
                toast.error(`${backendError.error}`);
              } else {
                toast.error("Avatar Polling Error");
              }
            }
            console.error("Poll Avatar Status Error:", axiosError);
          } else if (error instanceof Error) {
            errorMessage += `: ${error.message}`;
            console.error("Poll Avatar Status Error:", error);
          } else {
            console.error("Poll Avatar Status Error:", error);
          }
          toast.error(errorMessage);
          setGenerateVideoLoading(false);
          return null;
        }
      };

      const avatarId = await startTraining();
      if (avatarId) {
        toast.success("Avatar training submitted. Processing...");
        let statusResponse = null;
        let attempts = 0;
        const maxAttempts = 150;
        const pollInterval = 3000;

        while (attempts < maxAttempts) {
          statusResponse = await pollAvatarStatus(avatarId);
          if (!statusResponse) {
            break;
          }

          if (statusResponse) {
            // Create a poll result format compatible with the existing setPollResult
            const pollResult = {
              state:
                statusResponse.status === "completed"
                  ? "COMPLETE"
                  : statusResponse.status === "failed"
                  ? "FAILED"
                  : "PROCESSING",
              progress:
                statusResponse.status === "completed"
                  ? 100
                  : statusResponse.status === "failed"
                  ? 0
                  : 50,
              url:
                statusResponse.status === "completed"
                  ? statusResponse.video_url
                  : undefined,
            };

            setPollResult(pollResult);

            if (statusResponse.status === "completed") {
              toast.success("Avatar creation complete!");
              setGeneratedAvatarUrl(statusResponse.video_url);
              setCalibrationVideoUrl(null);
              setName("");
              setGenerateVideoLoading(false);
              await fetchCredits(); // Fetch credits on success
              setAvatarViewMode("list"); // Switch view to list on success
              setPollResult(null);
              return statusResponse;
            } else if (statusResponse.status === "failed") {
              toast.error("Avatar creation failed!");
              setGenerateVideoLoading(false);
              return null;
            }
          }

          attempts++;
          await new Promise((resolve) => setTimeout(resolve, pollInterval));
        }

        toast.error("Polling timed out.");
        setGenerateVideoLoading(false);
        return null;
      }

      setGenerateVideoLoading(false);
      return null;
    } catch (error: unknown) {
      let errorMessage = "Error in generating avatar";
      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError;
        const errorResponse = axiosError.response?.data as ApiErrorResponse;
        if (errorResponse?.errors) {
          errorMessage += `: ${JSON.stringify(errorResponse.errors)}`;
        } else if (axiosError.message) {
          errorMessage += `: ${axiosError.message}`;
          const backendError = axiosError.response?.data as { error?: string };
          if (backendError?.error) {
            toast.error(`Backend Error: ${backendError.error}`);
          } else {
            toast.error("Avatar Generation Failed");
          }
        }
        console.error("Generate Avatar Error:", axiosError);
      } else if (error instanceof Error) {
        errorMessage += `: ${error.message}`;
        console.error("Generate Avatar Error:", error);
      } else {
        console.error("Generate Avatar Error:", error);
      }
      toast.error(errorMessage);
      setGenerateVideoLoading(false);
      return null;
    }
  };

  return (
    <Button
      disabled={handleButtonDisabled()}
      onClick={generateAvatar}
      className="text-white sm:font-bold md:text-xl sm:text-lg bg-gradient-to-tr from-brand-accent-blue via-brand-button-start to-brand-button-end py-7 sm:px-4 px-1 w-full hover:scale-105 transition-all ease-in-out min-w-fit"
    >
      {generateVideoLoading ? (
        "Creating Avatar..."
      ) : (
        <p className="flex sm:flex-row flex-col sm:gap-4 gap-1 items-center justify-center">
          Start Avatar Creation{" "}
          <span className="flex justify-center items-center gap-2">
            <FaCoins /> 10{" "}
          </span>
        </p>
      )}
    </Button>
  );
};

export default GenerateAvatarButton;
