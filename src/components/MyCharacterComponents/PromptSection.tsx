import React from "react";
import PromptTextArea from "./PromptTextArea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { FaSpinner } from "react-icons/fa6";

// Controlled props for the prompt section
interface PromptSectionProps {
  prompt: string;
  setPrompt: (value: string) => void;
  refImage: File | null;
  setRefImage: (file: File | null) => void;
  aspectRatio: string;
  setAspectRatio: (value: string) => void;
  model: string;
  setModel: (value: string) => void;
  styleValue: string;
  setStyleValue: (value: string) => void;
  numImages: string;
  setNumImages: (value: string) => void;
  onGenerate: () => void;
  isLoading: boolean;
}

const PromptSection: React.FC<PromptSectionProps> = ({
  prompt,
  setPrompt,
  refImage,
  setRefImage,
  aspectRatio,
  setAspectRatio,
  model,
  setModel,
  styleValue,
  setStyleValue,
  numImages,
  setNumImages,
  onGenerate,
  isLoading,
}) => {
  const aspectOptions = ["9:16", "16:9", "1:1"];
  const modelOptions = ["Flux 40", "Stable Diffusion", "Midjourney"];
  const styleOptions = ["Realistic", "Cartoon", "3D"];
  const countOptions = ["1", "2", "3", "4", "5"];

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRefImage(e.target.files?.[0] ?? null);
  };

  return (
    <div className="w-full md:w-2/5 bg-inherit text-white h-full mb-10 md:mb-0 md:border-t-[1px] md:border-r-[1px] border-[1px] md:border-l-0 md:border-b-0 border-brand-border p-5 rounded-2xl">
      <PromptTextArea
        characterLimit={500}
        value={prompt}
        onChange={setPrompt}
        minCharacters={10}
      />
      <div className="mt-4 text-center">
        <label
          htmlFor="ref-upload"
          className="inline-block px-4 py-2 border border-brand-border rounded-md cursor-pointer text-sm"
        >
          Or upload reference image
        </label>
        <input
          id="ref-upload"
          type="file"
          accept="image/*"
          onChange={onFileChange}
          className="hidden"
        />
        {refImage && (
          <p className="text-sm text-slate-300 mt-2">
            Selected: {refImage.name}
          </p>
        )}
      </div>
      <div className="mt-4">
        <RadioGroup
          value={aspectRatio}
          onValueChange={setAspectRatio}
          className="flex gap-2"
        >
          {aspectOptions.map((opt) => (
            <div key={opt} className="flex items-center gap-1">
              <RadioGroupItem value={opt} id={`asp-${opt}`} />
              <label htmlFor={`asp-${opt}`} className="text-sm">
                {opt}
              </label>
            </div>
          ))}
        </RadioGroup>
      </div>
      <div className="mt-4 space-y-2">
        <Select value={model} onValueChange={setModel}>
          <SelectTrigger>
            <SelectValue placeholder="Image Model" />
          </SelectTrigger>
          <SelectContent>
            {modelOptions.map((m) => (
              <SelectItem key={m} value={m}>
                {m}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={styleValue} onValueChange={setStyleValue}>
          <SelectTrigger>
            <SelectValue placeholder="Style" />
          </SelectTrigger>
          <SelectContent>
            {styleOptions.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={numImages} onValueChange={setNumImages}>
          <SelectTrigger>
            <SelectValue placeholder="# of Images" />
          </SelectTrigger>
          <SelectContent>
            {countOptions.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button
        className="w-full mt-6 flex items-center justify-center"
        onClick={onGenerate}
        disabled={prompt.length < 10 || isLoading}
      >
        {isLoading && <FaSpinner className="animate-spin mr-2" />}
        {isLoading ? "Generating..." : "Generate preview image"}
      </Button>
    </div>
  );
};

export default PromptSection;
