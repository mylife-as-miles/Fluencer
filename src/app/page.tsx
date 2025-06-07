"use client";

import { useEffect } from "react";
import AvatarSection from "@/components/AvatarSection";
import ScriptSection from "@/components/ScriptSection";
import { useAudioRecorder } from "@/contexts/AudioRecorderContext";
import VideoReady from "@/components/VideoReady";
import useAuthStore from "@/lib/authStore";
import api from "@/lib/api";
import { toast } from "sonner";

export default function Home() {
  const { showVideoPlayer } = useAudioRecorder();
  const setUserAvatar = useAuthStore((state) => state.setUserAvatar);
  const setUserName = useAuthStore((state) => state.setUserName);
  const setUserEmail = useAuthStore((state) => state.setUserEmail);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const userData = (await api.get("/api/auth/profile/")).data;
        setUserAvatar(userData.avatar);
        setUserName(userData.name);
        setUserEmail(userData.email);
      } catch (error) {
        console.error("Failed to fetch profile:", error);
        toast.error("Failed to fetch profile. Please try again.");
      }
    };
    fetchProfile();
  }, [setUserAvatar, setUserName, setUserEmail]);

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
