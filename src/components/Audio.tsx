"use client";

import { useState, useRef, useCallback } from "react";
import { IoCloudUploadOutline } from "react-icons/io5";
import WavesurferRecorder from "./WavesurferRecorder";
import { useAudioRecorder } from "@/contexts/AudioRecorderContext";

const Audio = () => {
  const [uploadedAudio, setUploadedAudio] = useState<string | null>(null);
  const { isRecording, audioBlob } = useAudioRecorder();
  const dragAreaRef = useRef<HTMLLabelElement>(null);

  const handleUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setUploadedAudio(url);
    }
  };

  const handleDrop = useCallback((event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();

    const files = event.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type.startsWith("audio/")) {
        const url = URL.createObjectURL(file);
        setUploadedAudio(url);
      }
    }
  }, []);

  const handleDragOver = useCallback(
    (event: React.DragEvent<HTMLLabelElement>) => {
      event.preventDefault();
      event.stopPropagation();
    },
    []
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center gap-4 py-4">
        <input
          type="file"
          id="audio-upload"
          accept="audio/*"
          onChange={handleUpload}
          className="hidden"
          disabled={isRecording || (audioBlob ? true : false)}
        />
        <div className="w-full space-y-2">
          <p className="font-bold text-xl">Upload audio</p>
          <label
            htmlFor="audio-upload"
            className={`cursor-pointer flex flex-col items-center justify-center gap-2 p-6  w-full border border-[#f2f1f3] border-dashed rounded-lg ${
              isRecording || audioBlob
                ? "cursor-not-allowed opacity-50 bg-gray-700 text-gray-400"
                : "bg-[#333045] text-[#f2f1f3]"
            } ${uploadedAudio ? "cursor-not-allowed pointer-events-none" : ""}`}
            ref={dragAreaRef}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            {uploadedAudio ? (
              <audio
                controls
                src={uploadedAudio}
                className="mb-4 pointer-events-auto"
              >
                Your browser does not support the audio element.
              </audio>
            ) : (
              <>
                <IoCloudUploadOutline size={32} className="" />
                <p className="text-sm ">Click or file to this area to upload</p>
                <p className="text-xs ">
                  Supports MP3, WAV and m4a. 10 mins max
                </p>
              </>
            )}
          </label>
          {isRecording && (
            <p className="text-xs text-gray-400 mt-1">
              Stop recording to upload
            </p>
          )}
        </div>

        {/* Recorder Controls */}
        <div className="w-full space-y-2 ">
          <p className="font-bold text-xl">Record audio</p>
          <WavesurferRecorder />
        </div>
      </div>
    </div>
  );
};

export default Audio;
