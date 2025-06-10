"use client";

import React, { useState } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";

interface ScriptGeneratePopupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ScriptGeneratePopup: React.FC<ScriptGeneratePopupProps> = ({
  open,
  onOpenChange,
}) => {
  const [prompt, setPrompt] = useState("");

  const handleGenerate = () => {
    // TODO: implement AI script generation
    console.log("Generate script prompt:", prompt);
    onOpenChange(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="bg-gradient-to-br from-slate-800 to-[rgb(17,18,21)] via-[#111215] text-white border-slate-700 max-w-lg w-full">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-xl">
            Generate Script with AI
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm text-slate-400">
            Enter your prompt for your video script, e.g. create a video of the
            life of Cleopatra
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="flex flex-col gap-4 my-4">
          <textarea
            className="w-full p-2 bg-transparent rounded-md h-32 ring-brand-accent-cyan"
            placeholder="Type your prompt here..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          {/* Add additional fields (tone, audience, duration, sources, language) here */}
        </div>
        <AlertDialogFooter className="flex justify-end gap-2">
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleGenerate}>
            Generate Script
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default ScriptGeneratePopup;
