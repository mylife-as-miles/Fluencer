import { useState, useRef } from "react";
import { FaPlay } from "react-icons/fa6";

interface VideoPlayerProps {
  videoUrl?: string;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ videoUrl }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleVideoEnded = () => {
    setIsPlaying(false);
  };

  const setVideoRef = (element: HTMLVideoElement | null) => {
    videoRef.current = element;
    if (element) {
      element.addEventListener("ended", handleVideoEnded);
    }
  };

  return (
    <span className="relative w-full h-fit flex items-center justify-center rounded-lg overflow-clip">
      <video
        src={videoUrl}
        ref={setVideoRef}
        autoPlay
        className="w-[90vw] aspect-video rounded-md h-[70vh]"
      />
      <span className="absolute inset-0 flex items-center justify-center">
        <span
          onClick={togglePlay}
          className={`w-12 h-12 rounded-full bg-white/30 flex items-center justify-center cursor-pointer p-2 ${
            isPlaying ? "opacity-20" : "opacity-100"
          }`}
        >
          <FaPlay className="text-3xl text-[#333045]" />
        </span>
      </span>
    </span>
  );
};

export default VideoPlayer;
