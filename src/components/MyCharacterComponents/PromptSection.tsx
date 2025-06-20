import React, { useState } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { MdCropPortrait, MdCropLandscape, MdCropSquare } from "react-icons/md";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { FaSpinner, FaCoins, FaEye } from "react-icons/fa6";
import { toast } from "sonner";

// Controlled props for the prompt section
interface PromptSectionProps {
  onGenerate: (data: {
    name: string;
    prompt: string;
    aspect_ratio: string;
    model: string;
  }) => void;
  isLoading: boolean;
  previews: string[];
  showPopup: boolean;
  onViewPreviews: () => void;
}

const PromptSection: React.FC<PromptSectionProps> = ({
  onGenerate,
  isLoading,
  previews,
  showPopup,
  onViewPreviews,
}) => {
  // New inputs for building prompt
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [moreDetails, setMoreDetails] = useState("");
  const [output, setOutput] = useState("");
  const [background, setBackground] = useState("");
  const [aspectRatio, setAspectRatio] = useState("9:16");
  const [model, setModel] = useState("Flux 40");
  const aspectOptions = ["9:16", "16:9", "1:1"];
  const modelOptions = [
    "Flux 40",
    "Stable Diffusion",
    "Midjourney",
    "Imagen",
    "Minimax",
    "Recraft",
  ];

  return (
    <div className="w-full md:w-2/5 bg-inherit text-white h-full mb-10 md:mb-0 md:border-t-[1px] md:border-r-[1px] border-[1px] md:border-l-0 md:border-b-0 border-brand-border p-5 rounded-2xl">
      {/* Name input */}
      <div>
        <label className="block text-sm font-medium text-brand-text-primary mb-1">
          Name
        </label>
        <input
          type="text"
          className="bg-brand-input-background text-brand-text-primary w-full rounded-2xl p-4 focus:outline-none"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="E.g. Alex"
        />
      </div>

      {/* Age selector */}
      <div>
        <label className="block text-sm font-medium text-brand-text-primary mb-1">
          Age
        </label>
        <select
          className="bg-brand-input-background text-brand-text-primary w-full rounded-2xl p-4 focus:outline-none"
          value={age}
          onChange={(e) => setAge(e.target.value)}
        >
          <option value="">Select age</option>
          <option value="Young Adult">Young Adult</option>
          <option value="Adult">Adult</option>
          <option value="Senior">Senior</option>
        </select>
      </div>

      {/* More Details textarea */}
      <div className="mt-4">
        <label className="block text-sm font-medium text-brand-text-primary mb-1">
          More Details
        </label>
        <textarea
          className="bg-brand-input-background text-brand-text-primary w-full rounded-2xl p-4 focus:outline-none"
          value={moreDetails}
          onChange={(e) => setMoreDetails(e.target.value)}
          placeholder="E.g. Tall, athletic, wearing a suit"
          rows={2}
        />
      </div>

      {/* Output textarea */}
      <div className="mt-4">
        <label className="block text-sm font-medium text-brand-text-primary mb-1">
          Output
        </label>
        <textarea
          className="bg-brand-input-background text-brand-text-primary w-full rounded-2xl p-4 focus:outline-none"
          value={output}
          onChange={(e) => setOutput(e.target.value)}
          placeholder="E.g. A portrait of a man"
          rows={2}
        />
      </div>

      {/* Background textarea */}
      <div className="mt-4">
        <label className="block text-sm font-medium text-brand-text-primary mb-1">
          Background
        </label>
        <textarea
          className="bg-brand-input-background text-brand-text-primary w-full rounded-2xl p-4 focus:outline-none"
          value={background}
          onChange={(e) => setBackground(e.target.value)}
          placeholder="E.g. In a futuristic city"
          rows={2}
        />
      </div>

      {/* Aspect Ratio selector */}
      <div className="mt-4">
        <RadioGroup
          value={aspectRatio}
          onValueChange={setAspectRatio}
          className="flex gap-4"
        >
          {aspectOptions.map((opt) => (
            <div
              key={opt}
              className={`flex items-center gap-1 p-2 rounded-lg ${
                aspectRatio === opt
                  ? "bg-slate-700"
                  : "bg-brand-input-background"
              }`}
            >
              <RadioGroupItem
                value={opt}
                id={`asp-${opt}`}
                className="border border-white text-white focus:ring-1 focus:ring-white checked:bg-white checked:border-white"
              />
              <label
                htmlFor={`asp-${opt}`}
                className="cursor-pointer flex items-center gap-1 text-brand-text-primary"
              >
                {opt === "9:16" && <MdCropPortrait size={24} />}
                {opt === "16:9" && <MdCropLandscape size={24} />}
                {opt === "1:1" && <MdCropSquare size={24} />}
                <span className="text-sm">{opt}</span>
              </label>
            </div>
          ))}
        </RadioGroup>
      </div>

      {/* Model selector */}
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
      </div>
      {/* Custom Generate Character button: validate inputs before firing onGenerate */}
      <Button
        variant="default"
        className="text-white sm:font-bold md:text-xl sm:text-lg bg-gradient-to-tr from-brand-accent-blue via-brand-button-start to-brand-button-end py-7 sm:px-4 px-1 w-full hover:scale-105 transition-all ease-in-out min-w-fit my-4"
        onClick={() => {
          if (isLoading) return;
          const missing: string[] = [];
          if (!name.trim()) missing.push("Name");
          if (!age) missing.push("Age");
          if (!moreDetails.trim()) missing.push("More Details");
          if (!output.trim()) missing.push("Output");
          if (!background.trim()) missing.push("Background");
          if (missing.length) {
            toast.error(`Please fill in: ${missing.join(", ")}`);
            return;
          }
          onGenerate({
            name,
            prompt: [age, moreDetails, output, background].join(", "),
            aspect_ratio: aspectRatio,
            model,
          });
        }}
      >
        {isLoading && <FaSpinner className="animate-spin mr-2" />}
        {isLoading ? (
          "Generating..."
        ) : (
          <p className="flex gap-4 items-center justify-center">
            Generate Character
            <span className="flex justify-center items-center gap-2">
              <FaCoins /> 50{" "}
            </span>
          </p>
        )}
      </Button>
      {/* View Previews button */}
      {previews.length > 0 && !showPopup && (
        <Button
          className="flex gap-4 items-center justify-center"
          onClick={onViewPreviews}
        >
          View Previews
          <span className="flex justify-center items-center gap-2">
            <FaEye />
          </span>
        </Button>
      )}
    </div>
  );
};

export default PromptSection;
