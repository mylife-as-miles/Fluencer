import { useEffect, useState } from "react";
import { Switch } from "@/components/ui/switch";
import ScriptTextArea from "@/components/ScriptTextArea";
import { useMyAvatarStore } from "@/lib/myAvatarStore";
import { useSpeechStore } from "@/lib/speechStore";
import { useBackgroundStore } from "@/lib/backgroundStore";
import TTSLanguageSelector from "./TTSLanguageSelector";
import VoiceSelector from "./VoiceSelector";
import CaptionSettingsDialog from "./CaptionSettingsDialog";
import BackgroundSettingsDialog from "@/components/BackgroundSettingsDialog";
import AvailableVoiceSelector from "./AvailableVoiceSelector";
import { Button } from "./ui/button";

const MyAvatarScript = () => {
  const {
    isSkipRs,
    isCaptionEnabled,
    setIsSkipRs,
    setIsCaptionEnabled,
    setUserVoiceId,
    setMsg,
  } = useMyAvatarStore();

  // Persist script text to shared speechStore
  const setScriptText = useSpeechStore((state) => state.setScriptText);

  // Local state for this instance of ScriptTextArea
  const [localScriptText, setLocalScriptText] = useState("");

  // Sync local script text to avatar store message
  useEffect(() => {
    setMsg(localScriptText);
  }, [localScriptText, setMsg]);

  // Handler to update both local state and global speech store
  const handleScriptChange = (newValue: string) => {
    setLocalScriptText(newValue);
    setScriptText(newValue);
  };

  return (
    <div className="space-y-4">
      <ScriptTextArea
        characterLimit={400}
        value={localScriptText}
        onChange={handleScriptChange}
      />

      {/* Lip Sync */}
      <div className="py-2 flex justify-between items-center p-1">
        <div className="">
          <h4 className="font-semibold">Lip Sync</h4>
          <p className="text-sm">
            Sync your avatar lip movement with the audio
          </p>
        </div>
        <Switch
          checked={isSkipRs}
          onCheckedChange={(checked) => setIsSkipRs(checked)}
        />
      </div>

      {/* Captions */}
      <div className="py-2 flex justify-between items-center p-1">
        <div className="">
          <h4 className="font-semibold">Enable Captions</h4>
          <p className="text-sm">Enable captions for your video</p>
        </div>
        <Switch
          checked={isCaptionEnabled}
          onCheckedChange={(checked) => setIsCaptionEnabled(checked)}
        />
      </div>

      {/* Background Settings */}
      <div className="py-2 flex justify-between items-center p-1">
        <div className="">
          <h4 className="font-semibold">Background</h4>
          <p className="text-sm">Customize your video background</p>
        </div>
        <Button
          variant="default"
          className="border-border hover:bg-accent/50"
          onClick={() => useBackgroundStore.getState().toggleBackgroundDialog()}
        >
          Configure
        </Button>
      </div>

      {/* TTS Settings */}
      <TTSLanguageSelector />
      <AvailableVoiceSelector />
      <VoiceSelector onVoiceSelect={setUserVoiceId} />
      <CaptionSettingsDialog />
      <BackgroundSettingsDialog />
    </div>
  );
};

export default MyAvatarScript;
