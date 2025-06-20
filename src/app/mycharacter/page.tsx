"use client";

import { useAudioRecorder } from "@/contexts/AudioRecorderContext";
import VideoReady from "@/components/VideoReady";
import PromptSection from "@/components/MyCharacterComponents/PromptSection";
import PreviewModal from "@/components/MyCharacterComponents/PreviewModal";
import PreviewGallery from "@/components/MyCharacterComponents/PreviewGallery";
import { useState, useEffect } from "react";
import useLoadingStore from "@/lib/loadingStore";
import Cookies from "js-cookie";
import { toast } from "sonner";
import api from "@/lib/api";

export default function MyCharacterPage() {
  const { showVideoPlayer } = useAudioRecorder();
  const { startLoading, stopLoading, isLoading } = useLoadingStore();
  const [history, setHistory] = useState<
    { id: number; name: string; image_url: string }[]
  >([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [showPopup, setShowPopup] = useState(false);
  const [draft, setDraft] = useState<{
    name: string;
    prompt: string;
    aspect_ratio: string;
    model: string;
  } | null>(null);
  // key for remounting PromptSection to reset internal form state
  const [sectionKey, setSectionKey] = useState(0);

  const handleGenerate = async (data: {
    name: string;
    prompt: string;
    aspect_ratio: string;
    model: string;
  }) => {
    const csrfToken = Cookies.get("csrf_token");
    if (!csrfToken) {
      toast.error("Please log in to generate images.");
      return;
    }
    startLoading();
    let endpoint = "/api/mycharacter/character/flux/";
    if (data.model === "Stable Diffusion")
      endpoint = "/api/mycharacter/character/gpt-image/";
    else if (data.model === "Midjourney")
      endpoint = "/api/mycharacter/character/ideogram/";
    else if (data.model === "Imagen")
      endpoint = "/api/mycharacter/character/imagen/";
    else if (data.model === "Minimax")
      endpoint = "/api/mycharacter/character/minimax/";
    else if (data.model === "Recraft")
      endpoint = "/api/mycharacter/character/recraft/";
    setDraft(data);
    try {
      const response = await api.post(
        endpoint,
        { prompt: data.prompt, aspect_ratio: data.aspect_ratio },
        { headers: { "X-CSRFTOKEN": csrfToken } }
      );
      if (response.status >= 200 && response.status < 300) {
        const urls = response.data.generated_image_urls || [];
        setPreviews(urls);
        toast.success("Images generated successfully.");
        setShowPopup(true);
      } else {
        toast.error("Image generation failed.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Server error generating images.");
    } finally {
      stopLoading();
    }
  };
  const handleConfirm = async (url: string) => {
    if (!draft) return;
    const csrfToken = Cookies.get("csrf_token");
    try {
      const resp = await api.post(
        "/api/mycharacter/characters/",
        { name: draft.name, image_url: url },
        { headers: { "X-CSRFTOKEN": csrfToken } }
      );
      setHistory((h) => [resp.data, ...h]);
      // close modal, clear previews, and bump key to reset form
      setShowPopup(false);
      setPreviews([]);
      setSectionKey((k) => k + 1);
    } catch (error) {
      console.error(error);
      toast.error("Failed to save character.");
    }
  };
  useEffect(() => {
    api.get("/api/mycharacter/characters/").then((r) => setHistory(r.data));
  }, []);

  return (
    <div className="w-full min-h-fit h-[90vh] items-start justify-center bg-brand-background hide-scrollbar">
      {showVideoPlayer ? (
        <VideoReady />
      ) : (
        <div className="flex md:flex-row flex-col-reverse p-2 md:p-10 gap-4 hide-scrollbar">
          <PromptSection
            key={sectionKey}
            onGenerate={handleGenerate}
            isLoading={isLoading}
            previews={previews}
            showPopup={showPopup}
            onViewPreviews={() => setShowPopup(true)}
          />
          {showPopup && (
            <PreviewModal
              images={previews}
              open={showPopup}
              onClose={() => setShowPopup(false)}
              onConfirm={handleConfirm}
            />
          )}
          <PreviewGallery items={history} />
        </div>
      )}
    </div>
  );
}
