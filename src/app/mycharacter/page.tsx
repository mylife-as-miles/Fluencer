"use client";

import { useAudioRecorder } from "@/contexts/AudioRecorderContext";
import VideoReady from "@/components/VideoReady";
import PromptSection from "@/components/MyCharacterComponents/PromptSection";
import PreviewModal from "@/components/MyCharacterComponents/PreviewModal";
import PreviewGallery from "@/components/MyCharacterComponents/PreviewGallery";
import { useEffect } from "react";
import useLoadingStore from "@/lib/loadingStore";
import { useMyCharacterStore } from "@/store/myCharacterStore";
import Cookies from "js-cookie";
import { toast } from "sonner";
import api from "@/lib/api";
import { uploadFileToSupabase } from "@/lib/supabaseUploader";

export default function MyCharacterPage() {
  const { showVideoPlayer } = useAudioRecorder();
  const { startLoading, stopLoading, isLoading } = useLoadingStore();
  const {
    history,
    setHistory,
    previews,
    setPreviews,
    showPopup,
    setShowPopup,
    uploading,
    setUploading,
    draft,
    setDraft,
    pollingInfo,
    setPollingInfo,
    sectionKey,
    setSectionKey,
  } = useMyCharacterStore();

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
    setUploading(true);
    try {
      // 1. Fetch the image as a blob
      const response = await fetch(url);
      const blob = await response.blob();
      // 2. Convert blob to File (give it a name)
      const file = new File([blob], `character-${Date.now()}.png`, {
        type: blob.type,
      });
      // 3. Upload to Supabase
      const supabaseUrl = await uploadFileToSupabase("fluencermedia", file); // replace 'characters' with your bucket name if different
      if (!supabaseUrl) {
        toast.error("Failed to upload image to Supabase.");
        setUploading(false);
        return;
      }
      // 4. Send Supabase URL to backend
      const resp = await api.post(
        "/api/mycharacter/characters/",
        { name: draft.name, image_url: supabaseUrl },
        { headers: { "X-CSRFTOKEN": csrfToken } }
      );
      setHistory([resp.data, ...history]);
      // close modal, clear previews, and bump key to reset form
      setShowPopup(false);
      setPreviews([]);
      setSectionKey(sectionKey + 1);
    } catch (error) {
      console.error(error);
      toast.error("Failed to save character.");
    } finally {
      setUploading(false);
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
          application_status === "FAILED" ||
          application_status === "failed"
        ) {
          setPollingInfo(null);
          if (error_details) {
            toast.error(error_details);
          } else {
            toast.error("Image generation failed.");
          }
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
  }, [pollingInfo, setPollingInfo, setPreviews, setShowPopup]);

  useEffect(() => {
    api.get("/api/mycharacter/characters/").then((r) => setHistory(r.data));
  }, [setHistory]);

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
              isLoading={!!pollingInfo || uploading}
            />
          )}
          <PreviewGallery
            items={history}
            onCharacterDeleted={() => {
              api
                .get("/api/mycharacter/characters/")
                .then((r) => setHistory(r.data));
            }}
          />
        </div>
      )}
    </div>
  );
}
