"use client";

import { useState, useRef } from "react";
import { Button } from "./ui/button";
import { FaPlay } from "react-icons/fa6";
import { PiCaretLeftBold } from "react-icons/pi";
import { useAudioRecorder } from "@/contexts/AudioRecorderContext";
import useLoadingStore from "@/lib/loadingStore";
import { useMyAvatarStore } from "@/lib/myAvatarStore";
import DownloadVideoButton from "./DownloadVideoButton";

const VideoReady = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const { setShowVideoPlayer, showVideoPlayer } = useAudioRecorder();
  const { pollResult, setPollResult } = useLoadingStore();
  const { awsResult, setAwsResult } = useMyAvatarStore();

  const videoUrl =
    pollResult?.url && pollResult?.url !== ""
      ? pollResult.url
      : awsResult?.result && awsResult?.result !== ""
      ? awsResult.result
      : "";

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleVideoEnded = () => {
    setIsPlaying(false);
  };

  const setVideoRef = (el: HTMLVideoElement | null) => {
    videoRef.current = el;
    if (el) {
      el.addEventListener("ended", handleVideoEnded);
    }
  };

  if (!showVideoPlayer) return null;

  return (
    <div className="h-full min-h-fit p-3 bg-gradient-to-tr from-blue-950/60 via-brand-background to-blue-950/60 w-full flex items-center justify-center flex-col">
      <PiCaretLeftBold
        className="text-white text-2xl cursor-pointer self-start ml-10"
        onClick={() => {
          setShowVideoPlayer(false);
          setPollResult(null);
          setAwsResult(null);
        }}
      />
      <div className="relative rounded-lg overflow-hidden max-w-72 min-h-96 h-full max-h-[70vh] bg-[#333045]">
        <video
          ref={setVideoRef}
          src={videoUrl}
          className="w-full h-full object-cover cursor-pointer"
          onClick={togglePlay}
        />
        {!isPlaying && (
          <div
            className="absolute inset-0 flex items-center justify-center"
            onClick={togglePlay}
          >
            <div className="w-12 h-12 rounded-full bg-pink-500 flex items-center justify-center cursor-pointer p-2 opacity-100">
              <FaPlay className="text-3xl text-[#333045]" />
            </div>
          </div>
        )}
      </div>
      <div className="mt-8 flex space-x-4">
        <DownloadVideoButton videoUrl={videoUrl || ""} />
        <Button
          variant="default"
          className="bg-pink-500 hover:bg-pink-600 font-bold"
          onClick={() => {
            setShowVideoPlayer(false);
            setPollResult(null);
            setAwsResult(null);
          }}
        >
          Create New Video
        </Button>
      </div>
    </div>
  );
};

export default VideoReady;
