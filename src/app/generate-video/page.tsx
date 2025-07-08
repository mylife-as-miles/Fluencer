"use client";

import React, { useRef, useState } from "react";
import { uploadToCloudinary } from "@/lib/cloudinary";
import api from "@/lib/api";
import Cookies from "js-cookie";
import { Loader } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import SimpleTextArea from "@/components/SimpleTextArea";
import { BeautifulUploadArea } from "@/components/VideoGenerationComponents/BeautifulUploadArea";
import { VideoPreview } from "@/components/VideoGenerationComponents/VideoPreview";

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
    <motion.div
      className="w-full min-h-fit h-[90vh] items-start justify-center bg-brand-background hide-scrollbar text-white p-4 py-10"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <h2 className="text-3xl font-bold">Video Generation</h2>
      <div className="w-full h-[0.025rem] my-3 bg-muted-foreground" />
      <p className="text-sm text-muted-foreground">
        Create cinematic sequences with consistent characters and smooth motion
        from a single prompt and image.
      </p>

      <div className="flex flex-col my-6 gap-2">
        <div className="flex gap-3 w-full items-center justify-center mt-6">
          {styles.map((style) => (
            <motion.button
              key={style}
              onClick={() => setActiveStyle(style)}
              className={`text-white px-4 w-full py-2 rounded-lg transition-all ${
                activeStyle === style
                  ? "bg-brand-button-start"
                  : "border border-brand-border bg-slate-900"
              }`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {style}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Model Selection */}
      <Select onValueChange={(value) => setSelectedModel(value)}>
        <SelectTrigger className="w-[200px] sm:w-[250px] ml-0 sm:ml-4 my-6 border-brand-border border bg-transparent">
          <SelectValue placeholder="Select a Model" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>AI Models</SelectLabel>
            <SelectItem
              value="wan2.1"
              className="focus:bg-brand-input-background focus:text-brand-text-secondary"
            >
              Wan 2.1 Pro
            </SelectItem>
            <SelectItem
              value="veo3"
              className="focus:bg-brand-input-background focus:text-brand-text-secondary"
            >
              {activeStyle === "Text To Video" ? "Veo 3.0" : ""}
            </SelectItem>
            <SelectItem
              value="kling2.1"
              className="focus:bg-brand-input-background focus:text-brand-text-secondary"
            >
              Kling 2.1 Master
            </SelectItem>
            <SelectItem
              value="minimax02"
              className="focus:bg-brand-input-background focus:text-brand-text-secondary"
            >
              Minimax 02
            </SelectItem>
            <SelectItem
              value="seedance1.0"
              className="focus:bg-brand-input-background focus:text-brand-text-secondary"
            >
              Seedance 1.0 Pro
            </SelectItem>
            {activeStyle === "Text To Video" && (
              <>
                <SelectItem
                  value="ltx-v095"
                  className="focus:bg-brand-input-background focus:text-brand-text-secondary"
                >
                  LTX v0.95
                </SelectItem>
                <SelectItem
                  value="pika-v21"
                  className="focus:bg-brand-input-background focus:text-brand-text-secondary"
                >
                  Pika V2.1
                </SelectItem>
                <SelectItem
                  value="veo2"
                  className="focus:bg-brand-input-background focus:text-brand-text-secondary"
                >
                  Veo 2
                </SelectItem>
              </>
            )}
            {activeStyle === "Image To Video" && (
              <>
                <SelectItem
                  value="framepack"
                  className="focus:bg-brand-input-background focus:text-brand-text-secondary"
                >
                  Framepack
                </SelectItem>
                <SelectItem
                  value="hunyuan"
                  className="focus:bg-brand-input-background focus:text-brand-text-secondary"
                >
                  Hunyuan I2V
                </SelectItem>
                <SelectItem
                  value="luma-ray2-flash"
                  className="focus:bg-brand-input-background focus:text-brand-text-secondary"
                >
                  Luma Ray2 Flash
                </SelectItem>
              </>
            )}
          </SelectGroup>
        </SelectContent>
      </Select>

      <div className="mx-auto w-full max-w-7xl min-h-fit h-[60vh] items-start justify-center bg-brand-background hide-scrollbar text-white p-4">
        {/* Content Area */}
        <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 mx-auto w-full">
          {/* Left: Image and prompt */}
          <div className="flex-1 max-w-full lg:max-w-[45%] flex flex-col gap-4">
            {/* Image Upload Section */}
            {activeStyle === "Image To Video" && (
              <motion.div
                className="space-y-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <div className="flex flex-col ">
                  <h2 className="text-xl font-bold">Character Image</h2>
                  <p className="text-sm text-slate-300">
                    It is recommended that your character is against a white or
                    plain background for best results.
                  </p>
                </div>

                <BeautifulUploadArea
                  imageUrl={imageUrl}
                  uploading={uploading}
                  onUpload={handleUploadClick}
                  onClear={handleClearImage}
                />

                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </motion.div>
            )}

            {/* Prompt Section */}
            <motion.div
              className="flex flex-col mt-3 lg:mt-0 justify-center bg-transparent rounded-lg border-none p-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <SimpleTextArea
                characterLimit={2000}
                value={scriptText}
                onChange={setScriptText}
                placeholder="Describe the video you want to generate..."
              />
            </motion.div>

            <p className="text-sm text-muted-foreground">
              Describe the scene, character actions, camera angles, and any
              specific details you want to see in the video.
            </p>

            {/* Generate Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Button
                onClick={generateVideo}
                disabled={
                  isGenerating ||
                  !scriptText ||
                  (activeStyle === "Image To Video" && !imageUrl) ||
                  !selectedModel
                }
                className="text-white font-bold sm:text-xl bg-gradient-to-tr from-brand-accent-blue via-brand-button-start to-brand-button-end sm:py-7 py-4 w-full hover:scale-105 transition-all ease-in-out"
              >
                <AnimatePresence mode="wait">
                  {isGenerating ? (
                    <motion.div
                      key="generating"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center gap-2"
                    >
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{
                          duration: 1,
                          repeat: Infinity,
                          ease: "linear",
                        }}
                      >
                        <Loader className="w-6 h-6 text-purple-500" />
                      </motion.div>
                      <span>Generating...</span>
                    </motion.div>
                  ) : (
                    <motion.span
                      key="generate"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      Generate Video
                    </motion.span>
                  )}
                </AnimatePresence>
              </Button>
            </motion.div>
          </div>

          {/* Right: Video Preview */}
          <motion.div
            className="flex-1 max-w-full lg:max-w-[55%] mt-4 lg:mt-0"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <VideoPreview
              videoUrl={videoUrl}
              imageUrl={imageUrl ? imageUrl : ""}
              isGenerating={isGenerating}
            />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
