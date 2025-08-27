"use client";

import React, { useRef, useState } from "react";
import { uploadToCloudinary } from "@/lib/cloudinary";
import {
  PlusIcon,
  ZapIcon,
  X,
  Download,
  Loader,
  Smartphone,
  Tablet,
  Laptop as LaptopMinimal,
  Expand,
} from "lucide-react";
import AvatarPickerDialog from "@/components/MyAdsComponents/AvatarPickerDialog";
import { Button } from "@/components/ui/button";
import { BsArrowRepeat } from "react-icons/bs";
import { GenerateVideoDialog } from "@/components/MyAdsComponents/GenerateVideoDialog";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { ImageUploadArea } from "@/components/MyAdsComponents/ImageUploadArea";
import { AvatarUploadArea } from "@/components/MyAdsComponents/AvatarUploadArea";
import { PulseLoader } from "@/components/LoadingAnimations";
import { EmptyState } from "@/components/EmptyState";
import { Sparkles } from "lucide-react";
import api from "@/lib/api";
import Image from "next/image";
import SimpleTextArea from "@/components/SimpleTextArea";

interface AspectRatioOption {
  label: string;
  value: string;
  icon: React.ReactNode;
}

interface ApiError extends Error {
  response?: {
    status?: number;
    data?: {
      error?: string;
      error_details?: string;
    };
  };
}

interface GeneratedImageObject {
  url?: string;
  image_url?: string; // some backends might use image_url
  width?: number;
  height?: number;
  content_type?: string;
  [key: string]: unknown;
}

