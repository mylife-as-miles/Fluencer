"use client";

import { useAudioRecorder } from "@/contexts/AudioRecorderContext";
import VideoReady from "@/components/VideoReady";
import PromptSection from "@/components/MyCharacterComponents/PromptSection";
import PreviewGallery from "@/components/MyCharacterComponents/PreviewGallery";
import { useState } from "react";
import useLoadingStore from "@/lib/loadingStore";
import Cookies from "js-cookie";
import { toast } from "sonner";
import api from "@/lib/api";

export default function Home() {
  const { showVideoPlayer } = useAudioRecorder();
  const { startLoading, stopLoading, isLoading } = useLoadingStore();
  const [prompt, setPrompt] = useState("");
  const [refImage, setRefImage] = useState<File | null>(null);
  const [aspectRatio, setAspectRatio] = useState("9:16");
  const [model, setModel] = useState("Flux 40");
  const [styleValue, setStyleValue] = useState("Realistic");
  const [numImages, setNumImages] = useState("4");
  const [imageUrls, setImageUrls] = useState<string[]>([]);

  const handleGenerate = async () => {
    const csrfToken = Cookies.get("csrf_token");
    if (!csrfToken) {
      toast.error("Please log in to generate images.");
      return;
    }
    startLoading();
    let endpoint = "/api/mycharacter/character/flux/";
    if (model === "Stable Diffusion")
      endpoint = "/api/mycharacter/character/gpt-image/";
    if (model === "Midjourney")
      endpoint = "/api/mycharacter/character/ideogram/";
    try {
      let response;
      if (refImage) {
        const formData = new FormData();
        formData.append("prompt", prompt);
        formData.append("aspect_ratio", aspectRatio);
        formData.append("style", styleValue);
        formData.append("count", numImages);
        formData.append("ref_image", refImage);
        response = await api.post(endpoint, formData, {
          headers: {
            "X-CSRFTOKEN": csrfToken,
            "Content-Type": "multipart/form-data",
          },
        });
      } else {
        const payload = {
          prompt,
          aspect_ratio: aspectRatio,
          // style: styleValue,
          // count: Number(numImages),
        };
        response = await api.post(endpoint, payload, {
          headers: { "X-CSRFTOKEN": csrfToken },
        });
      }
      if (response.status === 200 || response.status === 201) {
        setImageUrls(response.data.generated_image_urls || []);
        toast.success("Images generated successfully.");
      } else {
        toast.error("Image generation failed.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Server error generating images.");
    } finally {
      stopLoading();
    }
  };

  return (
    <div className="w-full min-h-fit h-[90vh] items-start justify-center bg-brand-background hide-scrollbar">
      {showVideoPlayer ? (
        <VideoReady />
      ) : (
        <div className="flex md:flex-row flex-col-reverse p-2 md:p-10 gap-4 hide-scrollbar">
          <PromptSection
            prompt={prompt}
            setPrompt={setPrompt}
            refImage={refImage}
            setRefImage={setRefImage}
            aspectRatio={aspectRatio}
            setAspectRatio={setAspectRatio}
            model={model}
            setModel={setModel}
            styleValue={styleValue}
            setStyleValue={setStyleValue}
            numImages={numImages}
            setNumImages={setNumImages}
            onGenerate={handleGenerate}
            isLoading={isLoading}
          />
          <PreviewGallery imageUrls={imageUrls} />
        </div>
      )}
    </div>
  );
}
