import { create } from "zustand";
import { toast } from "sonner";
import api from "@/lib/api";
import axios, { AxiosError } from "axios";
import useLoadingStore from "@/lib/loadingStore";

export interface MyAvatar {
  _id: string;
  name: string;
  base_video: string;
  createdAt: string;
  gender?: string;

  type?: string;
  width?: number;
  height?: number;
  isExclusive?: boolean;
  wl_model?: string;
  user_photo_twin_id?: string;
  user_photo_twin_image_id?: string;
  user_video_twin_id?: string;
  user_video_twin_training_model?: string;
  background_img?: string;
  background_color?: string;
  people_img?: string;
  lang?: string[];
  video_cover?: string;
}

export interface SubmitMyAvatarVideoPayload {
  title: string;
  anchor_id: string;
  anchor_type: number;
  audioSrc: string;
  resolution: number;
  web_bg_width: number;
  web_bg_height: number;
  web_people_width: number;
  web_people_height: number;
  web_people_x: number;
  web_people_y: number;
  isSkipRs: boolean;
  isCaptionEnabled: boolean;
  captionAlign?: {
    language: string;
    PrimaryColour: string;
    OutlineColour: string;
    BorderStyle: number;
    BackColour: string;
    FontName: string;
    Fontsize: number;
    subtitle_position: number;
  };
  msg: string;
}

interface SendTTSPayload {
  msg: string;
  tts_id?: string;      // Use built-in TTS voice
  user_voice_id?: string; // Use cloned voice
  speechRate?: number;
  country?: string; // Required when user_voice_id provided
  region?: string;  // Required when user_voice_id provided
}

// Response type for AWS result endpoint
interface AwsResultResponse {
  status: string;
  result: string;
  process?: number;
}

interface MyAvatarState {
  avatars: MyAvatar[];
  isLoading: boolean;
  error: string | null;
  fetchAvatars: () => Promise<void>;
  continueTraining: (avatarId: string) => Promise<boolean>;
  removeAvatar: (avatarId: string) => Promise<boolean>;
  submitMyAvatarVideo: (
    payload: SubmitMyAvatarVideoPayload
  ) => Promise<boolean>; // Changed return type
  isOnMyAvatarSection: boolean;
  setIsOnMyAvatarSection: (value: boolean) => void;
  selectedAvatar: MyAvatar | null;
  setSelectedAvatar: (avatar: MyAvatar | null) => void;
  myVideoAvatar: MyAvatar | null;
  setMyVideoAvatar: (avatar: MyAvatar | null) => void;
  audioSrc: string;
  msg: string;
  isSkipRs: boolean;
  isCaptionEnabled: boolean;
  setAudioSrc: (audioSrc: string) => void;
  setMsg: (msg: string) => void;
  setIsSkipRs: (isSkipRs: boolean) => void;
  setIsCaptionEnabled: (isCaptionEnabled: boolean) => void;
  userVoiceId: string;
  setUserVoiceId: (userVoiceId: string) => void;
  sendTTS: (payload: SendTTSPayload) => Promise<boolean>;
  avatarViewMode: "create" | "list"; // Add view mode state
  setAvatarViewMode: (mode: "create" | "list") => void; // Add setter for view mode
  pollVideoStatus: (videoId: string) => Promise<void>; // Added this line
  // Store the latest AWS result response for a video
  awsResult: AwsResultResponse | null;
  setAwsResult: (awsResult: AwsResultResponse | null) => void;
  captionAlign: typeof defaultCaptionAlign;
  setCaptionAlign: (captionAlign: typeof defaultCaptionAlign) => void;
  hasOpenedCaptionSettings: boolean;
  setHasOpenedCaptionSettings: (opened: boolean) => void;
}

// Helper function to display Axios error response body
const showAxiosErrorToast = (error: unknown, defaultMessage: string) => {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError;
    if (axiosError.response?.data) {
      try {
        const message =
          typeof axiosError.response.data === "string"
            ? axiosError.response.data
            : JSON.stringify(axiosError.response.data);
        const displayMessage =
          message.length > 150 ? message.substring(0, 147) + "..." : message;
        toast.error(`Error: ${displayMessage}`);
      } catch (e) {
        console.error("Failed to stringify error response data for toast:", e);
        toast.error(defaultMessage + " (Details unavailable)");
      }
    } else if (axiosError.message) {
      toast.error(axiosError.message);
    } else {
      toast.error(defaultMessage);
    }
  } else {
    toast.error(defaultMessage);
  }
};

const POLLING_INTERVAL = 5000; // 5 seconds
const MAX_POLLING_ATTEMPTS = 120; // 5000ms * 120 = 600,000ms = 10 minutes

