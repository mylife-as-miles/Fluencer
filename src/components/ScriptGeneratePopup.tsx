"use client";

import { useState, useEffect } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogFooter,
  AlertDialogCancel,
  // AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { FaX } from "react-icons/fa6";
import Cookies from "js-cookie";
import { toast } from "sonner";
import api from "@/lib/api";

interface ScriptGeneratePopupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialPrompt?: string;
  onUseScript?: (script: string) => void; // callback for using script
}

const ScriptGeneratePopup: React.FC<ScriptGeneratePopupProps> = ({
  open,
  onOpenChange,
  initialPrompt = "",
  onUseScript,
}) => {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [showOptional, setShowOptional] = useState(false);
  const [duration, setDuration] = useState("30s");
  const sourceTypes = ["Website", "Article", "Book", "Video"];
  const [sources, setSources] = useState<{ type: string; url: string }[]>([]);
  const [newSourceType, setNewSourceType] = useState(sourceTypes[0]);
  const [newSourceUrl, setNewSourceUrl] = useState("");
  const [generatedScript, setGeneratedScript] = useState<string | null>(null);

  // Sync prompt with initialPrompt when popup is opened
  useEffect(() => {
    if (open) {
      setPrompt(initialPrompt);
      setGeneratedScript(null);
    }
  }, [open, initialPrompt]);

  const handleGenerate = async () => {
    const csrfToken = Cookies.get("csrf_token");
    if (!csrfToken) {
      toast.error("Authentication required. Please log in.");
      return;
    }
    try {
      const response = await api.post<{ id: number; script: string }>(
        "/api/script/",
        {
          prompt,
          duration,
          additionalSources: sources.map((s) => s.url),
        },
        {
          headers: { "X-CSRFTOKEN": csrfToken },
        }
      );
      if (response.status === 200) {
        setGeneratedScript(response.data.script);
        setPrompt(response.data.script);
      } else {
        console.error("Script generation error:", response.data);
        toast.error("Script generation failed.");
      }
    } catch (err) {
      console.error("Network or server error:", err);
      toast.error("Script generation failed.");
    }
  };

  const handleClearGenerated = () => {
    setGeneratedScript(null);
    setPrompt(initialPrompt);
  };

  const handleUseScript = () => {
    if (!generatedScript || !onUseScript) return;
    // Remove all [ ... ] parts
    const cleaned = generatedScript
      .replace(/\[[^\]]*\]/g, "") // Remove [ ... ] blocks, no 's' flag
      .replace(/\n{2,}/g, "\n\n")
      .trim();
    onUseScript(cleaned);
    onOpenChange(false);
  };

  const addSource = () => {
    if (newSourceUrl) {
      setSources([...sources, { type: newSourceType, url: newSourceUrl }]);
      setNewSourceUrl("");
    }
  };
  const removeSource = (idx: number) => {
    setSources(sources.filter((_, i) => i !== idx));
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="bg-gradient-to-br from-slate-800 to-[rgb(17,18,21)] via-[#111215] text-white border-slate-700 lg:w-3/5 sm:w-4/5 w-full min-w-fit max-w-[100vw] max-h-screen">
        <AlertDialogHeader>
          <span className="flex justify-between items-center">
            <AlertDialogTitle className="text-xl">
              Generate Script with AI
            </AlertDialogTitle>
            <AlertDialogCancel className="bg-transparent text-white/50 hover:bg-white/10 hover:text-white rounded-full md:text-2xl w-fit border-none mt-0">
              <FaX />
            </AlertDialogCancel>
          </span>
        </AlertDialogHeader>
        <div className="flex flex-col gap-4 my-4 relative">
          <textarea
            className="w-full p-2 bg-transparent rounded-md h-32 ring-1 ring-brand-border focus:outline-none"
            placeholder="Enter your prompt for your video script, e.g. create a video of the\nlife of Cleopatra"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={!!generatedScript}
          />
          {generatedScript && (
            <button
              type="button"
              className="absolute top-2 right-2 text-white/60 hover:text-white bg-slate-700 rounded-full p-1"
              title="Clear generated script"
              onClick={handleClearGenerated}
            >
              <FaX />
            </button>
          )}
          <div className="flex">
            <div className="border-t border-slate-600 pt-4">
              <button
                type="button"
                className="text-sm font-semibold text-slate-200"
                onClick={() => setShowOptional(!showOptional)}
              >
                OPTIONAL {showOptional ? "-" : "+"}
              </button>
              {showOptional && (
                <div className="flex flex-col gap-4 mt-4">
                  <Input
                    placeholder="Tone"
                    className="bg-transparent ring-1 ring-brand-border focus:outline-none"
                  />
                  <Input
                    placeholder="Target Audience"
                    className="bg-transparent ring-1 ring-brand-border focus:outline-none"
                  />
                </div>
              )}
            </div>
            {/* Duration Section */}
            <div className="border-t border-slate-600 pt-4 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-200">
                Duration
              </span>
              <RadioGroup
                value={duration}
                onValueChange={setDuration}
                className="flex gap-2"
              >
                {["30s", "1m", "2m", "3m"].map((d) => (
                  <div key={d} className="flex items-center gap-1">
                    <RadioGroupItem value={d} id={`dur-${d}`} />
                    <label
                      htmlFor={`dur-${d}`}
                      className={
                        duration === d ? "text-white" : "text-slate-400"
                      }
                    >
                      {d}
                    </label>
                  </div>
                ))}
              </RadioGroup>
            </div>
          </div>
          {/* Additional Knowledge Section */}
          <div className="border-t border-slate-600 pt-4">
            <span className="text-sm font-medium text-slate-200">
              Additional knowledge
            </span>
            {/* New source input row */}
            <div className="flex gap-2 mt-2 w-full">
              <Select value={newSourceType} onValueChange={setNewSourceType}>
                <SelectTrigger className="w-1/3 min-w-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {sourceTypes.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                placeholder="Add your URL here"
                className="flex-1 w-1/3 min-w-0 bg-transparent ring-1 ring-brand-border focus:outline-none"
                value={newSourceUrl}
                onChange={(e) => setNewSourceUrl(e.target.value)}
              />
              <button
                type="button"
                className="text-sm font-semibold text-slate-200 w-1/3 min-w-0"
                onClick={addSource}
              >
                + Add Source
              </button>
            </div>
            {/* List added sources */}
            {sources.map((src, idx) => (
              <div key={idx} className="flex gap-2 mt-2 items-center text-sm">
                <span className="text-slate-200 mr-2">{src.type}:</span>
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 text-slate-300 underline"
                >
                  {src.url}
                </a>
                <button
                  onClick={() => removeSource(idx)}
                  className="text-slate-400 hover:text-white"
                >
                  <FaX />
                </button>
              </div>
            ))}
          </div>
        </div>
        <AlertDialogFooter className="flex justify-end gap-2">
          <button
            type="button"
            className="px-4 py-2 rounded bg-brand-accent-blue text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-brand-accent-blue/80"
            onClick={handleGenerate}
            disabled={!!generatedScript}
          >
            Generate Script
          </button>
          <button
            type="button"
            className={`px-4 py-2 rounded bg-brand-accent-blue text-white font-semibold ${
              !generatedScript
                ? "opacity-50 cursor-not-allowed"
                : "hover:bg-brand-accent-blue/80"
            }`}
            onClick={handleUseScript}
            disabled={!generatedScript}
          >
            Use Script
          </button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default ScriptGeneratePopup;
