"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Loader, Download, Video, Wand2, AlertCircle, VideoIcon } from "lucide-react";
import { toast } from "sonner";
import ScriptTextArea from "@/components/ScriptTextArea";
import api from "@/lib/api";
import Cookies from "js-cookie";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { motion } from "framer-motion";
import { EmptyState } from "@/components/EmptyState";
import Image from "next/image";

interface GenerateVideoDialogProps {
  open: boolean;
  onOpenChangeAction: (open: boolean) => void;
  previewImage: string;
}

interface GeneratedVideo {
  id: string;
  url: string;
  createdAt: string;
}

export function GenerateVideoDialog({
                                      open,
                                      onOpenChangeAction,
                                      previewImage,
                                    }: GenerateVideoDialogProps) {
  const [activeTab, setActiveTab] = useState<"generate" | "results">("generate");
  const [scriptText, setScriptText] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedVideos, setGeneratedVideos] = useState<GeneratedVideo[]>([]);
  const [currentTaskId, setCurrentTaskId] = useState<string | null>(null);
  const [showWarning, setShowWarning] = useState(false);

  // Polling effect for video generation status
  useEffect(() => {
    if (!currentTaskId) return;

    const pollInterval = setInterval(async () => {
      try {
        const csrfToken = Cookies.get("csrf_token");
        const response = await api.get(
            `/api/videogenerator/i2v/${currentTaskId}/status/`,
            {
              headers: { "X-CSRFTOKEN": csrfToken },
            }
        );

        const data = response.data;
        const status = data.status.toUpperCase();

        if (status === "COMPLETED" || status === "SUCCESS") {
          clearInterval(pollInterval);
          setIsGenerating(false);

          if (data.result?.video?.url || data.result?.url) {
            const videoUrl = data.result?.video?.url || data.result?.url;
            setGeneratedVideos(prev => [{
              id: currentTaskId,
              url: videoUrl,
              createdAt: new Date().toISOString()
            }, ...prev]);
            setActiveTab("results");
            toast.success("Video generation completed!");
          } else {
            toast.error("Video generated but no URL returned");
          }
        } else if (status === "FAILED" || status === "FAILURE") {
          clearInterval(pollInterval);
          setIsGenerating(false);
          toast.error(`Generation failed: ${data.error_details || "Unknown error"}`);
        }
      } catch (error) {
        console.error("Polling error:", error);
      }
    }, 5000);

    return () => clearInterval(pollInterval);
  }, [currentTaskId]);

  const handleGenerateClick = () => {
    setShowWarning(true);
  };

  const handleGenerateVideo = async () => {
    setShowWarning(false);
    setIsGenerating(true);
    setCurrentTaskId(null);

    try {
      const csrfToken = Cookies.get("csrf_token");
      const response = await api.post(
          "/api/videogenerator/i2v/seedance-pro/",
          {
            prompt: scriptText,
            image_url: previewImage,
          },
          {
            headers: {
              "X-CSRFTOKEN": csrfToken,
              "Content-Type": "application/json",
            },
          }
      );

      if (response.data?.task_id) {
        setCurrentTaskId(response.data.task_id);
        toast.success("Video generation started!");
      } else {
        toast.error("Invalid response from server");
      }
    } catch (error: unknown) {
      console.error("Error generating video:", error);
      const errorMessage = error instanceof Error ? error.message : "Failed to generate video";
      toast.error(errorMessage);
      setIsGenerating(false);
    }
  };

  const handleDownload = (videoUrl: string) => {
    const link = document.createElement("a");
    link.href = videoUrl;
    link.download = `generated-video-${Date.now()}.mp4`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
      <>
        <Dialog open={open} onOpenChange={onOpenChangeAction}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-gradient-to-br from-slate-800 to-[rgb(17,18,21)] via-[#111215] text-white border-brand-border hide-scrollbar">
            <DialogHeader>
              <DialogTitle>Generate Video</DialogTitle>
              <DialogDescription>
                Create a video from your image and description
              </DialogDescription>
            </DialogHeader>

            {/* Custom Tab Navigation */}
            <div className="flex border-b mb-6">
              <button
                  className={`px-4 py-2 font-medium flex items-center ${
                      activeTab === "generate"
                          ? "border-b-2 border-primary text-purple-500"
                          : "text-white"
                  }`}
                  onClick={() => setActiveTab("generate")}
              >
                <Wand2 className="w-4 h-4 mr-2" />
                Generate
              </button>
              <button
                  className={`px-4 py-2 font-medium flex items-center ${
                      activeTab === "results"
                          ? "border-b-2 border-primary text-purple-500"
                          : "text-white"
                  }`}
                  onClick={() => setActiveTab("results")}
              >
                <Video className="w-4 h-4 mr-2" />
                Results ({generatedVideos.length})
              </button>
            </div>

            {/* Generate Tab Content */}
            {activeTab === "generate" && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <h3 className="text-lg font-medium">Video Description</h3>
                    <ScriptTextArea
                        characterLimit={700}
                        value={scriptText}
                        onChange={setScriptText}
                    />
                    <p className="text-sm text-muted-foreground">
                      Describe what you want to see in the video
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-lg font-medium">Reference Image</h3>
                    <div className="border rounded-lg overflow-hidden">
                      <Image
                          src={previewImage}
                          alt="Reference"
                          width={800}
                          height={400}
                          className="w-full h-auto max-h-64 object-contain"
                          unoptimized
                      />
                    </div>
                  </div>

                  <Button
                      onClick={handleGenerateClick}
                      disabled={isGenerating || !scriptText}
                      className="text-white font-bold sm:text-xl bg-gradient-to-tr from-brand-accent-blue via-brand-button-start to-brand-button-end sm:py-7 py-4 w-full hover:scale-105 transition-all ease-in-out"
                  >
                    {isGenerating ? (
                        <Loader className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                        <Wand2 className="w-4 h-4 mr-2" />
                    )}
                    Generate Video
                  </Button>
                </div>
            )}

            {/* Results Tab Content */}
            {activeTab === "results" && (
                <div>
                  {generatedVideos.length === 0 ? (
                      <EmptyState
                          icon={VideoIcon}
                          title="There are no generated videos yet"
                          description="You haven&apos;t generated any videos yet. Generate a video to view it here."
                          action={
                            <motion.button
                                className="mt-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-xl font-medium"
                                onClick={() => setActiveTab("generate")}
                            >
                              Generate your first video
                            </motion.button>
                          }
                      />
                  ) : (
                      <div className="space-y-4">
                        {generatedVideos.map((video) => (
                            <div
                                key={video.id}
                                className="border rounded-lg overflow-hidden"
                            >
                              <div className="aspect-video bg-black">
                                <video controls className="w-full h-full">
                                  <source src={video.url} type="video/mp4" />
                                  Your browser does not support the video tag.
                                </video>
                              </div>
                              <div className="p-4 flex justify-between items-center">
                                <div>
                                  <p className="text-sm text-muted-foreground">
                                    Generated on {new Date(video.createdAt).toLocaleString()}
                                  </p>
                                </div>
                                <Button
                                    size="sm"
                                    className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-xl font-medium"
                                    onClick={() => handleDownload(video.url)}
                                >
                                  <Download className="w-4 h-4 mr-2" />
                                  Download
                                </Button>
                              </div>
                            </div>
                        ))}
                      </div>
                  )}
                </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Warning Dialog */}
        <Dialog open={showWarning} onOpenChange={setShowWarning}>
          <DialogContent className="max-w-md bg-gradient-to-br from-slate-800 to-[rgb(17,18,21)] via-[#111215] text-white border-brand-border">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <AlertCircle />
                Important Notice
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <p>
                Video generation is a one-time process. You won&apos;t be able to regenerate
                this exact video again.
              </p>
              <p className="font-medium">
                Make sure your description is exactly what you want before proceeding.
              </p>
              <div className="flex gap-2 justify-end">
                <Button
                    variant="outline"
                    className="bg-slate-600 hover:bg-slate-700"
                    onClick={() => setShowWarning(false)}
                >
                  Cancel
                </Button>
                <Button
                    onClick={handleGenerateVideo}
                    className="bg-yellow-600 hover:bg-yellow-700"
                >
                  I Understand - Generate
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </>
  );
}