"use client";

import React, { useEffect } from "react";

interface PromptTextAreaProps {
  age: string;
  onAgeChange: (value: string) => void;
  moreDetails: string;
  onMoreDetailsChange: (value: string) => void;
  output: string;
  onOutputChange: (value: string) => void;
  background: string;
  onBackgroundChange: (value: string) => void;
  onPromptChange: (prompt: string) => void;
}

const PromptTextArea = ({
  age,
  onAgeChange,
  moreDetails,
  onMoreDetailsChange,
  output,
  onOutputChange,
  background,
  onBackgroundChange,
  onPromptChange,
}: PromptTextAreaProps) => {
  // Concatenate all fields into a single prompt
  useEffect(() => {
    const prompt = [age, moreDetails, output, background]
      .filter((s) => s && s.trim().length > 0)
      .join(", ");
    onPromptChange(prompt);
  }, [age, moreDetails, output, background, onPromptChange]);

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Age selector */}
      <div>
        <label className="block text-sm font-medium text-brand-text-primary mb-1">
          Age
        </label>
        <select
          className="bg-brand-input-background text-brand-text-primary w-full rounded-2xl p-4 focus:outline-none"
          value={age}
          onChange={(e) => onAgeChange(e.target.value)}
        >
          <option value="">Select age</option>
          <option value="Young Adult">Young Adult</option>
          <option value="Adult">Adult</option>
          <option value="Senior">Senior</option>
        </select>
      </div>

      {/* More Details textarea */}
      <div>
        <label className="block text-sm font-medium text-brand-text-primary mb-1">
          More Details
        </label>
        <textarea
          className="bg-brand-input-background text-brand-text-primary w-full rounded-2xl h-24 p-4 focus:outline-none"
          value={moreDetails}
          onChange={(e) => onMoreDetailsChange(e.target.value)}
          placeholder="E.g. Latina, doctor, light skin, etc."
        />
      </div>

      {/* Output textarea */}
      <div>
        <label className="block text-sm font-medium text-brand-text-primary mb-1">
          Output
        </label>
        <textarea
          className="bg-brand-input-background text-brand-text-primary w-full rounded-2xl h-24 p-4 focus:outline-none"
          value={output}
          onChange={(e) => onOutputChange(e.target.value)}
          placeholder="E.g. Doctor's gown with stethoscope"
        />
      </div>

      {/* Background textarea */}
      <div>
        <label className="block text-sm font-medium text-brand-text-primary mb-1">
          Background
        </label>
        <textarea
          className="bg-brand-input-background text-brand-text-primary w-full rounded-2xl h-24 p-4 focus:outline-none"
          value={background}
          onChange={(e) => onBackgroundChange(e.target.value)}
          placeholder="E.g. busy palace background or white clinical background"
        />
      </div>
    </div>
  );
};

export default PromptTextArea;
