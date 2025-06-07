"use client";

import { Button } from "./ui/button";
import { useSpeechStore } from "@/lib/speechStore";
import useLoadingStore from "@/lib/loadingStore";
import { useAvatarStore } from "@/lib/avatarStore";
import { useAudioRecorder } from "@/contexts/AudioRecorderContext";
import api from "@/lib/api";
import Cookies from "js-cookie";
import { toast } from "sonner";
import { FaCoins } from "react-icons/fa";
import axios from "axios";
import useCreditStore from "@/lib/creditStore"; // Import the credit store

interface SubmitVideoResponse {
  operationId: string;
}

interface PollVideoResponse {
  url?: string;
  state: string;
  progress?: number;
}

const GenerateVideoButton = () => {
  const { setPollResult, generateVideoLoading, setGenerateVideoLoading } =
    useLoadingStore();
  const { scriptText, setScriptText, currentResolution } = useSpeechStore();
  const { videoAvatar, setVideoAvatar } = useAvatarStore();
  const { setShowVideoPlayer } = useAudioRecorder();
  const { fetchCredits } = useCreditStore();

  const handleButtonDisabled = () => {
    return scriptText.length < 10 || !videoAvatar;
  };

  const generateVideo = async (
    script: string,
    creatorName: string,
    resolution: string
  ) => {
    try {
      const submitVideo = async (): Promise<string | null> => {
        const url = "/api/talkingavatar/submit-video/";
        const payload = {
          script: script,
          creatorName: creatorName,
          resolution: resolution,
        };

        setGenerateVideoLoading(true);
        try {
          const csrfToken = Cookies.get("csrf_token");
          if (!csrfToken) {
            toast.error("CSRF token not found");
            return null;
          }

          const response = await api.post<SubmitVideoResponse>(url, payload, {
            headers: {
              "X-CSRFTOKEN": csrfToken,
            },
          });
          return response.data.operationId;
        } catch (error) {
          console.log(error);
          if (axios.isAxiosError(error) && error.response?.data?.error) {
            const backendErrors = error.response.data.error;
            console.log(backendErrors);
            toast.error(
              `Failed to submit video: ${JSON.stringify(backendErrors)}`
            );
          } else {
            toast.error("Failed to submit video");
          }
          console.info(error);
          return null;
        }
      };

      const pollVideo = async (
        operationId: string
      ): Promise<PollVideoResponse | null> => {
        const url = "/api/talkingavatar/poll-video/";
        const payload = {
          operationId: operationId,
        };

        try {
          const csrfToken = Cookies.get("csrf_token");
          if (!csrfToken) {
            toast.error("CSRF token not found");
            return null;
          }
          const response = await api.post<PollVideoResponse>(url, payload, {
            headers: {
              "X-CSRFTOKEN": csrfToken,
            },
          });
          return response.data;
        } catch (error) {
          if (axios.isAxiosError(error) && error.response?.data?.errors) {
            const backendErrors = error.response.data.errors;
            toast.error(
              `Failed to poll video: ${JSON.stringify(backendErrors)}`
            );
          } else {
            toast.error("Failed to poll video");
          }
          setGenerateVideoLoading(false);
          console.info(error);
          return null;
        }
      };

      const operationId = await submitVideo();
      if (operationId) {
        toast.success("Video submitted. Generating video...");
        let pollResult = null;
        let attempts = 0;
        const maxAttempts = 150;
        const pollInterval = 3000;

        while (attempts < maxAttempts) {
          pollResult = await pollVideo(operationId);
          if (!pollResult) {
            break;
          }
          if (pollResult) {
            setPollResult(pollResult);
            if (pollResult.state === "COMPLETE") {
              toast.success("Video generation complete!");
              setVideoAvatar(null);
              setScriptText("");
              setGenerateVideoLoading(false);
              setShowVideoPlayer(true);
              setPollResult(pollResult);
              await fetchCredits(); // Fetch credits on success
              return pollResult;
            } else if (pollResult.state === "FAILED") {
              toast.error("Video generation failed!");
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
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.data?.errors) {
        const backendErrors = error.response.data.errors;
        toast.error(`${JSON.stringify(backendErrors)}`);
      } else {
        toast.error("Error in generating video");
      }
      console.info(error);
      setGenerateVideoLoading(false);
      return null;
    }
  };

  return (
    <Button
      disabled={handleButtonDisabled()}
      onClick={() =>
        generateVideo(scriptText, videoAvatar!._id, currentResolution)
      }
      className="text-white font-bold sm:text-xl bg-gradient-to-tr from-brand-accent-blue via-brand-button-start to-brand-button-end sm:py-7 py-4 w-full hover:scale-105 transition-all ease-in-out"
    >
      {generateVideoLoading ? (
        "Generating..."
      ) : (
        <p className="flex gap-4 items-center justify-center">
          Generate video
          <span className="flex justify-center items-center gap-2">
            <FaCoins /> 1{" "}
          </span>
        </p>
      )}
    </Button>
  );
};

export default GenerateVideoButton;
