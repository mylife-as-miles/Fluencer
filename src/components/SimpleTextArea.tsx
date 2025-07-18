"use client";

import { useState, useEffect } from "react";

interface SimpleTextAreaProps {
  characterLimit: number;
  value: string;
  onChange: (value: string) => void;
  minCharacters?: number;
  placeholder?: string;
  rows?: number;
}

const SimpleTextArea = ({
  characterLimit,
  value,
  onChange,
  minCharacters = 10,
  placeholder = "Enter your prompt here...",
  rows = 10,
}: SimpleTextAreaProps) => {
  const [isBelowMin, setIsBelowMin] = useState(false);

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
        name="Simple Text Area"
        id="simple-textarea"
        cols={30}
        rows={rows}
        className={`bg-brand-input-background text-brand-text-primary w-full rounded-2xl h-64 p-4 focus:outline-none placeholder:text-gray-500 ${
          isOverLimit ? "border-2 border-red-500" : ""
        } ${isBelowMin ? "border-2 border-yellow-500" : ""}`}
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
      />

      {/* Warning message for minimum characters */}
      {isBelowMin && (
        <div className="absolute bottom-2 left-2 text-sm font-bold p-2">
          <span className="text-yellow-500 text-xs">
            Minimum {minCharacters} characters required.
          </span>
        </div>
      )}

      {/* Character counter only */}
      <div
        className={`absolute bottom-2 right-2 text-sm font-bold pb-2 ${
          isOverLimit ? "text-red-500" : "text-white"
        } ${isBelowMin ? "text-yellow-500" : ""}`}
      >
        {characterCount} / {characterLimit}
      </div>
    </div>
  );
};

export default SimpleTextArea;
