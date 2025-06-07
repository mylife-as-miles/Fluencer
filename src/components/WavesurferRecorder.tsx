import { useRef, useEffect, useState } from "react";
import WaveSurfer from "wavesurfer.js";
import { useAudioRecorder } from "@/contexts/AudioRecorderContext";
import { FaPlay, FaPause, FaTimes } from "react-icons/fa";
import api from "@/lib/api";
import { toast } from "sonner";

const WavesurferRecorder: React.FC = () => {
  const waveformRef = useRef<HTMLDivElement>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const [recordedTime, setRecordedTime] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const { isRecording, setIsRecording, setAudioBlob, audioBlob } =
    useAudioRecorder();
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (waveformRef.current) {
      wavesurferRef.current = WaveSurfer.create({
        container: waveformRef.current,
        waveColor: "rgb(164,81,230)",
        progressColor: "violet",
        cursorColor: "rgb(114,71,227)",
        barWidth: 3,
        barRadius: 3,
        height: 60,
      });

      const handleError = (error: string | Error) => {
        console.error("Wavesurfer playback error:", error);
        wavesurferRef.current?.un("error", handleError); // Remove the error listener
      };

      wavesurferRef.current.on("error", handleError);

      wavesurferRef.current.on("finish", () => {
        setIsPlaying(false);
      });
    }

    return () => {
      if (wavesurferRef.current) {
        wavesurferRef.current.destroy();
        wavesurferRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (audioBlob && wavesurferRef.current) {
      // console.log("Loading audio blob for playback:", audioBlob);
      // console.log("Audio Blob MIME Type:", audioBlob.type); // Debugging
      wavesurferRef.current.loadBlob(audioBlob);
      wavesurferRef.current.on("ready", () => {
        // console.log("Wavesurfer ready for playback.");
      });
      wavesurferRef.current.on("error", (error) => {
        console.error("Wavesurfer playback error:", error);
      });
      wavesurferRef.current.on("decode", () => {
        // console.log("Wavesurfer decode event fired");
      });
    }
  }, [audioBlob]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const options = { mimeType: "audio/webm; codecs=opus" };
      const recorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
          if (wavesurferRef.current) {
            const blob = new Blob(audioChunksRef.current, {
              type: "audio/webm; codecs=opus",
            });
            wavesurferRef.current?.loadBlob(blob);
          }
        }
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        const audioBlob = new Blob(audioChunksRef.current, {
          type: "audio/webm; codecs=opus",
        });
        audioChunksRef.current = [];
        setAudioBlob(audioBlob);
      };

      recorder.start(100);
      setIsRecording(true);
      startTimer();
    } catch (error) {
      console.error("Error accessing microphone:", error);
    }
  };

  const stopRecording = async () => {
    if (mediaRecorderRef.current) {
      try {
        mediaRecorderRef.current.stop();
        setIsRecording(false);
        stopTimer();

        const audioBlob = new Blob(audioChunksRef.current, {
          type: "audio/webm; codecs=opus",
        });

        const formData = new FormData();
        formData.append("file", audioBlob, "recording.webm");

        const response = await api.post("/api/convert/", formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          responseType: "blob",
        });

        setAudioBlob(response.data);
        audioChunksRef.current = [];
        toast.success("Audio converted successfully");
      } catch (error: unknown) {
        if (typeof error === "object" && error !== null) {
          const errorObject = error as {
            response?: { data?: { error?: string } };
          };

          if (errorObject.response?.data?.error) {
            toast.error(errorObject.response.data.error);
          } else {
            toast.error("Audio conversion failed. Please try again.");
          }
        } else {
          toast.error("An unexpected error occurred. Please try again.");
        }
        console.error("Error during audio conversion:", error);
      }
    }
  };

  const startTimer = () => {
    const startTime = Date.now() - recordedTime;
    timerRef.current = setInterval(() => {
      const elapsedTime = Date.now() - startTime;
      setRecordedTime(elapsedTime);
    }, 1000);
  };

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const formatTime = (milliseconds: number) => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;
  };

  const togglePlayback = () => {
    if (wavesurferRef.current) {
      // console.log("Toggle playback");
      wavesurferRef.current?.playPause();
      setIsPlaying(!isPlaying);
    }
  };

  const clearAudioBlob = () => {
    setAudioBlob(null);
    stopTimer();
    setRecordedTime(0);
    if (wavesurferRef.current) {
      wavesurferRef.current.empty();
    }
  };

  return (
    <div className="bg-brand-input-background rounded-lg rounded-tr-none w-full flex items-center justify-center">
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center w-full gap-2">
          {audioBlob ? (
            <button
              onClick={togglePlayback}
              className="ml-4 rounded-full w-1/12 bg-blue-500 h-full px-2 py-5 flex items-center justify-center"
            >
              <span className="text-white">
                {isPlaying ? <FaPause /> : <FaPlay />}
              </span>
            </button>
          ) : (
            <button
              onClick={isRecording ? stopRecording : startRecording}
              className={`ml-4 ${
                isRecording
                  ? "bg-red-500 rounded-full w-1/12"
                  : "bg-black rounded-md py-4 px-9 w-2/12"
              } w-8 h-8 flex items-center justify-center`}
            >
              <span className="text-white">
                {isRecording ? (
                  <div className="text-white mr-2 text-3xl self-center justify-self-center">■</div>
                ) : (
                  <div className="flex items-center justify-center">
                    <div className="text-red-500 mr-2 text-3xl">●</div>
                    <div className="text-xs font-bold">REC</div>{" "}
                  </div>
                )}
              </span>
            </button>
          )}

          <div ref={waveformRef} className="w-4/6" />
          <span className="text-white text-xs w-1/6">
            {formatTime(recordedTime)} / 10:00
          </span>
          {audioBlob && (
            <button
              onClick={clearAudioBlob}
              className="rounded-full w-4 bg-transparent h-4 flex items-center justify-center self-start justify-self-end"
            >
              <span className="text-white">
                <FaTimes />
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default WavesurferRecorder;
