"use client";

import { useAudioRecorder } from "@/contexts/AudioRecorderContext";
import VideoReady from "@/components/VideoReady";
import PromptSection from "@/components/MyCharacterComponents/PromptSection";
import ImageSection from "@/components/MyCharacterComponents/ImageSection";

export default function Home() {
  const { showVideoPlayer } = useAudioRecorder();

  return (
    <div className="w-full min-h-fit h-[90vh] items-start justify-center bg-brand-background hide-scrollbar">
      {showVideoPlayer ? (
        <VideoReady />
      ) : (
        <div className="flex justify-between md:p-10 p-2 gap-4 md:flex-row flex-col-reverse hide-scrollbar">
          <PromptSection />
          <ImageSection />
        </div>
      )}
    </div>
  );
}
