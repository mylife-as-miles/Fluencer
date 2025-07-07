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
  const modelOptions = [
    "Flux 1.1 Pro Ultra",
    "OpenAI Image 1",
    "Ideogram V3 Quality",
    "Imagen 4",
    "Minimax Image 01",
    "Recraft V3",
  ];
  const [model, setModel] = useState(modelOptions[0]);
  const aspectOptions = ["9:16", "16:9", "1:1"];

  return (
    <div className="w-full md:w-2/5 bg-dark-gradient text-white h-full rounded-lg p-8 space-y-6 border border-blue-950/80 overflow-scroll">
      <h2 className="text-2xl font-bold text-white">Create New Character</h2>
      <p className="text-sm text-gray-300">
        Describe your character&apos;s appearance and style to generate an
        image.
      </p>

      <div className="border border-brand-border p-3 rounded-lg space-y-4">
        <h3 className="text-lg font-semibold text-white">Character Details</h3>
        {/* Name input */}
        <div>
          <label className="block text-sm font-medium text-brand-text-primary mb-1">
            Name
          </label>
          <input
            type="text"
            className="w-full bg-transparent px-3 py-2 text-sm border border-brand-border rounded-lg text-white placeholder:text-gray-500 focus:outline-none focus:ring-0"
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
          <Select value={age} onValueChange={setAge}>
            <SelectTrigger className="w-full border-brand-border border bg-transparent">
              <SelectValue placeholder="Select age" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Child">Child</SelectItem>
              <SelectItem value="Young Adult">Young Adult</SelectItem>
              <SelectItem value="Adult">Adult</SelectItem>
              <SelectItem value="Senior">Senior</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* More Details textarea */}
        <div>
          <label className="block text-sm font-medium text-brand-text-primary mb-1">
            More Details
          </label>
          <textarea
            className="w-full bg-transparent px-3 py-2 text-sm border border-brand-border rounded-lg text-white placeholder:text-gray-500 focus:outline-none focus:ring-0"
            value={moreDetails}
            onChange={(e) => setMoreDetails(e.target.value)}
            placeholder="E.g. Tall, athletic, wearing a suit"
            rows={2}
          />
        </div>

        {/* Output textarea */}
        <div>
          <label className="block text-sm font-medium text-brand-text-primary mb-1">
            Style
          </label>
          <textarea
            className="w-full bg-transparent px-3 py-2 text-sm border border-brand-border rounded-lg text-white placeholder:text-gray-500 focus:outline-none focus:ring-0"
            value={output}
            onChange={(e) => setOutput(e.target.value)}
            placeholder="E.g. A portrait of a man"
            rows={2}
          />
        </div>

        {/* Background textarea */}
        <div>
          <label className="block text-sm font-medium text-brand-text-primary mb-1">
            Background
          </label>
          <textarea
            className="w-full bg-transparent px-3 py-2 text-sm border border-brand-border rounded-lg text-white placeholder:text-gray-500 focus:outline-none focus:ring-0"
            value={background}
            onChange={(e) => setBackground(e.target.value)}
            placeholder="E.g. In a futuristic city"
            rows={2}
          />
        </div>
      </div>

      {/* Aspect Ratio selector */}
      <div className="border border-brand-border p-3 rounded-lg">
        <h3 className="text-lg font-semibold text-white mb-2">Aspect Ratio</h3>
        <RadioGroup
          value={aspectRatio}
          onValueChange={setAspectRatio}
          className="flex flex-wrap gap-2 sm:gap-4 w-full"
        >
          {aspectOptions.map((opt) => (
            <label
              key={opt}
              htmlFor={`asp-${opt}`}
              className={`cursor-pointer flex items-center gap-2 p-3 rounded-lg border flex-1 min-w-[110px] max-w-full basis-1/3 justify-center ${
                aspectRatio === opt
                  ? "bg-slate-700 border-slate-600"
                  : "bg-transparent border-brand-border"
              }`}
            >
              <RadioGroupItem
                value={opt}
                id={`asp-${opt}`}
                className="border-slate-400 text-purple-400"
              />
              {opt === "9:16" && <MdCropPortrait size={24} />}
              {opt === "16:9" && <MdCropLandscape size={24} />}
              {opt === "1:1" && <MdCropSquare size={24} />}
              <span className="text-sm">{opt}</span>
            </label>
          ))}
        </RadioGroup>
      </div>

      {/* Model selector */}
      <Select value={model} onValueChange={setModel}>
        <SelectTrigger className="w-full border-brand-border border bg-transparent">
          <SelectValue placeholder="Image Model" />
        </SelectTrigger>
        <SelectContent>
          {modelOptions.map((m) => (
            <SelectItem
              key={m}
              value={m}
              className="focus:bg-brand-input-background focus:text-brand-text-secondary"
            >
              {m}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {/* Custom Generate Character button: validate inputs before firing onGenerate */}
      <Button
        variant="default"
        className="text-white font-bold md:text-xl sm:text-lg bg-gradient-to-tr from-brand-accent-blue via-brand-button-start to-brand-button-end py-7 sm:px-4 px-1 w-full max-w-full hover:scale-105 transition-all ease-in-out overflow-hidden text-ellipsis whitespace-nowrap h-[60px] min-h-[60px] flex items-center justify-center"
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
          <span className="truncate block w-full text-center">
            Generating...
          </span>
        ) : (
          <span className="flex sm:flex-row flex-col md:flex-col lg:flex-row sm:gap-4 md:gap-1 lg:gap-4 gap-1 items-center justify-center w-full truncate">
            <span className="truncate">Generate Character</span>
            <span className="flex justify-center items-center gap-2 shrink-0">
              <FaCoins /> 50{" "}
            </span>
          </span>
        )}
      </Button>
      {/* View Previews button */}
      {previews.length > 0 && !showPopup && (
        <Button
          className="flex gap-4 items-center justify-center w-full"
          onClick={onViewPreviews}
          variant="outline"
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
