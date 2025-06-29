"use client";

import ScriptTextArea from "@/components/ScriptTextArea";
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
import api from "@/lib/api";
import Cookies from "js-cookie";
import { Image, Loader } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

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
  const [taskId, setTaskId] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", files[0]);

      const csrfToken = Cookies.get("csrf_token");
      const response = await api.post("/api/upload/", formData, {
        headers: {
          "X-CSRFTOKEN": csrfToken,
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.data.url) {
        setImageUrl(response.data.url);
        toast.success("Image uploaded successfully!");
      }
    } catch (err) {
      toast.error("Image upload failed");
      console.error("Error uploading image:", err);
    } finally {
      setUploading(false);
    }
  };

  // Function to generate video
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
    setTaskId(null);

    try {
      const csrfToken = Cookies.get("csrf_token");
      let endpoint = "";
      let requestBody = {};

      // Determine the endpoint based on model and style
      if (selectedModel === "kling2.1") {
        endpoint = activeStyle === "Image To Video"
            ? "/api/videogenerator/i2v/kling-master/"
            : "/api/videogenerator/t2v/kling-master/";
      } else if (selectedModel === "minimax02") {
        endpoint = activeStyle === "Image To Video"
          ? "/api/videogenerator/i2v/minimax-hailuo/"
          : "/api/videogenerator/t2v/minimax-hailuo-t2v/";
      } else if (selectedModel === "veo3") {
        endpoint = "/api/videogenerator/t2v/veo3/";
      } else if (selectedModel === "seedance1.0") {
        endpoint = activeStyle === "Image To Video"
          ? "/api/videogenerator/i2v/seedance-pro/"
          : "/api/videogenerator/t2v/seedance-pro-t2v/";
      } else if (selectedModel === "wan2.1") {
        endpoint = activeStyle === "Image To Video"
          ? "/api/videogenerator/i2v/wan-pro/"
          : "/api/videogenerator/t2v/wan-pro/";
      }

      // Prepare the request body
      requestBody = activeStyle === "Image To Video"
          ? { prompt: scriptText, image_url: imageUrl }
          : { prompt: scriptText };

      const response = await api.post(endpoint, requestBody, {
        headers: {
          "X-CSRFTOKEN": csrfToken,
          "Content-Type": "application/json",
        },
      });

      if (response.data && response.data.task_id) {
        setTaskId(response.data.task_id);
        toast.success("Video generation started");
        pollVideoStatus(response.data.task_id);
      } else {
        throw new Error("Invalid response from server");
      }
    } catch (error: any) {
      console.error("Error generating video:", error);
      const errorMessage = error.response?.data?.error || error.message;
      toast.error(`Failed to generate video: ${errorMessage}`);
      setIsGenerating(false);
    }
  };

  // Function to poll for video status
  const pollVideoStatus = async (taskId: string) => {
    try {
      const csrfToken = Cookies.get("csrf_token");
      const response = await api.get(`/api/videogenerator/t2v/${taskId}/status/`, {
        headers: { "X-CSRFTOKEN": csrfToken },
      });

      const data = response.data;

      // Normalize the status to uppercase for consistent comparison
      const status = data.status.toUpperCase();

      // Handle different status cases
      switch (status) {
        case "SUCCESS":
        case "COMPLETED": // Handle both possible success states
          toast.success("Video generation completed");
          setIsGenerating(false);
          if (data.result?.video?.url) {
            setVideoUrl(data.result.video.url);
          } else if (data.result?.url) { // Alternative response format
            setVideoUrl(data.result.url);
          } else {
            console.error("No video URL in response:", data);
            toast.error("Video generated but no URL returned");
          }
          break;

        case "SUBMITTED":
        case "PROCESSING":
        case "PENDING": // Explicitly handle PENDING status
          toast.info(`Video generation in progress (${status.toLowerCase()})`, {
            id: "video-generation-progress",
            duration: 2000,
          });
          setTimeout(() => pollVideoStatus(taskId), 3000);
          break;

        case "FAILED":
          toast.error(`Video generation failed: ${data.error_details || "Unknown error"}`);
          setIsGenerating(false);
          break;

        default:
          console.error("Unknown status:", status);
          toast.error(`Unexpected status from server: ${status}`);
          setIsGenerating(false);
      }
    } catch (error: any) {
      console.error("Error polling video status:", error);

      if (error.response?.status === 404) {
        toast.error("Video task not found. It may have expired.");
      } else {
        toast.error("Failed to check video status");
      }

      setIsGenerating(false);
    }
  };


  return (
    <div className="w-full min-h-fit h-[90vh] items-start justify-center bg-brand-background hide-scrollbar text-white p-4 py-10">
      <h2 className="text-3xl font-bold">Video Generation</h2>
      <div className="w-full h-[0.025rem] my-3 bg-muted-foreground" />
      <p className="text-sm text-muted-foreground">
        Video Generator allows you to generate cinematic sequences with
        consistent characters, camera motion, and style across multiple shots,
        from a single prompt and image reference.
      </p>

      <div className="flex flex-col my-6 gap-2">
        <h2 className="text-xl font-bold">Select Mode</h2>
        <div className="flex gap-3 w-full  items-center justify-center">
          {styles.map((style) => (
            <button
              key={style}
              onClick={() => setActiveStyle(style)}
              className={`text-white px-4 w-full py-2 rounded-lg ${
                activeStyle === style
                  ? "bg-brand-button-start"
                  : "border border-brand-border bg-slate-900"
              }`}
            >
              {style}
            </button>
          ))}
        </div>
      </div>

      {/* DROPDOWN */}
      <Select onValueChange={(value) => setSelectedModel(value)}>
        <SelectTrigger className="w-[250px] ml-auto mt-6">
          <SelectValue placeholder="Select a Model" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>AI Models</SelectLabel>
            <SelectItem value="wan2.1">Wan 2.1 Pro</SelectItem>
            <SelectItem value="veo3">
              {activeStyle === "Text To Video" ? "Veo 3.0" : ""}
            </SelectItem>
            <SelectItem value="kling2.1">Kling 2.1 Master</SelectItem>
            <SelectItem value="minimax02">Minimax 02</SelectItem>
            <SelectItem value="seedance1.0">Seedance 1.0 Pro</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>

      <div className=" mx-auto w-full min-h-fit h-[60vh] items-start justify-center bg-brand-background hide-scrollbar text-white p-4 ">
        {/* CHARACTER IMAGE */}
        <div className="flex flex-col sm:flex-row gap-4 mx-auto">
          {/* Left: Image and prompt */}
          <div className="flex-1 flex flex-col gap-4">
            {/* IMAGE UPLOAD AND PREVIEW */}
            <div className="space-y-2">
              {activeStyle === "Image To Video" && (
                <>
                  <div className="flex flex-row justify-between my-6">
                    <h2 className="text-xl font-bold">Character Image</h2>
                    <div
                      className="py-2 px-3 cursor-pointer bg-slate-800 rounded-full flex gap-2 items-center"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Image className="w-4 h-4 " />
                      <span className="text-sm">Upload</span>
                      <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileUpload}
                      />
                    </div>
                  </div>

                  <p className="text-sm text-slate-300">
                    It is recommended that your character is against a white or
                    plain background for best results.
                  </p>

                  <div className="w-full bg-slate-800 flex items-center justify-center aspect-video rounded-md">
                    {uploading && (
                      <Loader className="animate-spin text-purple-500 size-6" />
                    )}
                    {imageUrl && (
                      <img
                        src={imageUrl}
                        alt="Character Image"
                        className="aspect-video h-full object-contain"
                      />
                    )}
                    {!imageUrl && !uploading && (
                      <div className="text-sm text-center flex flex-col items-center text-slate-300">
                        <Image className="size-20" />
                        <p className="mt-2">
                          Uploaded Image will be displayed here
                        </p>
                      </div>
                    )}
                  </div>
                </>
              )}
              <div className="flex flex-col mt-3 sm:mt-0 justify-center bg-slate-900 rounded-lg border-none p-4">
                <ScriptTextArea
                  characterLimit={400}
                  value={scriptText}
                  onChange={setScriptText}
                />
              </div>

              <p className="text-sm text-muted-foreground">
                Describe the scene, character actions, camera angles, and any
                specific details you want to see in the video.
              </p>
            </div>
            <Button 
              onClick={generateVideo}
              disabled={isGenerating || (!scriptText || (activeStyle === "Image To Video" && !imageUrl) || !selectedModel)}
              className="text-white font-bold sm:text-xl bg-gradient-to-tr from-brand-accent-blue via-brand-button-start to-brand-button-end sm:py-7 py-4 w-full hover:scale-105 transition-all ease-in-out"
            >
              {isGenerating ? (
                  <>
                    <Loader className="animate-spin text-purple-500 size-6" />
                    Generating...
                  </>
              ) : "Generate Video"}
            </Button>
          </div>
          {/* Generated Video */}
          {/* Generated Video Preview/Player */}
          <div className=" bg-slate-800 flex flex-1 items-center justify-center aspect-video rounded-md mt-4">
            {videoUrl ? (
              <video
                src={videoUrl}
                controls
                className="w-full h-full object-contain rounded"
                poster={imageUrl || undefined}
              />
            ) : (
              <div className="flex flex-col items-center justify-center w-full h-full text-slate-400">
                <span className="text-3xl mb-2">🎬</span>
                <p className="text-center">
                  Your generated video will appear here.
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Generate a video to preview and download it here.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
