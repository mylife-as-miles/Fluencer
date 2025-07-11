"use client";

import AvatarSection from "@/components/AvatarSection";
import ScriptSection from "@/components/ScriptSection";
import { useAudioRecorder } from "@/contexts/AudioRecorderContext";
import VideoReady from "@/components/VideoReady";

export default function Home() {
  const { showVideoPlayer } = useAudioRecorder();

  return (
    <div className="w-full min-h-fit h-[90vh] items-start justify-center bg-brand-background hide-scrollbar">
      {showVideoPlayer ? (
        <VideoReady />
      ) : (
        <div className="flex justify-between md:p-10 p-2 gap-4 md:flex-row flex-col-reverse hide-scrollbar">
          <ScriptSection />
          <AvatarSection />
        </div>
      )}
    </div>
  );
}
