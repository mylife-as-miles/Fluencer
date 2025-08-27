"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Loader,
  Download,
  Video,
  Wand2,
  AlertCircle,
  VideoIcon,
  Presentation,
  MessageSquare,
  Sparkles,
  Users,
  Plus,
  X,
  Mic,
  Upload,
  MicOff,
} from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";
import Cookies from "js-cookie";
import { uploadFileToSupabase } from "@/lib/supabaseUploader";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { motion, AnimatePresence } from "framer-motion";
import { EmptyState } from "@/components/EmptyState";
import Image from "next/image";
import { Textarea } from "@/components/ui/textarea";

interface GenerateVideoDialogProps {
  open: boolean;
  onOpenChangeAction: (open: boolean) => void;
  previewImage: string;
}

interface GeneratedVideo {
  id: string;
  url: string;
  createdAt: string;
  type: "showcase" | "talking";
}

export function GenerateVideoDialog({
  open,
  onOpenChangeAction,
  previewImage,
}: GenerateVideoDialogProps) {
  const [activeTab, setActiveTab] = useState<"generate" | "results">(
    "generate"
  );
  const [activeGenerateTab, setActiveGenerateTab] = useState<
    "showcase" | "talking"
  >("showcase");

  // Showcase states - multiple scenes
  const [showcaseScenes, setShowcaseScenes] = useState<string[]>([""]);

  // Talking states - audio handling
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState<string>("");
  const [talkingText, setTalkingText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(
    null
  );
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedVideos, setGeneratedVideos] = useState<GeneratedVideo[]>([]);
  const [currentTaskId, setCurrentTaskId] = useState<string | null>(null);
  const [currentGenerationType, setCurrentGenerationType] = useState<
    "showcase" | "talking"
  >("showcase");
  // warning dialog removed - generation will start immediately

  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Cleanup audio URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      if (audioUrl && audioUrl.startsWith("blob:")) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  // Polling effect for video generation status
  useEffect(() => {
    if (!currentTaskId) return;

    const pollInterval = setInterval(async () => {
      try {
        const csrfToken = Cookies.get("csrf_token");
        let response;

        // Use different status endpoints based on generation type
        if (currentGenerationType === "talking") {
          response = await api.get(
            `/api/myproduct/talking-ads/${currentTaskId}/status/`,
            {
              headers: { "X-CSRFTOKEN": csrfToken },
            }
          );
        } else {
          // Use showcase status endpoint
          response = await api.get(
            `/api/myproduct/showcase-ads/${currentTaskId}/status/`,
            {
              headers: { "X-CSRFTOKEN": csrfToken },
            }
          );
        }

        const data = response.data;
        const status = data.status?.toUpperCase();

        console.log(`${currentGenerationType} status poll:`, data);

        // Check for successful completion
        if (
          status === "COMPLETED" ||
          status === "SUCCESS" ||
          status === "DONE"
        ) {
          clearInterval(pollInterval);
          setIsGenerating(false);

          // Extract video URL based on documented API response structure
          let videoUrl;
          if (currentGenerationType === "talking") {
            // Talking ads response: { result: { video: { url: "string", file_name: "string", file_size: number, content_type: "string" } } }
            videoUrl = data.result?.video?.url;
          } else {
            // Showcase ads response: { result: { video: { url: "string" }, seed: number } }
            videoUrl = data.result?.video?.url;
          }

          if (videoUrl) {
            const newVideo = {
              id: currentTaskId,
              url: videoUrl,
              createdAt: data.timestamp || new Date().toISOString(),
              type: currentGenerationType,
            };

            setGeneratedVideos((prev) => [newVideo, ...prev]);
            setActiveTab("results");
            toast.success(
              `🎉 ${
                currentGenerationType.charAt(0).toUpperCase() +
                currentGenerationType.slice(1)
              } video generation completed!`
            );

            console.log(`✅ Video generated successfully:`, newVideo);
          } else {
            console.error("❌ Video URL not found in response:", data);
            toast.error(
              "Video generated but no URL returned. Please check the console for details."
            );
          }
        }
        // Check for failure states
        else if (
          status === "FAILED" ||
          status === "FAILURE" ||
          status === "ERROR"
        ) {
          clearInterval(pollInterval);
          setIsGenerating(false);

          const errorMessage =
            data.error_details || data.error || "Unknown error occurred";
          console.error(`❌ ${currentGenerationType} generation failed:`, data);
          toast.error(`Generation failed: ${errorMessage}`);
        }
        // Check for pending/processing states
        else if (
          status === "PENDING" ||
          status === "PROCESSING" ||
          status === "IN_PROGRESS" ||
          status === "RUNNING"
        ) {
          console.log(
            `⏳ ${currentGenerationType} generation in progress... Status: ${status}`
          );
          // Continue polling - no action needed
        }
        // Handle unknown status
        else {
          console.warn(`⚠️ Unknown status received: ${status}`, data);
          // Continue polling for now, but log the unknown status
        }
      } catch (error) {
        console.error("❌ Polling error:", error);

        // Handle specific HTTP error responses
        if (error && typeof error === "object" && "response" in error) {
          const axiosError = error as {
            response?: {
              status?: number;
              data?: {
                error?: string;
                details?: string;
                message?: string;
              };
            };
            message?: string;
          };
          const status = axiosError.response?.status;
          const errorData = axiosError.response?.data;

          if (status === 404) {
            // Task not found - stop polling
            clearInterval(pollInterval);
            setIsGenerating(false);
            console.error("❌ Task not found (404):", errorData);
            toast.error(
              "Task not found. The generation may have been cancelled or expired."
            );
          } else if (status === 500) {
            // Server error - continue polling for now, but log it
            console.error("⚠️ Server error (500) during polling:", errorData);
            // Don't stop polling yet, server might recover
          } else {
            console.error(`⚠️ HTTP ${status} error during polling:`, errorData);
          }
        }
        // Continue polling on network errors (connection issues, etc.)
      }
    }, 5000);

    return () => clearInterval(pollInterval);
  }, [currentTaskId, currentGenerationType]);

  // Audio validation helper (similar to MyVoice component)
  const validateAudioDuration = async (file: File): Promise<boolean> => {
    return new Promise((resolve) => {
      const audio = document.createElement("audio");
      audio.src = URL.createObjectURL(file);
      audio.addEventListener("loadedmetadata", () => {
        const duration = audio.duration;
        console.log("Audio duration:", duration);
        URL.revokeObjectURL(audio.src); // Cleanup

        if (duration >= 5 && duration <= 300) {
          // 5 seconds to 5 minutes for video generation
          resolve(true);
        } else {
          toast.error(
            "Audio duration must be between 5 seconds and 5 minutes."
          );
          resolve(false);
        }
      });

      audio.addEventListener("error", () => {
        URL.revokeObjectURL(audio.src); // Cleanup
        toast.error("Invalid audio file format.");
        resolve(false);
      });
    });
  };

  const handleGenerateClick = (type: "showcase" | "talking") => {
    // kept as a small wrapper for existing button handlers
    handleGenerateVideo(type);
  };

  const handleGenerateVideo = async (
    generationTypeParam?: "showcase" | "talking"
  ) => {
    // allow immediate generation by passing the desired type
    const generationType = generationTypeParam ?? currentGenerationType;
    setCurrentGenerationType(generationType);
    setIsGenerating(true);
    setCurrentTaskId(null);

    try {
      const csrfToken = Cookies.get("csrf_token");
      let response;

      if (generationType === "talking") {
        // Validate talking ad requirements
        if (!talkingText.trim()) {
          toast.error("Please enter text for the talking video");
          setIsGenerating(false);
          return;
        }

        let audioUrlToSend = audioUrl;

        // Upload audio to Supabase if available
        if (recordedBlob) {
          try {
            // Convert blob to file for upload
            const audioFileToUpload = new File(
              [recordedBlob],
              "recording.wav",
              { type: "audio/wav" }
            );

            // Validate audio duration
            const isValid = await validateAudioDuration(audioFileToUpload);
            if (!isValid) {
              setIsGenerating(false);
              return;
            }

            console.log("📤 Uploading recorded audio to Supabase...");
            const uploadedUrl = await uploadFileToSupabase(
              "fluencermedia",
              audioFileToUpload
            );

            if (uploadedUrl) {
              audioUrlToSend = uploadedUrl;
              console.log(
                "✅ Recorded audio uploaded successfully:",
                uploadedUrl
              );
              toast.success("Audio uploaded successfully!");
            } else {
              console.warn("⚠️ Recorded audio upload failed");
              toast.error("Audio upload failed, proceeding without audio");
            }
          } catch (uploadError) {
            console.warn("⚠️ Recorded audio upload error:", uploadError);
            toast.error("Audio upload failed, proceeding without audio");
          }
        } else if (audioFile) {
          try {
            // Validate audio duration
            const isValid = await validateAudioDuration(audioFile);
            if (!isValid) {
              setIsGenerating(false);
              return;
            }

            console.log("📤 Uploading selected audio file to Supabase...");
            const uploadedUrl = await uploadFileToSupabase(
              "fluencermedia",
              audioFile
            );

            if (uploadedUrl) {
              audioUrlToSend = uploadedUrl;
              console.log("✅ Audio file uploaded successfully:", uploadedUrl);
              toast.success("Audio uploaded successfully!");
            } else {
              console.warn("⚠️ Audio file upload failed");
              toast.error("Audio upload failed, proceeding without audio");
            }
          } catch (uploadError) {
            console.warn("⚠️ Audio file upload error:", uploadError);
            toast.error("Audio upload failed, proceeding without audio");
          }
        }

        // Use the new talking ads API endpoint
        const talkingPayload = {
          audio_url: audioUrlToSend,
          image_url: previewImage,
          text: talkingText,
        };

        console.log("📤 Sending talking ads request:", {
          endpoint: "/api/myproduct/talking-ads/generate_ad/",
          payload: talkingPayload,
        });

        response = await api.post(
          "/api/myproduct/talking-ads/generate_ad/",
          talkingPayload,
          {
            headers: {
              "X-CSRFTOKEN": csrfToken,
              "Content-Type": "application/json",
            },
          }
        );
      } else {
        // Validate showcase requirements
        const validScenes = showcaseScenes.filter((scene) => scene.trim());
        if (validScenes.length === 0) {
          toast.error("Please add at least one scene for the showcase video");
          setIsGenerating(false);
          return;
        }

        // Combine all scenes into one prompt
        const combinedPrompt = validScenes
          .map((scene, index) => `Scene ${index + 1}: ${scene}`)
          .join(". ");

        // Use the new showcase ads API endpoint
        const showcasePayload = {
          prompt: combinedPrompt,
          resolution: "1080p",
          duration: "10",
          image_url: previewImage,
        };

        console.log("📤 Sending showcase ads request:", {
          endpoint: "/api/myproduct/showcase-ads/generate_showcase_ad/",
          payload: showcasePayload,
        });

        response = await api.post(
          "/api/myproduct/showcase-ads/generate_showcase_ad/",
          showcasePayload,
          {
            headers: {
              "X-CSRFTOKEN": csrfToken,
              "Content-Type": "application/json",
            },
          }
        );
      }

      // Check if task was submitted successfully (202 status expected)
  if (response.data?.task_id) {
        setCurrentTaskId(response.data.task_id);

        // Log successful submission details
        console.log(
          `✅ ${currentGenerationType} task submitted successfully:`,
          {
            task_id: response.data.task_id,
            status: response.data.status,
            model: response.data.model,
            timestamp: response.data.timestamp,
            estimated_completion_time: response.data.estimated_completion_time,
            status_url: response.data.status_url,
          }
        );

        toast.success(
          `🚀 ${
            generationType.charAt(0).toUpperCase() +
            generationType.slice(1)
          } video generation started! Task ID: ${response.data.task_id.substring(
            0,
            8
          )}...`
        );
      } else {
        console.error("❌ Invalid response from server:", response.data);
        toast.error("Invalid response from server - no task ID received");
      }
    } catch (error: unknown) {
      console.error("❌ Error generating video:", error);

      // Enhanced error logging
      if (error instanceof Error) {
        console.error("Error details:", {
          message: error.message,
          name: error.name,
          stack: error.stack,
        });
      }

      // Check if it's an Axios error with response data
      if (typeof error === "object" && error !== null && "response" in error) {
        const axiosError = error as {
          response?: {
            status?: number;
            data?: {
              error?: string;
              details?: string;
              message?: string;
            };
          };
          message?: string;
        };
        const status = axiosError.response?.status;
        const errorData = axiosError.response?.data;

        console.error("🔍 Backend error response:", errorData);

        // Handle documented error responses
          if (status === 400) {
          // Invalid request data
          const details =
            errorData?.details ||
            errorData?.error ||
            "Invalid request parameters";
          toast.error(`❌ Invalid request: ${details}`);
        } else if (status === 401) {
          // Authentication error
          toast.error(
            "🔐 Authentication failed. Please check your login credentials."
          );
        } else if (status === 500) {
          // Server error - FAL_KEY not configured or internal error
          const details =
            errorData?.details ||
            errorData?.error ||
            "Server configuration error";
          toast.error(`🔧 Server error: ${details}`);

          if (details.includes("FAL_KEY")) {
            console.error("❌ FAL_KEY configuration issue detected");
          }
        } else {
          // Other HTTP errors
          const backendError =
            errorData?.error || errorData?.details || errorData?.message;

          if (backendError) {
            toast.error(`Backend error: ${backendError}`);
          } else {
            toast.error(`HTTP ${status}: ${axiosError.message}`);
          }
        }
      } else {
        // Non-HTTP errors (network issues, etc.)
        const errorMessage =
          error instanceof Error ? error.message : "Failed to generate video";
        toast.error(`🌐 Connection error: ${errorMessage}`);
      }

      setIsGenerating(false);
    }
  };

  const handleDownload = async (video: GeneratedVideo) => {
    const videoUrl = video.url;
    const suggestedName = `${video.type}-${video.id.substring(0, 8)}-${new Date(
      video.createdAt
    )
      .toISOString()
      .replace(/[:.]/g, "-")}.mp4`;

    try {
      toast.info("Preparing download...");
      const res = await fetch(videoUrl, { method: "GET" });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = suggestedName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Revoke object URL after a short delay
      setTimeout(() => URL.revokeObjectURL(blobUrl), 15000);

      toast.success("Download started");
    } catch (err) {
      console.error("Download failed, falling back to opening in new tab:", err);
      // Fallback: open the video URL in a new tab/window
      try {
        window.open(videoUrl, "_blank", "noopener,noreferrer");
        toast.warning(
          "Could not download directly due to CORS or server settings; opened video in a new tab instead."
        );
      } catch (openErr) {
        console.error("Fallback open failed:", openErr);
        toast.error("Failed to download or open the video.");
      }
    }
  };

  // Helper functions for showcase scenes
  const addShowcaseScene = () => {
    if (showcaseScenes.length < 4) {
      setShowcaseScenes([...showcaseScenes, ""]);
    } else {
      toast.error("Maximum of 4 scenes allowed for showcase videos");
    }
  };

  const removeShowcaseScene = (index: number) => {
    if (showcaseScenes.length > 1) {
      setShowcaseScenes(showcaseScenes.filter((_, i) => i !== index));
    }
  };

  const updateShowcaseScene = (index: number, value: string) => {
    const updatedScenes = [...showcaseScenes];
    updatedScenes[index] = value;
    setShowcaseScenes(updatedScenes);
  };

  // Audio recording functions
  const startRecording = async () => {
    try {
      // Clear any previous audio
      clearAudio();

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);

      // Set the recorder instance in state
      setMediaRecorder(recorder);

      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (event) => {
        chunks.push(event.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/wav" });
        setRecordedBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        // Stop the microphone stream to turn off the indicator
        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start();
      setIsRecording(true);
      toast.info("🎙️ Recording started...");
    } catch (error) {
      console.error("Error starting recording:", error);
      if (error instanceof Error && error.name === "NotAllowedError") {
        toast.error(
          "Microphone permission denied. Please allow access to record audio."
        );
      } else {
        toast.error("Could not start recording.");
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorder) {
      mediaRecorder.stop();
      setIsRecording(false);
      toast.success("Recording stopped. Audio is ready for use.");
    }
  };

  const handleAudioFileSelect = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type.startsWith("audio/")) {
        // Validate audio duration before setting
        const isValid = await validateAudioDuration(file);
        if (isValid) {
          setAudioFile(file);
          setAudioUrl(URL.createObjectURL(file));
          setRecordedBlob(null); // Clear any recorded audio
          toast.success("Audio file selected successfully!");
        }
        // If invalid, validateAudioDuration already shows error toast
      } else {
        toast.error("Please select an audio file");
      }
    }
  };

  const clearAudio = () => {
    // Cleanup previous blob URL to prevent memory leaks
    if (audioUrl && audioUrl.startsWith("blob:")) {
      URL.revokeObjectURL(audioUrl);
    }

    setAudioFile(null);
    setRecordedBlob(null);
    setAudioUrl("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChangeAction}>
        <DialogContent className="w-[95vw] sm:w-[90vw] lg:w-[80vw] max-w-4xl max-h-[95vh] overflow-y-auto bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white border-0 shadow-2xl hide-scrollbar p-3 sm:p-6">
          <DialogHeader className="border-b border-slate-700/50 pb-3 sm:pb-6">
            <DialogTitle className="text-lg sm:text-xl lg:text-2xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              AI Video Studio
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm lg:text-base text-slate-300">
              Transform your images into stunning videos with AI magic
            </DialogDescription>
          </DialogHeader>

          {/* Floating Main Navigation */}
          <div className="relative mb-3 sm:mb-6 lg:mb-8">
            <div className="flex justify-center px-0 sm:px-2">
              <div className="inline-flex bg-black/40 backdrop-blur-xl rounded-xl sm:rounded-2xl p-1 border border-slate-600/30 shadow-2xl w-full max-w-xs sm:max-w-md">
                <motion.button
                  className={`relative flex-1 px-2 sm:px-4 lg:px-8 py-2 sm:py-3 lg:py-4 font-semibold rounded-lg sm:rounded-xl transition-all duration-300 text-xs sm:text-sm lg:text-base ${
                    activeTab === "generate"
                      ? "text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                  onClick={() => setActiveTab("generate")}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {activeTab === "generate" && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 rounded-lg sm:rounded-xl shadow-lg"
                      initial={false}
                      transition={{
                        type: "spring",
                        stiffness: 500,
                        damping: 30,
                      }}
                    />
                  )}
                  <span className="relative flex items-center justify-center">
                    <Wand2 className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5 sm:mr-2" />
                    <span className="hidden sm:inline">Create Magic</span>
                    <span className="sm:hidden ml-1 text-xs">Create</span>
                  </span>
                </motion.button>

                <motion.button
                  className={`relative flex-1 px-2 sm:px-4 lg:px-8 py-2 sm:py-3 lg:py-4 font-semibold rounded-lg sm:rounded-xl transition-all duration-300 text-xs sm:text-sm lg:text-base ${
                    activeTab === "results"
                      ? "text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                  onClick={() => setActiveTab("results")}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {activeTab === "results" && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 rounded-lg sm:rounded-xl shadow-lg"
                      initial={false}
                      transition={{
                        type: "spring",
                        stiffness: 500,
                        damping: 30,
                      }}
                    />
                  )}
                  <span className="relative flex items-center justify-center">
                    <Video className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5 sm:mr-2" />
                    <span className="hidden sm:inline">Gallery</span>
                    <span className="sm:hidden ml-1 text-xs">Videos</span>
                    {generatedVideos.length > 0 && (
                      <motion.span
                        className="ml-1 sm:ml-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full font-bold shadow-lg"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{
                          type: "spring",
                          stiffness: 500,
                          damping: 30,
                        }}
                      >
                        {generatedVideos.length}
                      </motion.span>
                    )}
                  </span>
                </motion.button>
              </div>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {/* Generate Tab Content */}
            {activeTab === "generate" && (
              <motion.div
                key="generate"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-4 sm:space-y-6 lg:space-y-8"
              >
                {/* Video Type Selection Cards */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 lg:gap-6">
                  {/* Showcase */}
                  <motion.div
                    className={`relative overflow-hidden rounded-xl sm:rounded-2xl border-2 transition-all duration-300 cursor-pointer group ${
                      activeGenerateTab === "showcase"
                        ? "border-blue-500 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 shadow-lg shadow-blue-500/20"
                        : "border-slate-600/50 bg-slate-800/30 hover:border-blue-400/50 hover:bg-slate-700/30"
                    }`}
                    onClick={() => setActiveGenerateTab("showcase")}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="p-4 sm:p-6">
                      <div className="flex items-center mb-3 sm:mb-4">
                        <div
                          className={`p-2 sm:p-3 rounded-lg sm:rounded-xl ${
                            activeGenerateTab === "showcase"
                              ? "bg-gradient-to-r from-blue-500 to-cyan-500"
                              : "bg-slate-700 group-hover:bg-blue-500/20"
                          } transition-all duration-300`}
                        >
                          <Presentation className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                        </div>
                        <div className="ml-3 sm:ml-4">
                          <h3 className="text-lg sm:text-xl font-bold text-white">
                            Showcase
                          </h3>
                          <p className="text-slate-400 text-xs sm:text-sm">
                            Product & Visual Demos
                          </p>
                        </div>
                        {activeGenerateTab === "showcase" && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="ml-auto"
                          >
                            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400" />
                          </motion.div>
                        )}
                      </div>
                      <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                        Perfect for highlighting products, features, or creating
                        stunning visual presentations that captivate your
                        audience.
                      </p>
                    </div>
                    {activeGenerateTab === "showcase" && (
                      <motion.div
                        layoutId="activeCard"
                        className="absolute inset-0 border-2 border-blue-500 rounded-xl sm:rounded-2xl pointer-events-none"
                        initial={false}
                        transition={{
                          type: "spring",
                          stiffness: 500,
                          damping: 30,
                        }}
                      />
                    )}
                  </motion.div>

                    {/* Talking */}
                  <motion.div
                    className={`relative overflow-hidden rounded-xl sm:rounded-2xl border-2 transition-all duration-300 cursor-pointer group ${
                      activeGenerateTab === "talking"
                        ? "border-emerald-500 bg-gradient-to-br from-emerald-500/10 to-green-500/10 shadow-lg shadow-emerald-500/20"
                        : "border-slate-600/50 bg-slate-800/30 hover:border-emerald-400/50 hover:bg-slate-700/30"
                    }`}
                    onClick={() => setActiveGenerateTab("talking")}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="p-4 sm:p-6">
                      <div className="flex items-center mb-3 sm:mb-4">
                        <div
                          className={`p-2 sm:p-3 rounded-lg sm:rounded-xl ${
                            activeGenerateTab === "talking"
                              ? "bg-gradient-to-r from-emerald-500 to-green-500"
                              : "bg-slate-700 group-hover:bg-emerald-500/20"
                          } transition-all duration-300`}
                        >
                          <Users className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                        </div>
                        <div className="ml-3 sm:ml-4">
                          <h3 className="text-lg sm:text-xl font-bold text-white">
                            Talking
                          </h3>
                          <p className="text-slate-400 text-xs sm:text-sm">
                            AI Avatars & Speech
                          </p>
                        </div>
                        {activeGenerateTab === "talking" && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="ml-auto"
                          >
                            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400" />
                          </motion.div>
                        )}
                      </div>
                      <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                        Create engaging talking head videos with natural
                        expressions and lip-sync for personalized communication.
                      </p>
                    </div>
                    {activeGenerateTab === "talking" && (
                      <motion.div
                        layoutId="activeCard"
                        className="absolute inset-0 border-2 border-emerald-500 rounded-xl sm:rounded-2xl pointer-events-none"
                        initial={false}
                        transition={{
                          type: "spring",
                          stiffness: 500,
                          damping: 30,
                        }}
                      />
                    )}
                  </motion.div>
                </div>

                {/* Content Area */}
                <AnimatePresence mode="wait">
                  {activeGenerateTab === "showcase" && (
                    <motion.div
                      key="showcase-content"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-4 sm:space-y-6"
                    >
                      <div className="bg-gradient-to-r from-blue-500/5 to-cyan-500/5 rounded-xl sm:rounded-2xl p-3 sm:p-4 lg:p-6 border border-blue-500/20">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 mb-3 sm:mb-4">
                          <h3 className="text-base sm:text-lg font-semibold text-white flex items-center">
                            <Presentation className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-blue-400" />
                            <span className="hidden sm:inline">
                              Showcase Scenes
                            </span>
                            <span className="sm:hidden">Scenes</span>
                            <span className="ml-2 text-blue-400 text-sm sm:text-base">
                              ({showcaseScenes.length}/4)
                            </span>
                          </h3>
                          <Button
                            onClick={addShowcaseScene}
                            size="sm"
                            disabled={showcaseScenes.length >= 4}
                            className={`w-full sm:w-auto h-8 sm:h-9 text-xs sm:text-sm ${
                              showcaseScenes.length >= 4
                                ? "bg-slate-700/50 text-slate-500 border border-slate-600/30 cursor-not-allowed"
                                : "bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-500/30"
                            }`}
                          >
                            <Plus className="w-4 h-4 mr-1" />
                            {showcaseScenes.length >= 4
                              ? "Max Scenes"
                              : "Add Scene"}
                          </Button>
                        </div>

                        <div className="space-y-2 sm:space-y-3">
                          {showcaseScenes.map((scene, index) => (
                            <div key={index} className="relative">
                              <div className="flex flex-col gap-2 sm:gap-3">
                                <div className="flex items-center gap-2 sm:gap-3">
                                  <div className="bg-blue-600/20 text-blue-400 rounded-full w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center text-xs sm:text-sm font-bold shrink-0">
                                    {index + 1}
                                  </div>
                                  <span className="text-sm sm:text-base text-slate-300 font-medium">
                                    Scene {index + 1}
                                  </span>
                                  {showcaseScenes.length > 1 && (
                                    <Button
                                      onClick={() => removeShowcaseScene(index)}
                                      size="sm"
                                      variant="ghost"
                                      className="text-red-400 hover:text-red-300 hover:bg-red-500/10 shrink-0 ml-auto h-6 w-6 sm:h-8 sm:w-8 p-0"
                                    >
                                      <X className="w-3 h-3 sm:w-4 sm:h-4" />
                                    </Button>
                                  )}
                                </div>
                                <div className="w-full">
                                  <Textarea
                                    value={scene}
                                    onChange={(e) =>
                                      updateShowcaseScene(index, e.target.value)
                                    }
                                    placeholder={`Describe scene ${
                                      index + 1
                                    }... (e.g., "Close-up shot of the product with dramatic lighting")`}
                                    className="bg-slate-800/50 border-slate-600/30 text-white placeholder-slate-400 resize-none w-full text-xs sm:text-sm lg:text-base"
                                    rows={3}
                                  />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        <p className="text-slate-400 text-xs sm:text-sm mt-3 sm:mt-4 leading-relaxed">
                          💡 Tip: Each scene should describe camera movements,
                          product features, or visual effects you want to
                          showcase
                        </p>
                      </div>

                      <div className="bg-slate-800/50 rounded-xl sm:rounded-2xl p-3 sm:p-4 lg:p-6 border border-slate-600/30">
                        <h3 className="text-base sm:text-lg font-semibold text-white mb-2 sm:mb-3">
                          Reference Image
                        </h3>
                        <div className="border-2 border-dashed border-slate-600 rounded-lg sm:rounded-xl overflow-hidden">
                          <Image
                            src={previewImage || "/placeholder.svg"}
                            alt="Reference"
                            width={800}
                            height={400}
                            className="w-full h-auto max-h-40 sm:max-h-48 lg:max-h-64 object-contain"
                            unoptimized
                          />
                        </div>
                      </div>

                      <Button
                        onClick={() => handleGenerateClick("showcase")}
                        disabled={
                          isGenerating ||
                          showcaseScenes.every((scene) => !scene.trim())
                        }
                        className="w-full h-11 sm:h-14 lg:h-16 text-base sm:text-lg lg:text-xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-600 hover:from-blue-700 hover:via-purple-700 hover:to-cyan-700 rounded-xl sm:rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] touch-manipulation"
                      >
                        {isGenerating &&
                        currentGenerationType === "showcase" ? (
                          <>
                            <Loader className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 mr-2 sm:mr-3 animate-spin" />
                            <span className="hidden sm:inline">
                              Creating Showcase Magic...
                            </span>
                            <span className="sm:hidden">Creating...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 mr-2 sm:mr-3" />
                            <span className="hidden sm:inline">
                              Generate Showcase Video
                            </span>
                            <span className="sm:hidden">Generate Video</span>
                          </>
                        )}
                      </Button>
                    </motion.div>
                  )}

                  {activeGenerateTab === "talking" && (
                    <motion.div
                      key="talking-content"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-3 sm:space-y-4 lg:space-y-6"
                    >
                      {/* Text Input */}
                      <div className="bg-gradient-to-r from-emerald-500/5 to-green-500/5 rounded-xl sm:rounded-2xl p-3 sm:p-4 lg:p-6 border border-emerald-500/20">
                        <h3 className="text-base sm:text-lg font-semibold text-white mb-2 sm:mb-3 flex items-center">
                          <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-emerald-400" />
                          <span className="hidden sm:inline">
                            Video Text/Script
                          </span>
                          <span className="sm:hidden">Script</span>
                        </h3>
                        <Textarea
                          value={talkingText}
                          onChange={(e) => setTalkingText(e.target.value)}
                          placeholder="Enter the text you want the avatar to speak or express..."
                          className="bg-slate-800/50 border-slate-600/30 text-white placeholder-slate-400 resize-none min-h-[80px] sm:min-h-[100px] lg:min-h-[120px] text-xs sm:text-sm lg:text-base"
                          rows={4}
                        />
                        <p className="text-slate-400 text-xs sm:text-sm mt-2 leading-relaxed">
                          💡 Tip: Use natural language and specify emotions for
                          more realistic results
                        </p>
                      </div>

                      {/* Audio Upload Section */}
                      <div className="bg-gradient-to-r from-purple-500/5 to-pink-500/5 rounded-xl sm:rounded-2xl p-3 sm:p-4 lg:p-6 border border-purple-500/20">
                        <h3 className="text-base sm:text-lg font-semibold text-white mb-2 sm:mb-3 lg:mb-4 flex items-center">
                          <Mic className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-purple-400" />
                          <span className="hidden sm:inline">
                            Audio Input
                          </span>
                          <span className="sm:hidden">Audio</span>
                        </h3>

                        <div className="space-y-2 sm:space-y-3 lg:space-y-4">
                          {/* Audio Upload/Recording Controls */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                            <input
                              type="file"
                              accept="audio/*"
                              onChange={handleAudioFileSelect}
                              ref={fileInputRef}
                              className="hidden"
                              aria-label="Select audio file"
                            />
                            <Button
                              onClick={() => fileInputRef.current?.click()}
                              variant="outline"
                              className="w-full bg-slate-800/50 border-purple-500/30 text-white hover:bg-purple-500/10 h-10 sm:h-11 lg:h-12 text-xs sm:text-sm lg:text-base touch-manipulation"
                              disabled={isRecording}
                            >
                              <Upload className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                              <span className="hidden sm:inline">
                                Upload Audio File
                              </span>
                              <span className="sm:hidden">Upload</span>
                            </Button>

                            {/* Recording Button */}
                            <Button
                              onClick={
                                isRecording ? stopRecording : startRecording
                              }
                              variant="outline"
                              className={`w-full border-purple-500/30 text-white h-10 sm:h-11 lg:h-12 text-xs sm:text-sm lg:text-base transition-all duration-300 touch-manipulation ${
                                isRecording
                                  ? "bg-red-500/20 hover:bg-red-500/30 border-red-500/30 animate-pulse"
                                  : "bg-slate-800/50 hover:bg-purple-500/10"
                              }`}
                              disabled={audioFile !== null && !isRecording}
                            >
                              {isRecording ? (
                                <>
                                  <MicOff className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                                  <span className="hidden sm:inline">
                                    Stop Recording
                                  </span>
                                  <span className="sm:hidden">Stop</span>
                                </>
                              ) : (
                                <>
                                  <Mic className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                                  <span className="hidden sm:inline">
                                    Record Audio
                                  </span>
                                  <span className="sm:hidden">Record</span>
                                </>
                              )}
                            </Button>
                          </div>

                          {/* Recording Status */}
                          {isRecording && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.95 }}
                              animate={{ opacity: 1, scale: 1 }}
                              className="bg-red-500/10 rounded-xl p-3 sm:p-4 border border-red-500/20"
                            >
                              <div className="flex items-center justify-center sm:justify-start text-red-400">
                                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse mr-3"></div>
                                <span className="text-sm sm:text-base font-medium">
                                  Recording in progress...
                                </span>
                              </div>
                              <p className="text-xs sm:text-sm text-red-300/70 mt-1 text-center sm:text-left">
                                Speak clearly into your microphone
                              </p>
                            </motion.div>
                          )}

                          {/* Audio Preview */}
                          {audioUrl && (
                            <motion.div
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="bg-slate-800/30 rounded-xl p-3 sm:p-4 border border-slate-600/30"
                            >
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-0 mb-3">
                                <div className="flex items-center min-w-0 flex-1">
                                  <div className="w-2 h-2 bg-emerald-500 rounded-full mr-2 shrink-0"></div>
                                  <span className="text-xs sm:text-sm text-slate-300 truncate">
                                    {audioFile
                                      ? `${audioFile.name}`
                                      : "Recorded Audio"}
                                  </span>
                                </div>
                                <Button
                                  onClick={clearAudio}
                                  size="sm"
                                  variant="ghost"
                                  className="text-red-400 hover:text-red-300 hover:bg-red-500/10 w-full sm:w-auto"
                                  aria-label="Clear audio"
                                >
                                  <X className="w-4 h-4 sm:mr-1" />
                                  <span className="sm:hidden ml-1">Remove</span>
                                </Button>
                              </div>
                              <div className="relative">
                                <audio
                                  ref={audioRef}
                                  src={audioUrl}
                                  controls
                                  className="w-full h-10 sm:h-12"
                                  preload="metadata"
                                />
                              </div>
                            </motion.div>
                          )}

                          {/* Audio Tips */}
                          <div className="bg-slate-700/20 rounded-lg p-3 border border-slate-600/20">
                            <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
                              💡 <span className="font-medium">Pro Tips:</span>
                              <br className="sm:hidden" />
                              <span className="hidden sm:inline"> </span>
                              Upload audio for lip-sync or record directly for
                              convenience
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Reference Image */}
                      <div className="bg-slate-800/50 rounded-xl sm:rounded-2xl p-3 sm:p-4 lg:p-6 border border-slate-600/30">
                        <h3 className="text-base sm:text-lg font-semibold text-white mb-2 sm:mb-3 flex items-center">
                          <VideoIcon className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-slate-400" />
                          <span className="hidden sm:inline">
                            Reference Image
                          </span>
                          <span className="sm:hidden">Reference</span>
                        </h3>
                        <div className="border-2 border-dashed border-slate-600 rounded-lg sm:rounded-xl overflow-hidden bg-slate-900/30">
                          <Image
                            src={previewImage || "/placeholder.svg"}
                            alt="Reference image for avatar"
                            width={800}
                            height={400}
                            className="w-full h-auto max-h-40 sm:max-h-48 lg:max-h-64 object-contain"
                            unoptimized
                          />
                        </div>
                        <p className="text-slate-400 text-xs sm:text-sm mt-2">
                          This image will be used as the base for your talking
                          avatar
                        </p>
                      </div>

                      {/* Generate Button */}
                      <Button
                        onClick={() => handleGenerateClick("talking")}
                        disabled={isGenerating || !talkingText.trim()}
                        className="w-full h-11 sm:h-14 lg:h-16 text-base sm:text-lg lg:text-xl font-bold bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 hover:from-emerald-700 hover:via-green-700 hover:to-teal-700 rounded-xl sm:rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 touch-manipulation"
                      >
                        {isGenerating && currentGenerationType === "talking" ? (
                          <>
                            <Loader className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 mr-2 sm:mr-3 animate-spin" />
                            <span className="hidden sm:inline">
                              Creating Talking Avatar...
                            </span>
                            <span className="sm:hidden">Creating...</span>
                          </>
                        ) : (
                          <>
                            <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 mr-2 sm:mr-3" />
                            <span className="hidden sm:inline">
                              Generate Talking Video
                            </span>
                            <span className="sm:hidden">Generate Video</span>
                          </>
                        )}
                      </Button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {/* Results Tab Content */}
            {activeTab === "results" && (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="min-h-[400px]"
              >
                {generatedVideos.length === 0 ? (
                  <EmptyState
                    icon={VideoIcon}
                    title="Your video gallery awaits"
                    description="No videos generated yet. Create your first masterpiece to see it here."
                    action={
                      <motion.button
                        className="mt-4 sm:mt-6 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 text-sm sm:text-base"
                        onClick={() => setActiveTab("generate")}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 mr-2 inline" />
                        <span className="hidden sm:inline">Start Creating</span>
                        <span className="sm:hidden">Create</span>
                      </motion.button>
                    }
                  />
                ) : (
                  <div className="grid gap-4 sm:gap-6">
                    {generatedVideos.map((video, index) => (
                      <motion.div
                        key={video.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-slate-800/50 rounded-2xl overflow-hidden border border-slate-600/30 hover:border-slate-500/50 transition-all duration-300 shadow-lg hover:shadow-xl"
                      >
                        <div className="aspect-video bg-black relative">
                          <video
                            controls
                            className="w-full h-full"
                            preload="metadata"
                            playsInline
                          >
                            <source src={video.url} type="video/mp4" />
                            Your browser does not support the video tag.
                          </video>
                        </div>
                        <div className="p-4 sm:p-6">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-3 mb-2">
                                {video.type === "showcase" ? (
                                  <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg shrink-0">
                                    <Presentation className="w-4 h-4 text-white" />
                                  </div>
                                ) : (
                                  <div className="p-2 bg-gradient-to-r from-emerald-500 to-green-500 rounded-lg shrink-0">
                                    <Users className="w-4 h-4 text-white" />
                                  </div>
                                )}
                                <span className="text-base sm:text-lg font-semibold capitalize text-white">
                                  {video.type} Video
                                </span>
                              </div>
                              <p className="text-slate-400 text-xs sm:text-sm">
                                Created{" "}
                                {new Date(video.createdAt).toLocaleDateString(
                                  undefined,
                                  {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  }
                                )}
                              </p>
                            </div>
                            <Button
                              size="lg"
                              className="w-full sm:w-auto bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] text-sm sm:text-base"
                              onClick={() => handleDownload(video)}
                            >
                              <Download className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                              <span className="hidden sm:inline">Download</span>
                              <span className="sm:hidden">Save</span>
                            </Button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>

      {/* Warning Dialog */}
      {/* <Dialog open={showWarning} onOpenChange={setShowWarning}>
        <DialogContent className="max-w-sm sm:max-w-md bg-gradient-to-br from-slate-800 to-slate-900 text-white border-slate-600/50 rounded-2xl mx-4 sm:mx-auto">
          <DialogHeader className="space-y-3">
            <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
              <AlertCircle className="text-amber-400 w-5 h-5 sm:w-6 sm:h-6" />
              <span className="hidden sm:inline">Ready to Create?</span>
              <span className="sm:hidden">Ready?</span>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 sm:space-y-4">
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              {currentGenerationType === "showcase" ? "Showcase" : "Talking"}{" "}
              video generation is a one-time process. You won&apos;t be able to
              regenerate this exact video again.
            </p>
            <p className="font-semibold text-white text-sm sm:text-base">
              Make sure your{" "}
              {currentGenerationType === "showcase"
                ? "scenes are"
                : "script is"}{" "}
              exactly what you want before proceeding.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-end pt-2 sm:pt-4">
              <Button
                variant="outline"
                className="w-full sm:w-auto bg-slate-700 hover:bg-slate-600 border-slate-600 text-white order-2 sm:order-1"
                onClick={() => setShowWarning(false)}
              >
                <span className="hidden sm:inline">Cancel</span>
                <span className="sm:hidden">Cancel</span>
              </Button>
              <Button
                onClick={handleGenerateVideo}
                className="w-full sm:w-auto bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold order-1 sm:order-2"
              >
                <span className="hidden sm:inline">Let&apos;s Create! ✨</span>
                <span className="sm:hidden">Create! ✨</span>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog> */}
    </>
  );
}
