"use client";

import React, { createContext, useState, useContext } from "react";

interface AudioRecorderContextType {
  isRecording: boolean;
  setIsRecording: React.Dispatch<React.SetStateAction<boolean>>;
  audioBlob: Blob | null;
  setAudioBlob: React.Dispatch<React.SetStateAction<Blob | null>>;
  showVideoPlayer: boolean;
  setShowVideoPlayer: React.Dispatch<React.SetStateAction<boolean>>;
}

const AudioRecorderContext = createContext<
  AudioRecorderContextType | undefined
>(undefined);

export const AudioRecorderProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);

  const value: AudioRecorderContextType = {
    isRecording,
    setIsRecording,
    audioBlob,
    setAudioBlob,
    showVideoPlayer,
    setShowVideoPlayer,
  };

  return (
    <AudioRecorderContext.Provider value={value}>
      {children}
    </AudioRecorderContext.Provider>
  );
};

export const useAudioRecorder = () => {
  const context = useContext(AudioRecorderContext);
  if (!context) {
    throw new Error(
      "useAudioRecorder must be used within an AudioRecorderProvider"
    );
  }
  return context;
};
