import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useState, useEffect } from "react";
import {
  useMyAvatarStore,
  SubmitMyAvatarVideoPayload,
} from "@/lib/myAvatarStore";
import { toast } from "sonner";
import { PropagateLoader } from "react-spinners";
import { useGenerateAvatarStore } from "@/lib/generateAvatarStore";
import { FiEdit3, FiCheckCircle } from "react-icons/fi";
import { useAudioRecorder } from "@/contexts/AudioRecorderContext";
import { useVoiceStore } from "@/lib/voiceStore";

const TTSGeneratorPopup = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  const { setShowVideoPlayer } = useAudioRecorder();
  const {
    sendTTS,
    msg,
    audioSrc,
    setAudioSrc,
    userVoiceId,
    myVideoAvatar,
    submitMyAvatarVideo,
    isSkipRs,
    setIsSkipRs,
    isCaptionEnabled,
    setIsCaptionEnabled,
    captionAlign,
    setMsg,
    setUserVoiceId,
    awsResult,
    setAwsResult,
  } = useMyAvatarStore();
  const [waitingForVideo, setWaitingForVideo] = useState(false);
  const { selectedTtsLanguage, selectedTtsRegion } = useGenerateAvatarStore();
  const selectedTtsVoiceId = useVoiceStore(
    (state) => state.selectedAvailableVoice
  );

  const [isGeneratingTTS, setIsGeneratingTTS] = useState(false);
  const [isSubmittingVideo, setIsSubmittingVideo] = useState(false);
  const [generationAttempted, setGenerationAttempted] = useState(false);

  useEffect(() => {
    if (isOpen && !generationAttempted) {
      setGenerationAttempted(true);
      setIsGeneratingTTS(true);

      const generateTTS = async () => {
        if (!msg) {
          toast.error("Message for TTS must be provided.");
          onClose(); // Close if essential data is missing
          return;
        }
        // Require at least one voice identifier
        if (!userVoiceId && !selectedTtsVoiceId) {
          toast.error("A voice must be selected for TTS.");
          onClose();
          return;
        }
        if (!selectedTtsLanguage || !selectedTtsRegion) {
          toast.error("Country and Region must be selected for TTS.");
          onClose();
          return;
        }

        const payload: Parameters<typeof sendTTS>[0] = {
          msg,
          // include either cloned voice or built-in TTS voice
          ...(selectedTtsVoiceId ? { tts_id: selectedTtsVoiceId } : {}),
          ...(userVoiceId ? { user_voice_id: userVoiceId } : {}),
          speechRate: 1,
          country: selectedTtsLanguage,
          region: selectedTtsRegion,
        };

        const success = await sendTTS(payload);
        setIsGeneratingTTS(false);
        if (!success) {
          // Error toast is handled in sendTTS, but we might want to close or allow retry
          // For now, keep it open to allow user to decide next step
        }
      };

      generateTTS();
    } else if (!isOpen) {
      // Reset states when dialog is closed
      setGenerationAttempted(false);
      setIsGeneratingTTS(false);
      setIsSubmittingVideo(false);
      // audioSrc is reset via handleEditOrClose if user chooses that path
    }
  }, [
    isOpen,
    msg,
    userVoiceId,
    selectedTtsVoiceId,
    sendTTS,
    onClose,
    selectedTtsLanguage,
    selectedTtsRegion,
    generationAttempted,
  ]);

  const handleEditOrClose = () => {
    setAudioSrc(""); // Clear the audio source
    onClose();
  };

  const handleContinue = async () => {
    if (!audioSrc) {
      toast.error("No audio generated to continue.");
      return;
    }
    if (!myVideoAvatar) {
      toast.error("No avatar selected to generate video for.");
      return;
    }

    setIsSubmittingVideo(true);

    const payload: SubmitMyAvatarVideoPayload = {
      title: myVideoAvatar.name || "Generated Video",
      anchor_id: myVideoAvatar._id,
      anchor_type: 1, // Assuming 1 for custom avatars from MyAvatar
      audioSrc: audioSrc,
      resolution: 1080, // Default resolution
      web_bg_width: myVideoAvatar.width || 1920,
      web_bg_height: myVideoAvatar.height || 1080,
      web_people_width: myVideoAvatar.width || 0,
      web_people_height: myVideoAvatar.height || 0,
      web_people_x: 0,
      web_people_y: 0,
      isSkipRs: isSkipRs,
      isCaptionEnabled: isCaptionEnabled,
      ...(isCaptionEnabled && { captionAlign }),
      msg: msg,
    };

    const success = await submitMyAvatarVideo(payload);
    setIsSubmittingVideo(false);

    if (success) {
      // start waiting for polling to complete
      onClose();
      setWaitingForVideo(true);
    }
  };

  // when polling finishes successfully, show the video player
  useEffect(() => {
    if (waitingForVideo && awsResult?.status === "success") {
      setWaitingForVideo(false);
      onClose();
      setShowVideoPlayer(true);
      // Clear all related state after successful polling
      setAudioSrc("");
      setMsg("");
      setIsSkipRs(false);
      setIsCaptionEnabled(false);
      setUserVoiceId("");
    }
  }, [
    awsResult,
    waitingForVideo,
    onClose,
    setShowVideoPlayer,
    setAudioSrc,
    setMsg,
    setIsSkipRs,
    setIsCaptionEnabled,
    setUserVoiceId,
    setAwsResult,
  ]);

  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent className="bg-gradient-to-br from-slate-800 to-[rgb(17,18,21)] via-[#111215] text-white border-slate-700 max-w-lg w-full">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-xl">
            Generated Audio Preview
          </AlertDialogTitle>
          {isGeneratingTTS && (
            <AlertDialogDescription className="text-sm text-slate-400">
              Generating your audio, please wait...
            </AlertDialogDescription>
          )}
          {!isGeneratingTTS && !audioSrc && generationAttempted && (
            <AlertDialogDescription className="text-sm text-red-400">
              Failed to generate audio. You can close this and try again.
            </AlertDialogDescription>
          )}
        </AlertDialogHeader>

        {(isGeneratingTTS || isSubmittingVideo) && (
          <div className="absolute inset-0 bg-slate-900/80 flex flex-col items-center justify-center z-10 rounded-lg">
            <PropagateLoader size={15} color="#A855F7" />
            <p className="mt-4 text-slate-300">
              {isSubmittingVideo
                ? "Starting video generation..."
                : "Generating audio..."}
            </p>
          </div>
        )}

        <div className="space-y-4 my-4">
          <div>
            <label
              htmlFor="tts-text"
              className="block text-sm font-medium text-slate-300 mb-1"
            >
              Generated from text:
            </label>
            <Textarea
              id="tts-text"
              value={msg}
              readOnly
              className="w-full min-h-[80px] bg-slate-700 border-slate-600 text-slate-200 rounded-md focus-visible:ring-brand-accent-cyan"
            />
          </div>

          {audioSrc && !isGeneratingTTS && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">
                Audio Preview:
              </label>
              <audio
                controls
                src={audioSrc}
                className="w-full h-12 rounded-md bg-slate-700"
              >
                Your browser does not support the audio element.
              </audio>
            </div>
          )}
        </div>

        <AlertDialogFooter className="flex sm:justify-between gap-2">
          <Button
            variant="outline"
            onClick={handleEditOrClose}
            disabled={isGeneratingTTS || isSubmittingVideo}
            className="border-slate-600 hover:bg-slate-700/40 bg-slate-700 hover:text-white"
          >
            <FiEdit3 className="mr-2 h-4 w-4" /> Edit Script
          </Button>
          <Button
            onClick={handleContinue}
            disabled={!audioSrc || isGeneratingTTS || isSubmittingVideo}
            className="bg-brand-input-background hover:bg-brand-input-background/50 text-white"
          >
            <FiCheckCircle className="mr-2 h-4 w-4" /> Continue
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default TTSGeneratorPopup;
