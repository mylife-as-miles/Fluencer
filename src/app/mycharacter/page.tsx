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
  const [pollingInfo, setPollingInfo] = useState<{
    taskId: string;
    requestId: number;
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
    // Map UI model names to API endpoints
    const modelEndpointMap: Record<string, string> = {
      "Flux 1.1 Pro Ultra": "/api/mycharacter/character/flux/",
      "OpenAI Image 1": "/api/mycharacter/character/gpt-image/",
      "Ideogram V3 Quality": "/api/mycharacter/character/ideogram/",
      "Imagen 4": "/api/mycharacter/character/imagen/",
      "Minimax Image 01": "/api/mycharacter/character/minimax/",
      "Recraft V3": "/api/mycharacter/character/recraft/",
    };
    const endpoint =
      modelEndpointMap[data.model] || "/api/mycharacter/character/flux/";
    setDraft(data);
    try {
      const response = await api.post(
        endpoint,
        { prompt: data.prompt, aspect_ratio: data.aspect_ratio },
        { headers: { "X-CSRFTOKEN": csrfToken } }
      );
      if (response.status >= 200 && response.status < 300) {
        const { task_id, request_id, model } = response.data;
        setPreviews([]);
        setShowPopup(true);
        setPollingInfo({ taskId: task_id, requestId: request_id, model });
      } else {
        toast.error("Image generation failed to start.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Server error starting image generation.");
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
    if (!pollingInfo) return;

    let isCancelled = false;

    const poll = async () => {
      if (isCancelled) return;

      try {
        const { taskId, requestId, model } = pollingInfo;
        const encodedModel = encodeURIComponent(model);
        const response = await api.get(
          `/api/mycharacter/task_status/${encodedModel}/${requestId}/${taskId}/`
        );

        if (isCancelled) return;

        const {
          celery_status,
          application_status,
          result_url,
          error_details,
          replicate_output,
        } = response.data;

        if (celery_status === "SUCCESS" || application_status === "COMPLETED") {
          setPollingInfo(null);
          let images: string[] = [];
          if (replicate_output && Array.isArray(replicate_output.image_urls)) {
            images = replicate_output.image_urls;
          } else if (typeof result_url === "string" && result_url.length > 0) {
            images = [result_url];
          }
          if (images.length > 0) {
            setPreviews(images);
            toast.success("Images generated successfully.");
          } else {
            toast.error("Generation finished, but no images were returned.");
            setShowPopup(false);
          }
        } else if (
          celery_status === "FAILURE" ||
          application_status === "FAILED"
        ) {
          setPollingInfo(null);
          toast.error(error_details || "Image generation failed.");
          setShowPopup(false);
        } else {
          // Still processing, poll again after a delay
          setTimeout(poll, 5000);
        }
      } catch (error) {
        if (isCancelled) return;
        console.error(error);
        setPollingInfo(null);
        toast.error("Server error while checking image status.");
        setShowPopup(false);
      }
    };

    poll();

    return () => {
      isCancelled = true;
    };
  }, [pollingInfo]);

  useEffect(() => {
    api.get("/api/mycharacter/characters/").then((r) => setHistory(r.data));
  }, []);

  const handleCloseModal = () => {
    setShowPopup(false);
    setPollingInfo(null); // Stop polling if user closes modal
  };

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
              onClose={handleCloseModal}
              onConfirm={handleConfirm}
              isLoading={!!pollingInfo}
            />
          )}
          <PreviewGallery items={history} />
        </div>
      )}
    </div>
  );
}
