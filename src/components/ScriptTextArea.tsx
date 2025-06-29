"use client";

import { TfiInfoAlt } from "react-icons/tfi";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { useGenerateAvatarStore } from "@/lib/generateAvatarStore";
import { useState, useEffect } from "react";
import { ImMagicWand } from "react-icons/im";
import ScriptGeneratePopup from "@/components/ScriptGeneratePopup";

interface ScriptTextAreaProps {
  characterLimit: number;
  value: string;
  onChange: (value: string) => void;
  minCharacters?: number;
}

const ScriptTextArea = ({
  characterLimit,
  value,
  onChange,
  minCharacters = 10,
}: ScriptTextAreaProps) => {
  const { supportedLanguages } = useGenerateAvatarStore();
  const [isBelowMin, setIsBelowMin] = useState(false);

  const showMagicWandDialog = useGenerateAvatarStore(
    (s) => s.showMagicWandDialog
  );
  const setShowMagicWandDialog = useGenerateAvatarStore(
    (s) => s.setShowMagicWandDialog
  );

  const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = event.target.value;
    if (newValue.length <= characterLimit) {
      onChange(newValue);
    }
  };

  useEffect(() => {
    setIsBelowMin(value.length > 0 && value.length < minCharacters);
  }, [value, minCharacters]);

  const characterCount = value.length;
  const isOverLimit = characterCount >= characterLimit;

  return (
    <div className="relative w-full">
      <textarea
        name="Script Section"
        id="script"
        cols={30}
        rows={10}
        className={`bg-brand-input-background text-brand-text-primary w-full rounded-2xl h-64 p-4 focus:outline-none ${
          isOverLimit ? "border-2 border-red-500" : ""
        } ${isBelowMin ? "border-2 border-yellow-500" : ""}`}
        value={value}
        onChange={handleChange}
      />
      <div className="absolute bottom-2 text-sm font-bold p-2 flex items-center gap-2">
        <HoverCard>
          <HoverCardTrigger>
            <TfiInfoAlt className="cursor-pointer" />
          </HoverCardTrigger>
          <HoverCardContent className="bg-brand-background flex-col h-40 overflow-scroll list-item">
            Supported languages:
            {supportedLanguages.map((language, index) => (
              <p key={index} className="font-light list-item mx-2">
                {language}
              </p>
            ))}
          </HoverCardContent>
        </HoverCard>
        {isBelowMin && (
          <span className="text-yellow-500 text-xs">
            Minimum {minCharacters} characters required.
          </span>
        )}
      </div>

      <div
        className={`absolute bottom-2 right-2 text-sm font-bold pb-2 ${
          isOverLimit ? "text-red-500" : "text-white"
        } ${isBelowMin ? "text-yellow-500" : ""}`}
      >
        <ImMagicWand
          className="inline-block mr-4 text-lg cursor-pointer"
          onClick={() => setShowMagicWandDialog(true)}
        />
        {characterCount} / {characterLimit}
      </div>

      <ScriptGeneratePopup
        open={showMagicWandDialog}
        onOpenChange={setShowMagicWandDialog}
        initialPrompt={value}
        onUseScript={(script) => {
          onChange(script);
          setShowMagicWandDialog(false);
        }}
      />
    </div>
  );
};

export default ScriptTextArea;
