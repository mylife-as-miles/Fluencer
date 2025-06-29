"use client";

import React, { useEffect, useRef, useState } from "react";
import api from "@/lib/api";
import { toast } from "sonner";
import { uploadToCloudinary } from "@/lib/cloudinary";
import {
  PlusIcon,
  ZapIcon,
  X,
  Download,
  Loader,
  Smartphone,
  Tablet,
  LaptopMinimal,
  Expand,
} from "lucide-react";
import AvatarPickerDialog from "@/components/MyAdsComponents/AvatarPickerDialog";
import { Button } from "@/components/ui/button";
import { BsArrowRepeat } from "react-icons/bs";
import { ImCoinDollar } from "react-icons/im";
import ScriptTextArea from "@/components/ScriptTextArea";
import GenerateVideoDialog from "@/components/MyAdsComponents/GenerateVideoDialog";
import { motion } from "framer-motion"

interface AspectRatioOption {
  label: string;
  value: string;
  icon: React.ReactNode;
}

export default function Home(): React.ReactNode {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [scriptText, setScriptText] = useState<string>("");
  const [avatarDialogOpen, setAvatarDialogOpen] = useState<boolean>(false);
  const [selectedAvatarUrl, setSelectedAvatarUrl] = useState<string | null>(
    null
  );
  const [uploading, setUploading] = useState<boolean>(false);

  const [generateVideo, setGenerateVideo] = useState<boolean>(false);
  // This function is not used directly, as we're using setScriptText directly in the ScriptTextArea component
  // Keeping it for reference or future use
  const handleScriptChange = (text: string): void => {
    setScriptText(text);
  };

  const handleGenerateVideo = (): void => {
    setGenerateVideo(true);
  };

  const [imageUrl, setImageUrl] = useState<string | null>(null); // Replace with your image logic
  const [productImages, setProductImages] = useState<string[]>([]);
  const [extraImages, setExtraImages] = useState<string[]>([]);

  const productFileInputRef = useRef<HTMLInputElement>(null);
  const extraFileInputRef = useRef<HTMLInputElement>(null);
  const [expanded, setExpanded] = useState<boolean>(false);
  const [aspectRatio, setAspectRatio] = useState<string>("16:9");
  const previewImage: string =
    imageUrl ||
    "https://images.unsplash.com/photo-1748443157965-e504a6532648?q=80&w=765&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D";

  const aspectRatioOptions: AspectRatioOption[] = [
    {
      label: "16:9",
      value: "16:9",
      icon: <LaptopMinimal className="inline size-4 mr-1" />,
    },
    {
      label: "1:1",
      value: "1:1",
      icon: <Tablet className="inline size-4 mr-1" />,
    },
    {
      label: "9:16",
      value: "9:16",
      icon: <Smartphone className="inline size-4 mr-1" />,
    },
  ];
  const handleExpand = (): void => setExpanded(true);
  const handleCloseExpand = (): void => setExpanded(false);

  const handleProductFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const urls: string[] = await uploadToCloudinary(files);
      setProductImages((prev: string[]) => [...prev, ...urls]);
      toast.success("Image uploaded successfully!");
      if (productFileInputRef.current) productFileInputRef.current.value = "";
    } catch (err: unknown) {
      // Show error toast if you want
      toast.error("Image upload failed");
      console.log("Error uploading image:", err);
    } finally {
      setUploading(false);
    }
  };

  const handleExtraFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const urls: string[] = await uploadToCloudinary(files);
      setExtraImages((prev: string[]) => [...prev, ...urls]);
      toast.success("Image uploaded successfully!");
      if (extraFileInputRef.current) extraFileInputRef.current.value = "";
    } catch (err: unknown) {
      // Show error toast if you want
      toast.error("Image upload failed");
      console.log("Error uploading image:", err);
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = (): void => {
    if (!previewImage) return;
    const link: HTMLAnchorElement = document.createElement("a");
    link.href = previewImage;
    link.download = "preview.jpg";
    link.click();
  };
  return (
    <motion.main
        className="w-full min-h-fit h-[90vh] items-start justify-center bg-brand-background hide-scrollbar text-white p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
    >
      {/* Header */}
      <div className="flex flex-col gap-4 mb-8 items-start sm:items-center">
        <h2 className="text-xl md:text-4xl font-bold mb-2 sm:mb-4">
          Generate Personalized Ads
        </h2>
        <p className="text-gray-300 text-sm sm:text-base">
          Create professional brand ads for yourself
        </p>
      </div>
      <div className="flex flex-col gap-4">
        {/* Image uploader */}
        <div className="flex flex-col items-center justify-center gap-2">
          <h2 className=" text-2xl font-bold">Input your Image</h2>
          <p className="text-gray-300 text-center text-sm mb-5 sm:mb-10">
            Uploaded images must either be a jpeg, png, gif or webp
          </p>
          <div className="flex items-center justify-center">
            <div className="flex flex-col items-center gap-2">
              <motion.div
                className="flex sm:hidden flex-col items-center justify-center aspect-video w-[200px] sm:w-full h-28 border-2 border-dashed border-gray-500 rounded-lg cursor-pointer hover:bg-gray-700 transition-colors"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={(): void => setAvatarDialogOpen(true)}
              >
                <PlusIcon className="w-6 h-6" />
                <h5 className="text-lg font-bold">Avatar</h5>
                <p className="text-xs text-muted-foreground">
                  Input clear avatar portrait
                </p>
              </motion.div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mt-4">
                {/* Extra */}
                <motion.div
                  className="aspect-video w-[150px] h-24 sm:w-full sm:h-32 rounded-md border-2 border-dashed border-muted-foreground flex items-center justify-center cursor-pointer"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={(): void => extraFileInputRef.current?.click()}
                >
                  <div className="flex flex-col items-center gap-1">
                    <PlusIcon className="w-6 h-6" />
                    <h5 className="text-lg font-bold">Extra(Optional)</h5>
                    <p className="text-xs text-muted-foreground">
                      Upload a photo/video
                    </p>
                  </div>
                  <input
                    type="file"
                    ref={extraFileInputRef}
                    accept="image/*"
                    className="hidden"
                    onChange={handleExtraFileUpload}
                  />
                </motion.div>
                {/* Avatar for large screens */}
                <motion.div
                  className="aspect-video w-full h-32 rounded-md border-2 border-dashed border-muted-foreground hidden sm:flex items-center justify-center cursor-pointer"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={(): void => setAvatarDialogOpen(true)}
                >
                  <div className="flex flex-col items-center gap-1">
                    <PlusIcon className="w-6 h-6" />
                    <h5 className="text-lg font-bold">Avatar</h5>
                    <p className="text-xs text-muted-foreground">
                      Input clear avatar portrait
                    </p>
                  </div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    className="hidden"
                  />
                </motion.div>

                {/* Product */}
                <motion.div
                  className="aspect-video w-[150px] sm:w-full h-24 sm:h-32 rounded-md border-2 border-dashed border-muted-foreground flex items-center justify-center cursor-pointer"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={(): void => productFileInputRef.current?.click()}
                >
                  <div className="flex flex-col items-center gap-1">
                    <PlusIcon className="w-6 h-6" />
                    <h5 className="text-lg font-bold">Product</h5>
                    <p className="text-xs text-muted-foreground text-center">
                      Item to include in the scene
                    </p>
                  </div>
                  <input
                    type="file"
                    ref={productFileInputRef}
                    accept="image/*"
                    className="hidden"
                    onChange={handleProductFileUpload}
                  />
                </motion.div>
              </div>
            </div>
          </div>
        </div>
        {/* Ad preview and prompting */}
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 h-full min-h-[32rem] items-stretch">
          {/* Image preview & prompting */}
          <div className="flex flex-col gap-2 flex-1">
            {/* Image preview */}
            <motion.div
                layout // This handles automatic layout animations
                className="grid grid-cols-2 md:grid-cols-4 gap-2 border rounded-md p-4"
            >
              {/* Avatar slot (always first position) */}
              <motion.div
                  key="avatar-slot"
                  layout // Preserves animation between states
                  className="relative flex flex-col items-center justify-center aspect-video w-full h-32 bg-slate-700 border-gray-500 rounded-lg overflow-hidden"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", stiffness: 200 }}
              >
                {selectedAvatarUrl ? (
                    <>
                      <motion.img
                          key={selectedAvatarUrl}
                          src={selectedAvatarUrl}
                          alt="Selected Avatar"
                          className="w-full h-full object-cover"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.3 }}
                      />
                      <motion.button
                          className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1"
                          onClick={() => setSelectedAvatarUrl(null)}
                          title="Remove avatar"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                      >
                        <X className="w-4 h-4" />
                      </motion.button>
                    </>
                ) : (
                    <motion.div
                        className="flex flex-col items-center justify-center w-full h-full cursor-pointer"
                        whileHover={{ backgroundColor: "rgba(255,255,255,0.1)" }}
                    >
                      <PlusIcon className="w-6 h-6" />
                    </motion.div>
                )}
              </motion.div>

              {/* Product/Extra slots */}
              {Array.from({ length: 3 }).map((_, idx) => {
                const allImages = [...productImages, ...extraImages];
                const url = allImages[idx];

                return (
                    <motion.div
                        key={`image-slot-${idx}`}
                        layout
                        className="relative flex flex-col items-center justify-center aspect-video w-full h-32 bg-slate-700 border-gray-500 rounded-lg overflow-hidden"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                    >
                      {uploading && !url ? (
                          <motion.div
                              animate={{ rotate: 360 }}
                              transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                          >
                            <Loader className="w-8 h-8 text-slate-200" />
                          </motion.div>
                      ) : url ? (
                          <>
                            <motion.img
                                key={url}
                                src={url}
                                alt={`Uploaded ${idx + 1}`}
                                className="w-full h-full object-cover"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.3 }}
                            />
                            <motion.button
                                className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1"
                                onClick={() => {
                                  if (idx < productImages.length) {
                                    setProductImages(imgs => imgs.filter((_, i) => i !== idx));
                                  } else {
                                    const extraIdx = idx - productImages.length;
                                    setExtraImages(imgs => imgs.filter((_, i) => i !== extraIdx));
                                  }
                                }}
                                title="Remove image"
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                            >
                              <X className="w-4 h-4" />
                            </motion.button>
                          </>
                      ) : (
                          <motion.div
                              className="flex flex-col items-center justify-center w-full h-full cursor-pointer"
                              whileHover={{ backgroundColor: "rgba(255,255,255,0.1)" }}
                          >
                            <PlusIcon className="w-6 h-6" />
                          </motion.div>
                      )}
                    </motion.div>
                );
              })}
            </motion.div>

            {/* Prompt */}
            <div className="flex flex-col mt-3 sm:mt-0 justify-center bg-slate-900 rounded-lg border-none p-4">
              <div className="flex flex-row items-center justify-between w-full">
                <h5 className="text-base sm:text-lg font-bold">Prompt</h5>
                <Button 
                  size="sm" 
                  className="flex gap-1 cursor-pointer"
                  onClick={(): void => {
                    // Rewrite functionality would go here
                    console.log("Rewrite clicked");
                  }}
                >
                  <BsArrowRepeat />
                  <span>Rewrite</span>
                </Button>
              </div>
              <ScriptTextArea
                characterLimit={400}
                value={scriptText}
                onChange={(value: string): void => setScriptText(value)}
              />

              <div className="flex flex-col gap-2 my-4">
                <p className="text-sm text-muted-foreground">Aspect Ratio</p>
                <div className="flex flex-row gap-2">
                  {aspectRatioOptions.map((option: AspectRatioOption) => (
                    <button
                      key={option.value}
                      type="button"
                      className={`px-3 py-1.5 rounded-lg border transition text-xs
        ${
          aspectRatio === option.value
            ? "bg-purple-600 text-white border-purple-600"
            : "bg-slate-800 text-gray-200 border-gray-600 hover:bg-slate-700"
        }
      `}
                      onClick={(): void => setAspectRatio(option.value)}
                    >
                      {option.icon}
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col mt-3">
                <p className="text-xs text-muted-foreground mt-3 flex gap-1">
                  <ImCoinDollar className="text-purple-900" />
                  <span>Estimated Cost: 500.00 Credits</span>
                </p>
                <Button
                  className="text-white font-bold sm:text-xl bg-gradient-to-tr from-brand-accent-blue via-brand-button-start to-brand-button-end sm:py-7 py-4 w-full hover:scale-105 transition-all ease-in-out"
                  onClick={(): void => {
                    // Generate image functionality would go here
                    console.log("Generate Image clicked");
                  }}
                >
                  <span>Generate Image</span>
                  <ZapIcon />
                </Button>
              </div>
            </div>
          </div>

          {/* Output Preview */}
          {/* Output Preview */}
          <div className="relative bg-slate-800 rounded-lg p-4 w-full flex-1 flex items-center justify-center min-h-[16rem]">
            {/* Expand Icon (top-right) */}
            <button
              className="absolute top-2 right-2 bg-white/80 hover:bg-white rounded-full p-2 shadow"
              onClick={handleExpand}
              title="Expand"
            >
              <Expand className="w-5 h-5 text-slate-800" />
            </button>
            {/* Image Preview */}
            <motion.img
              key={previewImage}
              initial={{ opacity: 0, scale: 0.9}}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring" , stiffness: 100 }}
              src={previewImage}
              alt="Preview"
              className="max-h-full w-[70%] rounded shadow"
            />
            {/* Bottom-right Buttons */}
            <div className="absolute bottom-2 right-2 flex gap-2">
              <button
                className="text-white font-bold bg-gradient-to-tr from-brand-accent-blue via-brand-button-start to-brand-button-end p-2  w-full hover:scale-105 transition-all ease-in-out rounded-full"
                onClick={handleGenerateVideo}
              >
                Generate Video
              </button>
              <button
                className="bg-white text-slate-800 rounded-full p-2 shadow hover:bg-gray-200"
                onClick={handleDownload}
                title="Download"
              >
                <Download className="w-5 h-5" />
              </button>
            </div>
            {expanded && (
              <motion.div
                  className="fixed inset-0 bg-black/80 flex items-center justify-center z-50"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
              >
                <motion.div
                    className="relative"
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                >
                  <img
                    src={previewImage}
                    alt="Expanded Preview"
                    className="max-h-[80vh] max-w-[90vw] rounded"
                  />
                  <button
                    className="absolute top-2 right-2 bg-white rounded-full p-2 shadow"
                    onClick={handleCloseExpand}
                    title="Close"
                  >
                    <X className="w-5 h-5 text-slate-800" />
                  </button>
                </motion.div>
              </motion.div>
            )}
          </div>
          <AvatarPickerDialog
            open={avatarDialogOpen}
            onClose={(): void => setAvatarDialogOpen(false)}
            onConfirm={(avatarUrl: string): void => {
              setSelectedAvatarUrl(avatarUrl);
              setAvatarDialogOpen(false);
            }}
          />

          <GenerateVideoDialog
            open={generateVideo}
            onOpenChange={(open: boolean): void => setGenerateVideo(open)}
          />
        </div>
      </div>
    </motion.main>
  );
}
