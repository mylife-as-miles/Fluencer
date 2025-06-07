import { useRef, useState } from "react";
import { FiUpload, FiVideo, FiX } from "react-icons/fi";
import UploadBox from "./UploadBox";
import { useGenerateAvatarStore } from "@/lib/generateAvatarStore";
import {
  uploadMultipleFilesToSupabase,
  uploadFileToSupabase,
} from "@/lib/supabaseUploader";
import MoonLoader from "react-spinners/MoonLoader";
import { toast } from "sonner";
import axios, { AxiosError } from "axios";
import { ApiErrorResponse } from "@/lib/loadingStore";

const MyAvatarMediaUploader = () => {
  const photoInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const {
    calibrationImageUrls,
    addCalibrationImageUrls,
    setCalibrationVideoUrl,
    calibrationVideoUrl,
  } = useGenerateAvatarStore();

  const [isVideoUploading, setIsVideoUploading] = useState(false);

  const handlePhotoUploadChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      try {
        const bucketName = "fluencermedia";
        const imageUrls = await uploadMultipleFilesToSupabase(
          bucketName,
          files
        );
        addCalibrationImageUrls(imageUrls);
        toast.success("Images uploaded successfully!");
        if (photoInputRef.current) {
          photoInputRef.current.value = "";
        }
      } catch (error: unknown) {
        let errorMessage = "Failed to upload images";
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
          console.error("Failed to upload images:", axiosError);
          toast.error(errorMessage);
        } else if (error instanceof Error) {
          errorMessage += `: ${error.message}`;
          console.error("Failed to upload images:", error);
          toast.error(errorMessage);
        } else {
          console.error("Failed to upload images:", error);
          toast.error(errorMessage);
        }
      }
    }
  };

  const handleVideoUploadChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (file) {
      setIsVideoUploading(true);
      try {
        const bucketName = "fluencermedia";
        const videoUrl = await uploadFileToSupabase(bucketName, file);
        if (videoUrl) {
          setCalibrationVideoUrl(videoUrl);
          toast.success("Video uploaded successfully!");
        } else {
          throw new Error("Video upload failed");
        }
        if (videoInputRef.current) {
          videoInputRef.current.value = "";
        }
      } catch (error: unknown) {
        let errorMessage = "Failed to upload video";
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
          console.error("Failed to upload video:", axiosError);
          toast.error(errorMessage);
        } else if (error instanceof Error) {
          errorMessage += `: ${error.message}`;
          console.error("Failed to upload video:", error);
          toast.error(errorMessage);
        } else {
          console.error("Failed to upload video:", error);
          toast.error(errorMessage);
        }
      } finally {
        setIsVideoUploading(false);
      }
    }
  };

  const handleRemoveVideo = () => {
    setCalibrationVideoUrl(null);
  };

  return (
    <div className="rounded-lg p-8 space-y-6 lg:col-span-2 col-span-3 order-first lg:order-none h-full border border-blue-950/80 lg:border-none">
      <div>
        <h3 className="font-semibold text-purple-400/70">
          Step 1: Add your photos
        </h3>
        <div className="mt-2 space-y-2">
          <label
            htmlFor="photo-upload"
            className="block text-lg font-semibold mb-4"
          >
            Input Calibration Photos
          </label>
          <label
            htmlFor="photo-upload"
            className={`${
              calibrationImageUrls.length >= 6
                ? "cursor-not-allowed"
                : "cursor-pointer"
            }`}
          >
            <UploadBox
              title="Upload image files"
              description="Supported formats: jpg, png. Up to 10MB each"
              icon={<FiUpload className="h-6 w-6 text-purple-400/70" />}
            />
          </label>
          <input
            ref={photoInputRef}
            type="file"
            id="photo-upload"
            className="sr-only"
            multiple
            accept="image/png, image/jpeg"
            onChange={handlePhotoUploadChange}
            disabled={calibrationImageUrls.length >= 6}
          />
          {calibrationImageUrls.length >= 7 && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Maximum of 6 images uploaded.
            </p>
          )}
        </div>
      </div>

      <div className="flex-grow flex flex-col">
        <h3 className="font-semibold text-purple-400/70">
          Step 2: Add your video
        </h3>
        <div className="mt-2 relative flex-grow">
          <label
            htmlFor="video-upload"
            className="block text-lg font-semibold mb-4"
          >
            Input Video
          </label>
          {isVideoUploading ? (
            <div className="flex flex-col items-center justify-center h-full w-full text-white">
              <MoonLoader
                color="#A855F7"
                loading={isVideoUploading}
                size={30}
                aria-label="Loading Spinner"
                data-testid="loader"
              />
              <p className="text-brand-text-secondary">Uploading...</p>
            </div>
          ) : calibrationVideoUrl ? (
            <div className="relative w-full h-full overflow-hidden">
              <video
                src={calibrationVideoUrl}
                className="rounded-xl object-cover cursor-pointer aspect-square"
              />
              <button
                onClick={handleRemoveVideo}
                className="absolute top-1 right-1 bg-gray-800 bg-opacity-75 text-white rounded-full p-0.5 cursor-pointer shadow-md hover:bg-gray-700"
              >
                <FiX className="h-3 w-3" />
              </button>
            </div>
          ) : (
            <label
              htmlFor="video-upload"
              className="cursor-pointer w-full h-full flex items-center justify-center"
            >
              <UploadBox
                title="Upload video"
                description="Supported formats: mp4, mkv. Minimum 1 minute."
                icon={<FiVideo className="h-6 w-6 text-purple-400/70" />}
              />
            </label>
          )}
          <input
            ref={videoInputRef}
            type="file"
            id="video-upload"
            className="sr-only"
            accept="video/*"
            onChange={handleVideoUploadChange}
          />
        </div>
      </div>
    </div>
  );
};

export default MyAvatarMediaUploader;
