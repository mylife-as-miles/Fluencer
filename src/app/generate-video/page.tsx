"use client";

import React, { useRef, useState } from "react";
import { uploadToCloudinary } from "@/lib/cloudinary";
import api from "@/lib/api";
import Cookies from "js-cookie";
import { toast } from "sonner";
import { motion } from "framer-motion";
import VideoGenerationSection from "@/components/VideoGenerationComponents/VideoGenerationSection";
import VideoPreviewSection from "@/components/VideoGenerationComponents/VideoPreviewSection";

export default function GenerateVideo() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const styles = ["Image To Video", "Text To Video"];
  const [activeStyle, setActiveStyle] = useState("Image To Video");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [scriptText, setScriptText] = useState<string>("");
  const [selectedModel, setSelectedModel] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  interface ApiError extends Error {
    response?: {
      status?: number;
      data?: {
        error?: string;
        error_details?: string;
      };
    };
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      const urls: string[] = await uploadToCloudinary(files);
      if (urls.length === 0) {
        toast.error("Image upload failed");
        return;
      }

      setImageUrl(urls[0]);
      toast.success("Image uploaded successfully!");
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err: unknown) {
      toast.error("Image upload failed");
      console.error("Error uploading image:", err);
    } finally {
      setUploading(false);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleClearImage = () => {
    setImageUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const generateVideo = async () => {
    if (!scriptText) {
      toast.error("Please enter a prompt");
      return;
    }

    if (activeStyle === "Image To Video" && !imageUrl) {
      toast.error("Please upload an image");
      return;
    }

    if (!selectedModel) {
      toast.error("Please select a model");
      return;
    }

    setIsGenerating(true);

    try {
      const csrfToken = Cookies.get("csrf_token");
      let endpoint = "";
      let requestBody = {};

      // Determine the endpoint based on model and style
      if (selectedModel === "kling2.1") {
        endpoint =
          activeStyle === "Image To Video"
            ? "/api/videogenerator/i2v/kling-master/"
            : "/api/videogenerator/t2v/kling-master/";
      } else if (selectedModel === "minimax02") {
        endpoint =
          activeStyle === "Image To Video"
            ? "/api/videogenerator/i2v/minimax-hailuo/"
            : "/api/videogenerator/t2v/minimax-hailuo-t2v/";
      } else if (selectedModel === "veo3") {
        endpoint = "/api/videogenerator/t2v/veo3/";
      } else if (selectedModel === "seedance1.0") {
        endpoint =
          activeStyle === "Image To Video"
            ? "/api/videogenerator/i2v/seedance-pro/"
            : "/api/videogenerator/t2v/seedance-pro-t2v/";
      } else if (selectedModel === "wan2.1") {
        endpoint =
          activeStyle === "Image To Video"
            ? "/api/videogenerator/i2v/wan-pro/"
            : "/api/videogenerator/t2v/wan-pro/";
      } else if (selectedModel === "ltx-v095") {
        endpoint = "/api/videogenerator/t2v/ltx-v095/";
      } else if (selectedModel === "pika-v21") {
        endpoint = "/api/videogenerator/t2v/pika/";
      } else if (selectedModel === "veo2") {
        endpoint = "/api/videogenerator/t2v/veo2/";
      } else if (selectedModel === "framepack") {
        endpoint = "/api/videogenerator/i2v/framepack/";
      } else if (selectedModel === "hunyuan") {
        endpoint = "/api/videogenerator/i2v/hunyuan/";
      } else if (selectedModel === "luma-ray2-flash") {
        endpoint = "/api/videogenerator/i2v/luma-ray2-flash/";
      }

      // Prepare the request body
      if (selectedModel === "ltx-v095") {
        // LTX v0.95 specific parameters
        requestBody = {
          prompt: scriptText,
          aspect_ratio: "16:9", // Default aspect ratio, could be made configurable
        };
      } else if (selectedModel === "pika-v21") {
        // Pika V2.1 specific parameters
        requestBody = {
          prompt: scriptText,
          duration: 3, // Default duration, could be made configurable
          aspect_ratio: "16:9", // Default aspect ratio, could be made configurable
        };
      } else if (selectedModel === "veo2") {
        // VEO2 specific parameters
        requestBody = {
          prompt: scriptText,
          aspect_ratio: "16:9", // Default aspect ratio, could be made configurable
          duration: "8s", // Default duration as per API spec
        };
      } else if (selectedModel === "framepack") {
        // Framepack specific parameters
        requestBody = {
          prompt: scriptText,
          image_url: imageUrl,
          resolution: "720p", // Default resolution as per API spec
        };
      } else if (selectedModel === "hunyuan") {
        // Hunyuan I2V specific parameters
        requestBody = {
          prompt: scriptText,
          image_url: imageUrl,
        };
      } else if (selectedModel === "luma-ray2-flash") {
        // Luma Ray2 Flash specific parameters
        requestBody = {
          prompt: scriptText,
          image_url: imageUrl,
          resolution: "720p", // Default resolution as per API spec
        };
      } else {
        // Standard request body for other models
        requestBody =
          activeStyle === "Image To Video"
            ? { prompt: scriptText, image_url: imageUrl }
            : { prompt: scriptText };
      }

      const response = await api.post(endpoint, requestBody, {
        headers: {
          "X-CSRFTOKEN": csrfToken,
          "Content-Type": "application/json",
        },
      });

      if (response.data && response.data.task_id) {
        toast.success("Video generation started");
        await pollVideoStatus(response.data.task_id);
      } else {
        toast.error("Invalid response from server");
      }
    } catch (error: unknown) {
      console.error("Error generating video:", error);
      const errorMessage =
        (error as ApiError).response?.data?.error || (error as Error).message;
      toast.error(`Failed to generate video: ${errorMessage}`);
      setIsGenerating(false);
    }
  };

  const pollVideoStatus = async (taskId: string) => {
    const RETRY_DELAY = 5000;

    try {
      const csrfToken = Cookies.get("csrf_token");
      const isImageToVideo = activeStyle === "Image To Video";
      const statusEndpoint = isImageToVideo
        ? `/api/videogenerator/i2v/${taskId}/status/`
        : `/api/videogenerator/t2v/${taskId}/status/`;

      const response = await api.get(statusEndpoint, {
        headers: { "X-CSRFTOKEN": csrfToken },
      });

      const data = response.data;
      const status = data.status.toUpperCase();

      switch (status) {
        case "SUCCESS":
        case "COMPLETED":
          toast.success("Video generation completed");
          setIsGenerating(false);
          if (data.result?.video?.url) {
            setVideoUrl(data.result.video.url);
          } else if (data.result?.url) {
            setVideoUrl(data.result.url);
          } else {
            console.error("No video URL in response:", data);
            toast.error("Video generated but no URL returned");
          }
          break;

        case "SUBMITTED":
        case "PROCESSING":
        case "PENDING":
          toast.info(`Generating video... (${status.toLowerCase()})`, {
            id: "video-generation-progress",
            duration: 3000,
          });
          setTimeout(() => pollVideoStatus(taskId), RETRY_DELAY);
          break;

        case "FAILURE":
        case "FAILED":
          toast.error(
            `Generation failed: ${data.error_details || "Unknown error"}`
          );
          setIsGenerating(false);
          break;

        default:
          console.warn("Unusual status:", status);
          setTimeout(() => pollVideoStatus(taskId), RETRY_DELAY);
      }
    } catch (error: unknown) {
      console.error("Polling error:", error);
      const apiError = error as ApiError;

      if (apiError.response?.status === 404) {
        toast.error("This generation session expired");
      } else {
        console.log("Retrying after network error...");
        setTimeout(() => pollVideoStatus(taskId), RETRY_DELAY);
      }
    }
  };

  return (
    <div className="w-full min-h-screen bg-brand-background hide-scrollbar">
      <div className="flex md:flex-row flex-col p-2 md:p-10 gap-4 hide-scrollbar md:h-[90vh]">
        <VideoGenerationSection
          activeStyle={activeStyle}
          setActiveStyle={setActiveStyle}
          selectedModel={selectedModel}
          setSelectedModel={setSelectedModel}
          imageUrl={imageUrl}
          uploading={uploading}
          scriptText={scriptText}
          setScriptText={setScriptText}
          isGenerating={isGenerating}
          onGenerateVideo={generateVideo}
          onUploadClick={handleUploadClick}
          onClearImage={handleClearImage}
          fileInputRef={fileInputRef}
          onFileUpload={handleFileUpload}
        />

        <VideoPreviewSection
          videoUrl={videoUrl}
          imageUrl={imageUrl}
          isGenerating={isGenerating}
        />
      </div>
    </div>
  );
}
