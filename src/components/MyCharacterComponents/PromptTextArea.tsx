"use client";

import React, { useState, useEffect } from "react";
import { TfiInfoAlt } from "react-icons/tfi";
import {
  HoverCard,
  HoverCardTrigger,
  HoverCardContent,
} from "@/components/ui/hover-card";

interface PromptTextAreaProps {
  characterLimit: number;
  value: string;
  onChange: (value: string) => void;
  minCharacters?: number;
}

const PromptTextArea: React.FC<PromptTextAreaProps> = ({
  characterLimit,
  value,
  onChange,
  minCharacters = 10,
}) => {
  const [isBelowMin, setIsBelowMin] = useState(false);

  useEffect(() => {
    setIsBelowMin(value.length > 0 && value.length < minCharacters);
  }, [value, minCharacters]);

  const isOverLimit = value.length >= characterLimit;

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    if (newValue.length <= characterLimit) {
      onChange(newValue);
    }
  };

  return (
    <div className="relative w-full">
      <textarea
        className={`bg-brand-input-background text-brand-text-primary w-full rounded-2xl h-64 p-4 focus:outline-none ${
          isOverLimit ? "border-2 border-red-500" : ""
        } ${isBelowMin ? "border-2 border-yellow-500" : ""}`}
        value={value}
        onChange={handleChange}
        placeholder="Enter your prompt here..."
      />

      <div className="absolute bottom-2 left-2 flex items-center gap-2">
        <HoverCard>
          <HoverCardTrigger>
            <TfiInfoAlt className="cursor-pointer" />
          </HoverCardTrigger>
          <HoverCardContent className="bg-brand-background text-white text-xs">
            Min {minCharacters}, Max {characterLimit} chars
          </HoverCardContent>
        </HoverCard>
        {isBelowMin && (
          <span className="text-yellow-500 text-xs">
            Minimum {minCharacters} characters required.
          </span>
        )}
      </div>

      <div
        className={`absolute bottom-2 right-2 text-sm font-bold ${
          isOverLimit ? "text-red-500" : "text-white"
        } ${isBelowMin ? "text-yellow-500" : ""}`}
      >
        {value.length} / {characterLimit}
      </div>
    </div>
  );
};

export default PromptTextArea;
