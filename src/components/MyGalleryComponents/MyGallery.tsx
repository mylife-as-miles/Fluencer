"use client";

import { useEffect } from "react";
import Cookies from "js-cookie";
import useLoadingStore from "@/lib/loadingStore";
import {
  useGenerateAvatarStore,
  GeneratedVideo,
} from "@/lib/generateAvatarStore";
import { toast } from "sonner";
import api from "@/lib/api";
import AvatarGrid from "./AvatarGrid";
import AvatarPreviewDialog from "./AvatarPreviewDialog";
import axios, { AxiosError } from "axios";
import { ApiErrorResponse } from "@/lib/loadingStore";
import EmptyGallery from "@/components/EmptyGallery";
import { TiWarningOutline } from "react-icons/ti";

const MyGallery = () => {
  const generatedAvatars = useGenerateAvatarStore(
    (state) => state.generatedAvatars
  );
  const setGeneratedAvatars = useGenerateAvatarStore(
    (state) => state.setGeneratedAvatars
  );
  const selectedAvatar = useGenerateAvatarStore(
    (state) => state.selectedAvatar
  );
  const setSelectedAvatar = useGenerateAvatarStore(
    (state) => state.setSelectedAvatar
  );
  const videoAvatar = useGenerateAvatarStore((state) => state.videoAvatar);
  const { startLoading, stopLoading } = useLoadingStore();

  useEffect(() => {
    const fetchGeneratedAvatars = async () => {
      startLoading();
      try {
        const response = await api.get<GeneratedVideo[]>(
          "/api/talkingavatar/generated-videos/",
          {
            headers: {
              Authorization: `Bearer ${Cookies.get("access_token")}`,
            },
          }
        );

        if (response.data) {
          stopLoading();
          toast.success("Generated videos fetched successfully");
          setGeneratedAvatars(response.data);
        } else {
          stopLoading();
          console.error(
            "Generated videos data is not in the expected format:",
            response.data
          );
          toast.error("Generated videos data is not in the expected format");
        }
      } catch (error: unknown) {
        let errorMessage = "Error fetching generated videos";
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
          console.error("Error fetching generated videos:", axiosError);
          toast.error(errorMessage);
        } else if (error instanceof Error) {
          errorMessage += `: ${error.message}`;
          console.error("Error fetching generated videos:", error);
          toast.error(errorMessage);
        } else {
          console.error("Error fetching generated videos:", error);
          toast.error(errorMessage);
        }
        stopLoading();
      } finally {
        stopLoading();
      }
    };

    fetchGeneratedAvatars();
  }, [setGeneratedAvatars, startLoading, stopLoading]);

  return (
    <div className="bg-transparent">
      {generatedAvatars && generatedAvatars.length > 0 ? (
        <>
          <div className="p-2 bg-transparent text-purple-400/70 rounded">
            <TiWarningOutline className="inline text-center text-2xl mr-2 mb-1"/>
            <strong>Notice:</strong> Your videos will expire 7 days after
            creation. Please download them on time.
          </div>
          <AvatarGrid
            avatars={generatedAvatars}
            setSelectedAvatar={setSelectedAvatar}
            videoAvatar={videoAvatar}
          />
          <AvatarPreviewDialog
            selectedAvatar={selectedAvatar}
            setSelectedAvatar={setSelectedAvatar}
          />
        </>
      ) : (
        <EmptyGallery />
      )}
    </div>
  );
};

export default MyGallery;
