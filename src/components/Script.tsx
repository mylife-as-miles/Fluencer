"use client";

import ResolutionDropdown from "./ResolutionDropdown";
import ScriptTextArea from "./ScriptTextArea";
import { useState, useEffect } from "react";
import { useSpeechStore } from "@/lib/speechStore";

const Script = () => {
  const characterLimit = 400;
  const [localScriptText, setLocalScriptText] = useState("");
  // Update global store when local text changes
  const setGlobalScriptText = useSpeechStore((state) => state.setScriptText);

  useEffect(() => {
    setGlobalScriptText(localScriptText);
  }, [localScriptText, setGlobalScriptText]);

  // Handler to update local state only
  const handleScriptChange = (newValue: string) => {
    setLocalScriptText(newValue);
  };

  return (
    <div className="space-y-4">
      {/* Pass local value and the combined handler */}
      <ScriptTextArea
        characterLimit={characterLimit}
        value={localScriptText}
        onChange={handleScriptChange}
      />
      <div className="w-full flex flex-col bg-brand-background rounded-lg p-4">
        <div className="flex justify-between p-1">
          <div className="">
            <h4 className="font-semibold">Resolution</h4>
            <p className="text-sm">Choose your preferred resolution</p>
          </div>
          <ResolutionDropdown />
        </div>
      </div>
    </div>
  );
};

export default Script;
