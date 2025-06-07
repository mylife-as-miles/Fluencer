import { useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useVoiceStore, Voice } from "@/lib/voiceStore";
import { FiX } from "react-icons/fi";
import { toast } from "sonner";
import { useMyAvatarStore } from "@/lib/myAvatarStore";

interface VoiceSelectorProps {
  onVoiceSelect: (_id: string) => void;
}

const VoiceSelector: React.FC<VoiceSelectorProps> = ({ onVoiceSelect }) => {
  const {
    voices,
    fetchVoices,
    selectedAvailableVoiceCategory,
  } = useVoiceStore();
  const { userVoiceId, setUserVoiceId } = useMyAvatarStore();
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);

  useEffect(() => {
    fetchVoices().catch((error) => {
      console.error("Failed to fetch voices:", error);
      toast.error("Failed to load voices.");
    });
  }, [fetchVoices]);

  useEffect(() => {
    return () => {
      if (audio) {
        audio.pause();
        setAudio(null);
      }
    };
  }, [audio]);

  return (
    <div className="py-2 flex items-center p-1 gap-3">
      <label className="block font-semibold whitespace-nowrap mr-2">
        Select Cloned Voice
      </label>
      <div className="relative flex-1">
        <Select
          onValueChange={(val) => {
            onVoiceSelect(val);
          }}
          disabled={!!selectedAvailableVoiceCategory}
        >
          <SelectTrigger
            className="border-brand-b</Select>order w-36"
            onPointerDown={(e) => {
              if (selectedAvailableVoiceCategory) {
                e.preventDefault();
                toast.error(
                  "You cannot select a cloned voice while using a default voice."
                );
              }
            }}
          >
            <SelectValue placeholder="Choose a voice" />
          </SelectTrigger>
          <SelectContent>
            {voices && voices.length > 0 ? (
              voices.map((voice: Voice) =>
                voice && voice._id ? (
                  <div key={voice._id} className="">
                    {voice.voice_urls.map((url: string, index: number) => (
                      <SelectItem
                        key={`${voice._id}-${index}`}
                        value={voice._id}
                        className="flex items-center justify-between w-full cursor-pointer hover:bg-gray-700 rounded"
                      >
                        <span className="flex-grow mr-2">
                          {voice.name} {index > 0 ? index : ""}
                        </span>
                      </SelectItem>
                    ))}
                  </div>
                ) : null
              )
            ) : (
              <div className="p-2 text-gray-400">No voices available.</div>
            )}
          </SelectContent>
        </Select>
        {userVoiceId && (
          <button
            onClick={() => {
              onVoiceSelect("");
              setUserVoiceId("");
              toast.success("Voice selection cleared.");
            }}
            aria-label="Clear selection"
            className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
          >
            <FiX />
          </button>
        )}
      </div>
    </div>
  );
};

export default VoiceSelector;
