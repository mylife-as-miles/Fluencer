"use client";

import React, { useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Loader } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import SimpleTextArea from "@/components/SimpleTextArea";
import { BeautifulUploadArea } from "./BeautifulUploadArea";

interface VideoGenerationSectionProps {
  activeStyle: string;
  setActiveStyle: (style: string) => void;
  selectedModel: string;
  setSelectedModel: (model: string) => void;
  imageUrl: string | null;
  uploading: boolean;
  scriptText: string;
  setScriptText: (text: string) => void;
  isGenerating: boolean;
  onGenerateVideo: () => void;
  onUploadClick: () => void;
  onClearImage: () => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function VideoGenerationSection({
  activeStyle,
  setActiveStyle,
  selectedModel,
  setSelectedModel,
  imageUrl,
  uploading,
  scriptText,
  setScriptText,
  isGenerating,
  onGenerateVideo,
  onUploadClick,
  onClearImage,
  fileInputRef,
  onFileUpload,
}: VideoGenerationSectionProps) {
  const styles = ["Image To Video", "Text To Video"];

  const canGenerate =
    scriptText.trim() &&
    (activeStyle === "Text To Video" ||
      (activeStyle === "Image To Video" && imageUrl)) &&
    selectedModel;

  return (
    <div className="w-full md:w-2/5 bg-dark-gradient text-white md:h-full rounded-lg p-6 md:p-8 space-y-4 md:space-y-6 border border-blue-950/80 md:overflow-scroll md:hide-scrollbar">
      {/* Header */}
      <div className="space-y-2">
        <h2 className="text-xl md:text-2xl font-bold text-white">
          Video Generation
        </h2>
        <p className="text-xs md:text-sm text-gray-300">
          Create cinematic sequences with consistent characters and smooth
          motion from a single prompt and image.
        </p>
      </div>

      {/* Style Selection */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-brand-text-primary">
          Generation Type
        </label>
        <div className="flex gap-3 w-full">
          {styles.map((style) => (
            <motion.button
              key={style}
              onClick={() => setActiveStyle(style)}
              className={`text-white px-4 w-full py-2 rounded-lg transition-all text-sm ${
                activeStyle === style
                  ? "bg-brand-button-start"
                  : "border border-brand-border bg-slate-900"
              }`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={isGenerating}
            >
              {style}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Model Selection */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-brand-text-primary">
          AI Model
        </label>
        <Select
          onValueChange={(value) => setSelectedModel(value)}
          value={selectedModel}
        >
          <SelectTrigger className="w-full border-brand-border border bg-transparent">
            <SelectValue placeholder="Select a Model" />
          </SelectTrigger>
          <SelectContent className="bg-brand-input-background border-brand-border">
            <SelectGroup>
              <SelectLabel>AI Models</SelectLabel>
              <SelectItem
                value="wan2.1"
                className="focus:bg-brand-input-background focus:text-brand-text-secondary"
              >
                Wan 2.1 Pro
              </SelectItem>
              <SelectItem
                value="veo3"
                className="focus:bg-brand-input-background focus:text-brand-text-secondary"
              >
                {activeStyle === "Text To Video" ? "Veo 3.0" : ""}
              </SelectItem>
              <SelectItem
                value="kling2.1"
                className="focus:bg-brand-input-background focus:text-brand-text-secondary"
              >
                Kling 2.1 Master
              </SelectItem>
              <SelectItem
                value="minimax02"
                className="focus:bg-brand-input-background focus:text-brand-text-secondary"
              >
                Minimax 02
              </SelectItem>
              <SelectItem
                value="seedance1.0"
                className="focus:bg-brand-input-background focus:text-brand-text-secondary"
              >
                Seedance 1.0 Pro
              </SelectItem>
              {activeStyle === "Text To Video" && (
                <>
                  <SelectItem
                    value="ltx-v095"
                    className="focus:bg-brand-input-background focus:text-brand-text-secondary"
                  >
                    LTX v0.95
                  </SelectItem>
                  <SelectItem
                    value="pika-v21"
                    className="focus:bg-brand-input-background focus:text-brand-text-secondary"
                  >
                    Pika V2.1
                  </SelectItem>
                  <SelectItem
                    value="veo2"
                    className="focus:bg-brand-input-background focus:text-brand-text-secondary"
                  >
                    Veo 2
                  </SelectItem>
                </>
              )}
              {activeStyle === "Image To Video" && (
                <>
                  <SelectItem
                    value="framepack"
                    className="focus:bg-brand-input-background focus:text-brand-text-secondary"
                  >
                    Framepack
                  </SelectItem>
                  <SelectItem
                    value="hunyuan"
                    className="focus:bg-brand-input-background focus:text-brand-text-secondary"
                  >
                    Hunyuan I2V
                  </SelectItem>
                  <SelectItem
                    value="luma-ray2-flash"
                    className="focus:bg-brand-input-background focus:text-brand-text-secondary"
                  >
                    Luma Ray2 Flash
                  </SelectItem>
                </>
              )}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      {/* Image Upload Section - Only for Image To Video */}
      {activeStyle === "Image To Video" && (
        <motion.div
          className="space-y-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <label className="block text-sm font-medium text-brand-text-primary">
            Character Image
          </label>
          <p className="text-xs text-slate-400 mb-3">
            It is recommended that your character is against a white or plain
            background for best results.
          </p>

          <BeautifulUploadArea
            imageUrl={imageUrl}
            uploading={uploading}
            onUpload={onUploadClick}
            onClear={onClearImage}
          />

          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            className="hidden"
            onChange={onFileUpload}
          />
        </motion.div>
      )}

      {/* Prompt Section */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-brand-text-primary">
          Video Description
        </label>
        <SimpleTextArea
          characterLimit={2000}
          value={scriptText}
          onChange={setScriptText}
          placeholder="Describe the video you want to generate..."
          rows={6}
        />
        <p className="text-xs text-slate-400">
          Describe the scene, character actions, camera angles, and any specific
          details you want to see in the video.
        </p>
      </div>

      {/* Generate Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="pt-4"
      >
        <Button
          onClick={onGenerateVideo}
          disabled={!canGenerate || isGenerating}
          className="text-white font-bold bg-gradient-to-tr from-brand-accent-blue via-brand-button-start to-brand-button-end py-6 w-full hover:scale-105 transition-all ease-in-out disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
        >
          <AnimatePresence mode="wait">
            {isGenerating ? (
              <motion.div
                key="generating"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2"
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{
                    duration: 1,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                >
                  <Loader className="w-5 h-5" />
                </motion.div>
                <span>Generating...</span>
              </motion.div>
            ) : (
              <motion.span
                key="generate"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                Generate Video
              </motion.span>
            )}
          </AnimatePresence>
        </Button>
      </motion.div>
    </div>
  );
}
