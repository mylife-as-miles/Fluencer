"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Download, Play, Sparkles } from "lucide-react";
import { EnhancedLoader } from "../LoadingAnimations";
import { toast } from "sonner";

interface VideoPreviewSectionProps {
  videoUrl: string | null;
  imageUrl: string | null;
  isGenerating: boolean;
}

export default function VideoPreviewSection({
  videoUrl,
  imageUrl,
  isGenerating,
}: VideoPreviewSectionProps) {
  const handleDownload = async () => {
    if (!videoUrl) return;

    try {
      const response = await fetch(videoUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `fluencer-video-${Date.now()}.mp4`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success("Video downloaded successfully!");
    } catch (error) {
      console.error("Download error:", error);
      toast.error("Failed to download video");
    }
  };

  return (
    <div className="w-full md:w-3/5 bg-dark-gradient text-white md:h-full rounded-lg border border-blue-950/80 flex flex-col">
      {/* Header */}
      <div className="p-4 md:p-6 pb-3 md:pb-4">
        <h2 className="text-xl md:text-2xl font-bold text-white">
          Video Preview
        </h2>
        <p className="text-xs md:text-sm text-gray-300">
          Your generated video will appear here
        </p>
      </div>

      {/* Video Preview Area */}
      <div className="flex-1 p-4 md:p-6 pt-2">
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 flex w-full items-center justify-center aspect-video min-h-[250px] md:min-h-[300px] rounded-2xl border border-slate-700/50 overflow-hidden relative">
          <AnimatePresence mode="wait">
            {isGenerating ? (
              <motion.div
                key="generating-video"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center w-full h-full p-8 mx-auto"
              >
                <EnhancedLoader size="large" />
                <motion.div
                  className="mt-6 sm:mt-8 text-center"
                  animate={{
                    opacity: [0.5, 1, 0.5],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <h3 className="text-lg sm:text-xl font-semibold text-purple-400 mb-2 sm:mb-3">
                    Creating your video...
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 mb-3 sm:mb-4 px-4">
                    This may take a few minutes
                  </p>
                  <EnhancedLoader variant="dots" />
                </motion.div>
              </motion.div>
            ) : videoUrl ? (
              <motion.div
                key="video-result"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative w-full h-full"
              >
                <video
                  src={videoUrl}
                  controls
                  className="absolute inset-0 w-full h-full object-contain rounded-xl"
                  poster={imageUrl || undefined}
                />
              </motion.div>
            ) : (
              <motion.div
                key="video-placeholder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center w-full h-full text-slate-400 p-8"
              >
                <motion.div
                  className="relative mb-6 sm:mb-8"
                  animate={{
                    y: [0, -4, 0],
                  }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <div className="relative">
                    <Play className="w-16 h-16 sm:w-20 sm:h-20 text-slate-500" />
                    <motion.div
                      className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center"
                      animate={{
                        rotate: [0, 360],
                      }}
                      transition={{
                        duration: 8,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    >
                      <Sparkles className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                    </motion.div>
                  </div>
                </motion.div>

                <div className="text-center space-y-2 sm:space-y-3 px-4">
                  <h3 className="text-lg sm:text-xl font-semibold text-slate-300">
                    Your video will appear here
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 max-w-sm">
                    {imageUrl
                      ? "Generate a video to see the magic happen"
                      : "Upload an image and generate a video to see the magic happen"}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Download Button - Only shown when video is ready */}
      {videoUrl && !isGenerating && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 md:p-6 pt-0"
        >
          <Button
            onClick={handleDownload}
            className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold py-3 md:py-4 rounded-xl transition-all duration-200 hover:scale-[1.02]"
          >
            <Download className="w-4 h-4 md:w-5 md:h-5 mr-2" />
            Download Video
          </Button>
        </motion.div>
      )}
    </div>
  );
}