// Default captionAlign for new videos
export const defaultCaptionAlign = {
  language: "en-US",
  PrimaryColour: "rgba(255, 255, 255, 1)",
  OutlineColour: "rgba(0, 0, 0, 1)",
  BorderStyle: 4,
  BackColour: "rgba(0, 0, 0, 0.5)",
  FontName: "Arial",
  Fontsize: 50,
  subtitle_position: 0.85,
};

export const useMyAvatarStore = create<MyAvatarState>((set, get) => ({
  avatars: [],
  isLoading: false,
  error: null,
  isOnMyAvatarSection: false,
  selectedAvatar: null,
  setSelectedAvatar: (avatar: MyAvatar | null) =>
    set({ selectedAvatar: avatar }),
  setIsOnMyAvatarSection: (value: boolean) =>
    set({ isOnMyAvatarSection: value }),

  myVideoAvatar: null,
  setMyVideoAvatar: (avatar: MyAvatar | null) => set({ myVideoAvatar: avatar }),
  audioSrc: "",
  msg: "",
  isSkipRs: false,
  isCaptionEnabled: false,
  setAudioSrc: (audioSrc: string) => set({ audioSrc }),
  setMsg: (msg: string) => set({ msg }),
  setIsSkipRs: (isSkipRs: boolean) => set({ isSkipRs }),
  setIsCaptionEnabled: (isCaptionEnabled: boolean) => set({ isCaptionEnabled }),
  userVoiceId: "",
  setUserVoiceId: (userVoiceId: string) => set({ userVoiceId }),
  avatarViewMode: "create", // Initialize view mode
  setAvatarViewMode: (mode: "create" | "list") => set({ avatarViewMode: mode }), // Implement setter

  // Initialize awsResult state and setter
  awsResult: null,
  setAwsResult: (awsResult) => set({ awsResult }),

  // Add captionAlign state and setter
  captionAlign: defaultCaptionAlign,
  setCaptionAlign: (captionAlign) => set({ captionAlign }),

  hasOpenedCaptionSettings: false,
  setHasOpenedCaptionSettings: (opened) =>
    set({ hasOpenedCaptionSettings: opened }),

  fetchAvatars: async () => {
    set({ isLoading: true, error: null });

    try {
      const response = await api.get("/api/myavatar/list/");
      const avatarsData = response.data as MyAvatar[];
      set({ avatars: avatarsData, isLoading: false });
      // Set initial mode based on fetched avatars
      if (avatarsData.length > 0) {
        set({ avatarViewMode: "list" });
      } else {
        set({ avatarViewMode: "create" });
      }
    } catch (error) {
      console.error("Error fetching avatars:", error);
      showAxiosErrorToast(error, "Failed to fetch avatars."); // Use helper
      set({
        error: error instanceof Error ? error.message : "Unknown error",
        isLoading: false,
        avatarViewMode: "create", // Default to create on error
      });
    }
  },

  continueTraining: async (avatarId: string) => {
    set({ isLoading: true, error: null });
    try {
      await api.post("/api/myavatar/continue-training/", { _id: avatarId });

      // Refresh the list after successful operation
      await get().fetchAvatars();
      return true;
    } catch (error) {
      console.error("Error continuing training:", error);
      showAxiosErrorToast(error, "Failed to continue training."); // Use helper
      return false;
    }
  },

  removeAvatar: async (avatarId: string) => {
    set({ isLoading: true, error: null });
    try {
      await api.post("/api/myavatar/remove/", { _id: avatarId });

      // Refresh the list after successful removal
      await get().fetchAvatars();
      return true;
    } catch (error) {
      console.error("Error removing avatar:", error);
      showAxiosErrorToast(error, "Failed to remove avatar."); // Use helper
      return false;
    }
  },

  submitMyAvatarVideo: async (
    payload: SubmitMyAvatarVideoPayload
  ): Promise<boolean> => {
    // Changed return type
    try {
      const response = await api.post(
        "/api/talkingavatar/submit-my-video/",
        payload
      );
      // Expecting response like {_id: "string"}
      if (response.data && response.data._id) {
        const videoId = response.data._id;
        toast.success(
          "Video processing initiated. You will be notified when it is ready."
        );
        // Don't await pollVideoStatus, let it run in the background
        get().pollVideoStatus(videoId);
        return true;
      } else {
        toast.error(
          "Failed to initiate video processing: Invalid response from server."
        );
        console.error("Invalid response from /submit-my-video:", response.data);
        return false;
      }
    } catch (error) {
      console.error("Error submitting video generation request:", error);
      showAxiosErrorToast(error, "Failed to submit video generation request.");
      return false;
    }
  },

  pollVideoStatus: async (videoId: string) => {
    // Show loading UI while polling
    useLoadingStore.getState().setGenerateVideoLoading(true);
    let attempts = 0;
    const intervalId = setInterval(async () => {
      if (attempts >= MAX_POLLING_ATTEMPTS) {
        useLoadingStore.getState().setGenerateVideoLoading(false);
        clearInterval(intervalId);
        toast.warning(
          `Video processing timed out. Please check your gallery later.`
        );
        return;
      }
      attempts++;

      try {
        const response = await api.post("/api/talkingavatar/awsResult/", {
          _id: videoId,
        });

        const { status, result, process: videoProcess } = response.data;
        // Store the AWS result in state
        get().setAwsResult({ status, result, process: videoProcess });

        switch (status) {
          case "success":
            clearInterval(intervalId);
            useLoadingStore.getState().setGenerateVideoLoading(false);
            // toast.success(`Video ${videoId} is ready! URL: ${result}`, {
            //   duration: 10000,
            // });
            break;
          case "fail":
            clearInterval(intervalId);
            useLoadingStore.getState().setGenerateVideoLoading(false);
            toast.error(
              `Video generation failed for ID ${videoId}. Status: ${status}`
            );
            break;
          case "init":
          case "start":
          case "pending":
          case "process":
          case "copy":
            if (attempts % 6 === 0) {
              toast.info(
                `Video is still processing... Progress: ${videoProcess}%`
              );
            }
            break;
          default:
            console.warn(`Unknown video status for ${videoId}: ${status}`);
            break;
        }
      } catch (error) {
        console.error(`Error polling video status for ${videoId}:`, error);
        if (axios.isAxiosError(error)) {
          const axiosError = error as AxiosError;
          if (axiosError.response) {
            const { status } = axiosError.response;
            if (
              status === 400 ||
              status === 401 ||
              status === 403 ||
              status === 404 ||
              status === 503
            ) {
              clearInterval(intervalId);
              useLoadingStore.getState().setGenerateVideoLoading(false);
              toast.error(
                `Polling stopped for video due to server error (Status: ${status}). Please check logs or contact support.`
              );
              return; // Stop polling for these critical errors
            }
          }
        }
        // For other errors or if nearing max attempts, show a general error
        if (attempts >= MAX_POLLING_ATTEMPTS - 1) {
          toast.error(
            `Failed to get status for video after multiple attempts.`
          );
          clearInterval(intervalId);
          useLoadingStore.getState().setGenerateVideoLoading(false);
        }
      }
    }, POLLING_INTERVAL);
  },

  sendTTS: async (payload: SendTTSPayload): Promise<boolean> => {
    // Must provide at least one voice identifier
    if (!payload.tts_id && !payload.user_voice_id) {
      toast.error("Select a voice to continue.");
      return false;
    }
    // If using cloned voice, country and region are required
    if (payload.user_voice_id && (!payload.country || !payload.region)) {
      toast.error("Country and region are required when using a cloned voice.");
      return false;
    }

    // Clear previous audio source before making the request
    set({ audioSrc: "" });

    try {
      // Construct request payload
      const apiPayload: SendTTSPayload = {
        msg: payload.msg,
        // include identifiers if present
        ...(payload.tts_id ? { tts_id: payload.tts_id } : {}),
        ...(payload.user_voice_id ? { user_voice_id: payload.user_voice_id } : {}),
        speechRate: payload.speechRate || 1,
        // include locale info if present
        ...(payload.country ? { country: payload.country } : {}),
        ...(payload.region ? { region: payload.region } : {}),
      };

      // Make POST request to the correct endpoint
      const response = await api.post(
        "/api/talkingavatar/send_tts/",
        apiPayload // Send the cleaned payload
      );

      // Check response structure and code
      // Updated to check response.data.data for the audio URL
      if (response.data && response.data.code === 0 && response.data.data) {
        set({ audioSrc: response.data.data }); // Use response.data.data
        toast.success("TTS audio generated successfully.");
        return true;
      } else {
        // Handle cases where API returns 200 but indicates failure (e.g., code != 0 or data missing)
        const errorMessage =
          response.data?.message ||
          "Failed to generate TTS audio (API Error or invalid response).";
        toast.error(errorMessage);
        console.error(
          "TTS generation failed (API indicated error or invalid response):",
          response.data
        );
        return false;
      }
    } catch (error) {
      console.error("Error generating TTS audio:", error);
      showAxiosErrorToast(error, "Failed to generate TTS audio."); // Use helper
      return false;
    }
  },
}));