export default function MyAdsGenerator(): React.ReactNode {
  const [scriptText, setScriptText] = useState<string>("");
  const [avatarDialogOpen, setAvatarDialogOpen] = useState<boolean>(false);
  const [selectedAvatarUrl, setSelectedAvatarUrl] = useState<string | null>(
    null
  );
  const [uploading, setUploading] = useState<boolean>(false);
  const [generateVideo, setGenerateVideo] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  const handleGenerateVideo = (): void => {
    setGenerateVideo(true);
  };

  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [productImages, setProductImages] = useState<string[]>([]);
  const [extraImages, setExtraImages] = useState<string[]>([]);

  const productFileInputRef = useRef<HTMLInputElement>(null);
  const extraFileInputRef = useRef<HTMLInputElement>(null);
  const [expanded, setExpanded] = useState<boolean>(false);
  const [aspectRatio, setAspectRatio] = useState<string>("16:9");

  const previewImage = imageUrl;

  const aspectRatioOptions: AspectRatioOption[] = [
    {
      label: "16:9",
      value: "16:9",
      icon: <LaptopMinimal className="inline size-4 mr-1" />,
    },
    {
      label: "1:1",
      value: "1:1",
      icon: <Tablet className="inline size-4 mr-1" />,
    },
    {
      label: "9:16",
      value: "9:16",
      icon: <Smartphone className="inline size-4 mr-1" />,
    },
  ];

  const handleExpand = (): void => setExpanded(true);
  const handleCloseExpand = (): void => setExpanded(false);

  const handleProductFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const urls: string[] = await uploadToCloudinary(files);
      setProductImages((prev: string[]) => [...prev, ...urls]);
      toast.success("Image uploaded successfully!");
      if (productFileInputRef.current) productFileInputRef.current.value = "";
    } catch (err: unknown) {
      toast.error("Image upload failed");
      console.log("Error uploading image:", err);
    } finally {
      setUploading(false);
    }
  };

  const handleExtraFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const urls: string[] = await uploadToCloudinary(files);
      setExtraImages((prev: string[]) => [...prev, ...urls]);
      toast.success("Image uploaded successfully!");
      if (extraFileInputRef.current) extraFileInputRef.current.value = "";
    } catch (err: unknown) {
      toast.error("Image upload failed");
      console.log("Error uploading image:", err);
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (): Promise<void> => {
    if (!previewImage) return;

    // Try to fetch the image as a blob and force a download. This works even for
    // images that would otherwise open in a new tab. If fetch fails (CORS or
    // network), fall back to opening the image in a new tab so the user can
    // manually save it.
    try {
      const res = await fetch(previewImage);
      if (!res.ok) throw new Error(`Failed to fetch image: ${res.status}`);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;

      // Try to derive a filename from the URL; default to preview.png
      const filenameMatch = (previewImage || "").split("/").pop();
      const filename = filenameMatch
        ? filenameMatch.split("?")[0]
        : "preview.png";
      a.download = filename || "preview.png";

      document.body.appendChild(a);
      a.click();
      a.remove();
      // Release memory
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download failed, opening image in new tab instead:", err);
      // Fallback: open image in new tab so user can save it manually
      window.open(previewImage, "_blank", "noopener,noreferrer");
    }
  };

  const handleGenerateImage = async () => {
    setIsGenerating(true);

    try {
      // Filter out empty/invalid URLs and ensure we have valid images
      const validImages = [
        ...(selectedAvatarUrl ? [selectedAvatarUrl] : []),
        ...productImages,
        ...extraImages,
      ].filter((url) => url && url.trim() !== "" && url.startsWith("http"));

      // Check if we have at least one valid image
      if (validImages.length === 0) {
        toast.error("Please upload at least one image before generating");
        setIsGenerating(false);
        return;
      }

      // Validate prompt
      if (!scriptText || scriptText.trim() === "") {
        toast.error("Please enter a prompt before generating");
        setIsGenerating(false);
        return;
      }

      // Prepare the request payload according to API spec
      const payload = {
        prompt: scriptText.trim(),
        aspect_ratio: aspectRatio || "1:1", // Ensure aspect_ratio has a default
        // Backend expects `image_urls` (validation error showed this field required).
        // Keep `input_images` for backward compatibility.
        input_images: validImages,
        image_urls: validImages,
        output_format: "png",
        safety_tolerance: 2,
      };

      console.log("🚀 Sending payload:", payload); // Debug log

      // Make the API call to submit the task
      const response = await api.post(
        "/api/myproduct/multi-image-list/generate/",
        payload
      );

      console.log("📥 Response:", response.data); // Debug log

      if (response.data?.task_id) {
        toast.success("Image generation started");
        // Start polling for the task status
        await pollImageStatus(response.data.task_id);
      } else {
        toast.error("Failed to start image generation");
        setIsGenerating(false);
      }
    } catch (err: unknown) {
      console.error("❌ Error generating image:", err);

      const error = err as ApiError;

      // User-friendly error messages
      let userMessage = "Failed to generate image";

      if (error.response?.status === 400) {
        userMessage =
          "Please check your inputs and try again. Make sure your images are clear and your prompt is descriptive.";
      } else if (error.response?.status === 401) {
        userMessage = "Authentication failed. Please log in and try again.";
      } else if (error.response?.status === 500) {
        userMessage =
          "Our image generation service is temporarily unavailable. Please try again in a few moments.";
      } else if (error.response?.status === 429) {
        userMessage =
          "You're generating images too quickly! Please wait a moment before trying again.";
      } else if (error.response?.status === 413) {
        userMessage =
          "Your images are too large. Please use smaller images and try again.";
      } else if (error.response?.data?.error_details) {
        if (error.response.data.error_details.includes("safety")) {
          userMessage =
            "Your content didn't pass our safety guidelines. Please try a different prompt or images.";
        } else if (error.response.data.error_details.includes("validation")) {
          userMessage =
            "There's an issue with your input format. Please check your images and prompt.";
        }
      } else if (!navigator.onLine) {
        userMessage =
          "Connection issue detected. Please check your internet and try again.";
      }

      toast.error(userMessage);
      setIsGenerating(false);
    }
  };

  const pollImageStatus = async (taskId: string) => {
    const RETRY_DELAY = 3000; // Poll every 3 seconds

    const poll = async () => {
      try {
        const response = await api.get(
          `/api/myproduct/multi-image-list/${taskId}/status/`
        );
        const data = response.data;

        console.log("📊 Task status:", data); // Debug log

        const status = data.status?.toUpperCase();

        switch (status) {
          case "SUCCESS":
          case "COMPLETED":
            toast.success("Image generation completed");
            setIsGenerating(false);

            try {
              const result = data.result || {};

              // Prefer the documented `result.images` array (objects with `url`)
              let foundUrl: string | null = null;

              if (Array.isArray(result.images) && result.images.length > 0) {
                const firstImage = result.images[0] as GeneratedImageObject;
                foundUrl = firstImage.url || firstImage.image_url || null;
              }

              // Fallback to `result.output` which some endpoints may return
              if (!foundUrl && result.output) {
                const out = Array.isArray(result.output)
                  ? result.output[0]
                  : result.output;

                if (typeof out === "string") {
                  foundUrl = out;
                } else if (out && typeof out === "object") {
                  foundUrl = out.url || out.image_url || null;
                }
              }

              if (foundUrl) {
                console.log(
                  "✅ Extracted image URL from task result:",
                  foundUrl
                );
                setImageUrl(foundUrl);
              } else {
                console.error("No image URL found in task result:", data);
                toast.error("Image generated but no URL returned");
              }
            } catch (e) {
              console.error(
                "Error extracting image URL from task result:",
                e,
                data
              );
              toast.error("Image generated but failed to read output");
            }

            break;

          case "SUBMITTED":
          case "PROCESSING":
          case "PENDING":
          case "IN_PROGRESS":
            toast.info(`Generating image... (${status.toLowerCase()})`, {
              id: "image-generation-progress",
              duration: 2000,
            });

            // Continue polling without retry limit
            setTimeout(poll, RETRY_DELAY);
            break;

          case "FAILURE":
          case "FAILED":
            toast.error(
              `Generation failed: ${
                data.error_details || data.result?.error || "Unknown error"
              }`
            );
            setIsGenerating(false);
            break;

          default:
            console.warn("Unusual status:", status, data);
            // Continue polling for unusual statuses too
            setTimeout(poll, RETRY_DELAY);
        }
      } catch (error: unknown) {
        console.error("Polling error:", error);
        const apiError = error as ApiError;

        if (apiError.response?.status === 404) {
          toast.error("Generation session not found. Please try again.");
          setIsGenerating(false);
        } else {
          console.log("Retrying after network error...");
          // Continue polling even after network errors
          setTimeout(poll, RETRY_DELAY);
        }
      }
    };

    // Start polling
    poll();
  };

  return (
    <motion.main
      className="w-full min-h-fit h-[90vh] items-start justify-center bg-brand-background hide-scrollbar text-white p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header */}
      <div className="flex flex-col gap-4 mb-8 items-start sm:items-center">
        <h2 className="text-xl md:text-4xl font-bold mb-2 sm:mb-4">
          Generate Personalized Ads
        </h2>
        <p className="text-gray-300 text-sm sm:text-base">
          Create professional brand ads for yourself
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {/* Image uploader */}
        <div className="flex flex-col items-center justify-center gap-2">
          <h2 className="text-2xl font-bold">Input your Image</h2>
          <p className="text-gray-300 text-center text-sm mb-5 sm:mb-10">
            Uploaded images must either be a jpeg, png, gif or webp
          </p>

          <div className="flex items-center justify-center">
            <div className="flex flex-col items-center gap-2">
              {/* Mobile Avatar Upload */}
              <AvatarUploadArea
                selectedAvatarUrl={selectedAvatarUrl}
                onOpenDialog={() => setAvatarDialogOpen(true)}
                onClearAvatar={() => setSelectedAvatarUrl(null)}
                isMobile={true}
              />

              <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mt-4">
                {/* Extra */}
                <ImageUploadArea
                  onUpload={handleExtraFileUpload}
                  uploading={uploading}
                  label="Extra(Optional)"
                  description="Upload a photo/video"
                />

                {/* Desktop Avatar Upload */}
                <AvatarUploadArea
                  selectedAvatarUrl={selectedAvatarUrl}
                  onOpenDialog={() => setAvatarDialogOpen(true)}
                  onClearAvatar={() => setSelectedAvatarUrl(null)}
                  isMobile={false}
                />

                {/* Product */}
                <ImageUploadArea
                  onUpload={handleProductFileUpload}
                  uploading={uploading}
                  label="Product"
                  description="Item to include in the scene"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Ad preview and prompting */}
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 h-full min-h-[32rem] items-stretch">
          {/* Image preview and prompting */}
          <div className="flex flex-col gap-2 flex-1">
            {/* Image preview */}
            <motion.div
              layout
              className="grid grid-cols-2 md:grid-cols-4 gap-2 border rounded-md p-4"
            >
              {/* Avatar slot */}
              <motion.div
                key="avatar-slot"
                layout
                className="relative flex flex-col items-center justify-center aspect-video w-full h-32 bg-slate-700 border-gray-500 rounded-lg overflow-hidden"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 200 }}
              >
                <AnimatePresence mode="wait">
                  {selectedAvatarUrl ? (
                    <motion.div
                      key={selectedAvatarUrl}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="relative w-full h-full"
                    >
                      <Image
                        src={selectedAvatarUrl}
                        alt="Selected Avatar"
                        className="w-full h-full object-cover"
                        width={128}
                        height={128}
                        unoptimized
                      />
                      <motion.button
                        className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1"
                        onClick={() => setSelectedAvatarUrl(null)}
                        title="Remove avatar"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        <X className="w-4 h-4" />
                      </motion.button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="avatar-empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex flex-col items-center justify-center w-full h-full cursor-pointer"
                      whileHover={{ backgroundColor: "rgba(255,255,255,0.1)" }}
                    >
                      <motion.div
                        animate={{
                          scale: [1, 1.1, 1],
                          opacity: [0.5, 0.8, 0.5],
                        }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                      >
                        <PlusIcon className="w-6 h-6" />
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Product/Extra slots */}
              {Array.from({ length: 3 }).map((_, idx) => {
                const allImages = [...productImages, ...extraImages];
                const url = allImages[idx];

                return (
                  <motion.div
                    key={`image-slot-${idx}`}
                    layout
                    className="relative flex flex-col items-center justify-center aspect-video w-full h-32 bg-slate-700 border-gray-500 rounded-lg overflow-hidden"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                  >
                    <AnimatePresence mode="wait">
                      {uploading && !url ? (
                        <PulseLoader key="loading" className="w-full h-full" />
                      ) : url ? (
                        <motion.div
                          key={url}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="relative w-full h-full"
                        >
                          <Image
                            src={url}
                            alt={`Uploaded ${idx + 1}`}
                            className="w-full h-full object-cover"
                            width={128}
                            height={128}
                            unoptimized
                          />
                          <motion.button
                            className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1"
                            onClick={() => {
                              if (idx < productImages.length) {
                                setProductImages((imgs) =>
                                  imgs.filter((_, i) => i !== idx)
                                );
                              } else {
                                const extraIdx = idx - productImages.length;
                                setExtraImages((imgs) =>
                                  imgs.filter((_, i) => i !== extraIdx)
                                );
                              }
                            }}
                            title="Remove image"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                          >
                            <X className="w-4 h-4" />
                          </motion.button>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="empty"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="flex flex-col items-center justify-center w-full h-full cursor-pointer"
                          whileHover={{
                            backgroundColor: "rgba(255,255,255,0.1)",
                          }}
                        >
                          <motion.div
                            animate={{
                              scale: [1, 1.1, 1],
                              opacity: [0.5, 0.8, 0.5],
                            }}
                            transition={{
                              duration: 2,
                              repeat: Infinity,
                              ease: "easeInOut",
                            }}
                          >
                            <PlusIcon className="w-6 h-6" />
                          </motion.div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </motion.div>

            {/* Prompt */}
            <div className="flex flex-col mt-3 sm:mt-0 justify-center bg-slate-900 rounded-lg border-none p-4">
              <div className="flex flex-row items-center justify-between w-full">
                <h5 className="text-base sm:text-lg font-bold">Prompt</h5>
                <Button
                  size="sm"
                  className="flex gap-1 cursor-pointer"
                  onClick={() => {
                    setScriptText("");
                    // focus the textarea so user can start typing immediately
                    const el = document.getElementById(
                      "simple-textarea"
                    ) as HTMLTextAreaElement | null;
                    if (el) el.focus();
                    toast.info("Prompt cleared");
                  }}
                >
                  <BsArrowRepeat />
                  <span>Rewrite</span>
                </Button>
              </div>
              <SimpleTextArea
                characterLimit={700}
                value={scriptText}
                onChange={(value: string) => setScriptText(value)}
              />

              <div className="flex flex-col gap-2 my-4">
                <p className="text-sm text-muted-foreground">Aspect Ratio</p>
                <div className="flex flex-row gap-2">
                  {aspectRatioOptions.map((option: AspectRatioOption) => (
                    <button
                      key={option.value}
                      type="button"
                      className={`px-3 py-1.5 rounded-lg border transition text-xs
                        ${
                          aspectRatio === option.value
                            ? "bg-purple-600 text-white border-purple-600"
                            : "bg-slate-800 text-gray-200 border-gray-600 hover:bg-slate-700"
                        }`}
                      onClick={() => setAspectRatio(option.value)}
                    >
                      {option.icon}
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col mt-3">
                <Button
                  className="text-white font-bold sm:text-xl bg-gradient-to-tr from-brand-accent-blue via-brand-button-start to-brand-button-end sm:py-7 py-4 w-full hover:scale-105 transition-all ease-in-out"
                  onClick={handleGenerateImage}
                  disabled={isGenerating}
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
                          <Loader className="w-5 h-5" />
                        </motion.div>
                        <span>Generating...</span>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="generate"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex items-center gap-2"
                      >
                        <span>Generate Image</span>
                        <ZapIcon />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Button>
              </div>
            </div>
          </div>

          {/* Output Preview */}
          <div className="relative bg-slate-800 rounded-lg p-4 w-full flex-1 flex items-center justify-center min-h-[16rem]">
            {/* Expand Icon */}
            <button
              className="absolute top-2 right-2 bg-white/80 hover:bg-white rounded-full p-2 shadow"
              onClick={handleExpand}
              title="Expand"
            >
              <Expand className="w-5 h-5 text-slate-800" />
            </button>

            {/* Image Preview with Enhanced Loading */}
            <AnimatePresence mode="wait">
              {isGenerating ? (
                <motion.div
                  key="generating-preview"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center w-full h-full"
                >
                  <PulseLoader />
                  <motion.p
                    className="text-gray-400 mt-4 text-center"
                    animate={{
                      opacity: [0.5, 1, 0.5],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    Generating preview image. This may take a few seconds....
                  </motion.p>
                </motion.div>
              ) : // If no preview image and not generating, show a friendly empty state
              previewImage ? (
                <motion.div
                  key={previewImage}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", stiffness: 100 }}
                  className="relative w-[70%] h-full"
                >
                  <Image
                    src={previewImage}
                    alt="Preview"
                    className="max-h-full rounded shadow object-contain"
                    fill
                    unoptimized
                  />
                </motion.div>
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <EmptyState
                    icon={Sparkles}
                    title="No preview yet"
                    description="Generate an image to see a preview here. Upload images and enter a prompt, then click Generate Image. Use the left panel to create one."
                  />
                </div>
              )}
            </AnimatePresence>

            {/* Bottom-right Buttons */}
            {!isGenerating && (
              <motion.div
                className="absolute bottom-2 right-2 flex gap-2"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <motion.button
                  className="text-white font-bold bg-gradient-to-tr from-brand-accent-blue via-brand-button-start to-brand-button-end p-2 w-full hover:scale-105 transition-all ease-in-out rounded-md"
                  onClick={handleGenerateVideo}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Generate Video
                </motion.button>
                <motion.button
                  className="bg-white text-slate-800 rounded-full p-2 shadow hover:bg-gray-200"
                  onClick={handleDownload}
                  title="Download"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Download className="w-5 h-5" />
                </motion.button>
              </motion.div>
            )}

            {/* Expanded View */}
            <AnimatePresence>
              {expanded && (
                <motion.div
                  className="fixed inset-0 bg-black/80 flex items-center justify-center z-50"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={handleCloseExpand}
                >
                  <motion.div
                    className="relative w-full h-full max-w-[90vw] max-h-[90vh] flex items-center justify-center"
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {previewImage ? (
                      <Image
                        src={previewImage}
                        alt="Expanded Preview"
                        className="object-contain"
                        fill
                        unoptimized
                        priority
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-8">
                        <EmptyState
                          icon={Sparkles}
                          title="No preview available"
                          description="There is no generated preview to expand. Generate an image first. Use the left panel to create one."
                        />
                      </div>
                    )}

                    <button
                      className="absolute top-4 right-4 bg-white rounded-full p-2 shadow hover:bg-gray-200 z-10"
                      onClick={handleCloseExpand}
                      title="Close"
                    >
                      <X className="w-6 h-6 text-slate-800" />
                    </button>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <AvatarPickerDialog
            open={avatarDialogOpen}
            onClose={() => setAvatarDialogOpen(false)}
            onConfirm={(avatarUrl: string) => {
              setSelectedAvatarUrl(avatarUrl);
              setAvatarDialogOpen(false);
            }}
          />

          <GenerateVideoDialog
            open={generateVideo}
            onOpenChangeAction={(open: boolean) => setGenerateVideo(open)}
            previewImage={previewImage ?? ""}
          />
        </div>
      </div>
    </motion.main>
  );
}
