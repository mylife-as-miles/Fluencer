import { useRef, useState, useCallback } from "react";
import UploadBox from "./UploadBox";
import { FiX, FiArrowRight, FiPlay, FiPause } from "react-icons/fi";
import { FaCoins } from "react-icons/fa";
import { IoCloudUploadOutline } from "react-icons/io5";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
} from "./ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useVoiceStore } from "@/lib/voiceStore";

const MyVoiceForm = () => {
  const [isUploadingLocal, setIsUploadingLocal] = useState(false);
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);
  const audioRefs = useRef<(HTMLAudioElement | null)[]>([]);

  const {
    name,
    voiceUrls,
    trainMode,
    gender,
    isSubmitting,
    previewAudioUrl,
    isPreviewOpen,
    voices,
    setName,
    setTrainMode,
    setGender,
    setPreviewAudioUrl,
    setIsPreviewOpen,
    submitVoiceForm,
    removeVoiceUrl,
    addVoiceUrls,
    uploadFiles,
    toggleShowForm,
  } = useVoiceStore();

  const dragAreaRef = useRef<HTMLLabelElement>(null);

  const handleNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setName(event.target.value);
  };

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = event.target.files;
    if (!files) return;
    setIsUploadingLocal(true);
    try {
      const urls = await uploadFiles("fluencermedia", files);
      addVoiceUrls(urls);
    } catch (error) {
      console.error(error);
    } finally {
      setIsUploadingLocal(false);
    }
  };

  // Function to handle audio preview
  const handlePreviewAudio = (url: string) => {
    setPreviewAudioUrl(url);
    setIsPreviewOpen(true);
  };

  // Function to handle drag-and-drop file uploads
  const handleDrop = useCallback(
    async (event: React.DragEvent<HTMLLabelElement>) => {
      event.preventDefault();
      event.stopPropagation();
      const files = event.dataTransfer.files;
      if (files && files.length > 0) {
        setIsUploadingLocal(true);
        try {
          const urls = await uploadFiles("fluencermedia", files);
          addVoiceUrls(urls);
        } catch (error) {
          console.error(error);
        } finally {
          setIsUploadingLocal(false);
        }
      }
    },
    [addVoiceUrls, uploadFiles]
  );

  // Function to handle drag-over events
  const handleDragOver = useCallback(
    (event: React.DragEvent<HTMLLabelElement>) => {
      event.preventDefault();
      event.stopPropagation();
    },
    []
  );

  const handlePlayPause = (index: number) => {
    const audio = audioRefs.current[index];
    if (!audio) return;
    if (playingIndex === index) {
      audio.pause();
      setPlayingIndex(null);
    } else {
      if (playingIndex !== null && audioRefs.current[playingIndex]) {
        audioRefs.current[playingIndex]?.pause();
      }
      audio.play();
      setPlayingIndex(index);
    }
  };

  // Show the back button only if there are existing voices
  const hasVoices = voices.length > 0;

  return (
    <div className="bg-dark-gradient rounded-lg p-8 space-y-6 border border-blue-950/80">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">
          Create New Voice Clone
        </h2>
        {hasVoices && (
          <button
            onClick={toggleShowForm}
            className="flex items-center gap-1 text-sm text-gray-300 hover:text-white transition-colors"
          >
            <span className="hidden md:block">Back to voices</span>

            <FiArrowRight className="md:h-4 md:w-4 h-6 w-6" />
          </button>
        )}
      </div>

      <p className="text-sm text-gray-300">
        Upload your voice to create a custom AI voice clone.
      </p>

      <div className="space-y-4">
        <input
          type="text"
          placeholder="Voice Clone Name"
          value={name}
          onChange={handleNameChange}
          className="w-full bg-transparent px-3 py-2 text-sm border border-brand-border rounded-lg text-white placeholder:text-gray-500 focus:outline-none focus:ring-0"
        />

        <div className="border border-brand-border p-3 rounded-lg">
          <h3 className="text-lg font-semibold text-white">
            Upload Voice Files
          </h3>
          <label
            htmlFor="voice-upload"
            className={`${
              voiceUrls.length >= 5 ? "cursor-not-allowed" : "cursor-pointer"
            }`}
            ref={dragAreaRef}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            <UploadBox
              title="Upload audio files"
              description="Supported formats: mp3, wav, m4a, mp4"
              icon={
                <IoCloudUploadOutline className="h-6 w-6 text-purple-400/70" />
              }
            />
          </label>
          <input
            type="file"
            id="voice-upload"
            className="sr-only"
            disabled={voiceUrls.length >= 5}
            multiple
            accept="audio/*"
            onChange={handleFileUpload}
          />
          {voiceUrls.length > 5 && (
            <p className="text-xs text-red-400 mt-1">
              Maximum of 5 audio files uploaded.
            </p>
          )}

          {(isUploadingLocal || voiceUrls.length > 0) && (
            <h4 className="text-2xl font-semibold mt-4">Uploaded Audios</h4>
          )}
          {isUploadingLocal && voiceUrls.length === 0 ? (
            <div className="h-20 flex items-center justify-center">
              <div className="w-6 h-6 border-4 border-slate-600 border-t-purple-600 rounded-full animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-4 mt-2">
              {voiceUrls.map((url, index) => (
                <div
                  key={index}
                  className="relative rounded-md overflow-hidden h-20 flex items-center justify-center space-x-2"
                >
                  <audio
                    ref={(el) => {
                      audioRefs.current[index] = el;
                    }}
                    src={url}
                    className="hidden"
                    onEnded={() => setPlayingIndex(null)}
                  />
                  <button
                    onClick={() => handlePlayPause(index)}
                    className="bg-purple-600 hover:bg-purple-700 text-white rounded-full p-2 shadow-md"
                  >
                    {playingIndex === index ? (
                      <FiPause className="h-4 w-4" />
                    ) : (
                      <FiPlay className="h-4 w-4" />
                    )}
                  </button>
                  <div className="absolute top-1 right-1 flex space-x-2">
                    <button
                      onClick={() => handlePreviewAudio(url)}
                      className="bg-brand-input-background bg-opacity-75 text-white text-xs rounded-full p-0.5 cursor-pointer shadow-md hover:bg-brand-input-background/80"
                    >
                      Preview
                    </button>
                    <button
                      onClick={() => removeVoiceUrl(index)}
                      className="bg-gray-800 bg-opacity-75 text-white rounded-full p-0.5 cursor-pointer shadow-md hover:bg-gray-700"
                    >
                      <FiX className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
              {isUploadingLocal && voiceUrls.length > 0 && (
                <div className="h-20 flex items-center justify-center">
                  <div className="w-6 h-6 border-4 border-slate-600 border-t-purple-600 rounded-full animate-spin" />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <Select onValueChange={setTrainMode}>
        <SelectTrigger className="w-full border-brand-border border">
          <SelectValue placeholder="Select Training Mode" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem
            value="best"
            className="focus:bg-brand-input-background focus:text-brand-text-secondary"
          >
            Best
          </SelectItem>
        </SelectContent>
      </Select>

      <Select onValueChange={setGender}>
        <SelectTrigger className="w-full border-brand-border border">
          <SelectValue placeholder="Select Gender" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem
            value="female"
            className="focus:bg-brand-input-background focus:text-brand-text-secondary"
          >
            Female
          </SelectItem>
          <SelectItem
            value="male"
            className="focus:bg-brand-input-background focus:text-brand-text-secondary"
          >
            Male
          </SelectItem>
        </SelectContent>
      </Select>

      <Button
        onClick={submitVoiceForm}
        disabled={
          isSubmitting || voiceUrls.length === 0 || !trainMode || !gender
        }
        className="text-white sm:font-bold md:text-xl sm:text-lg bg-gradient-to-tr from-brand-accent-blue via-brand-button-start to-brand-button-end py-7 sm:px-4 px-1 w-full hover:scale-105 transition-all ease-in-out min-w-fit"
      >
        {isSubmitting ? (
          "Cloning Voice..."
        ) : (
          <p className="flex sm:flex-row flex-col sm:gap-4 gap-1 items-center justify-center">
            Clone Voice{" "}
            <span className="flex justify-center items-center gap-2">
              <FaCoins /> 10{" "}
            </span>
          </p>
        )}
      </Button>

      <AlertDialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <AlertDialogContent className="bg-gradient-to-br from-slate-800 to-[rgb(17,18,21)] via-[#111215] text-white border-slate-700 max-w-lg w-full">
          <AlertDialogHeader>
            <AlertDialogTitle>Audio Preview</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogDescription className="text-sm text-slate-400">
            {previewAudioUrl && (
              <audio
                controls
                src={previewAudioUrl}
                className="w-full h-12 rounded-md bg-slate-700"
              />
            )}
          </AlertDialogDescription>

          <AlertDialogFooter className="flex sm:justify-between gap-2">
            <Button
              variant="outline"
              onClick={() => setIsPreviewOpen(false)}
              className="border-slate-600 hover:bg-slate-700/40 bg-slate-700 hover:text-white"
            >
              Close
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default MyVoiceForm;
