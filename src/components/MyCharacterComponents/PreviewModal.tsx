import React, { useState, useEffect } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import AvatarImage from "../RealisticAvatarComponents/AvatarImage";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Sparkles } from "lucide-react";

interface PreviewModalProps {
  images: string[];
  open: boolean;
  onClose: () => void;
  onConfirm: (url: string) => void;
  isLoading: boolean;
}

const loadingMessages = [
  "Generating your character...",
  "Creating unique features...",
  "Adding personality traits...",
  "Finalizing details...",
  "Almost ready!",
];

export default function PreviewModal({
  images,
  open,
  onClose,
  onConfirm,
  isLoading,
}: PreviewModalProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [loadingText, setLoadingText] = useState(loadingMessages[0]);

  useEffect(() => {
    if (open && !isLoading) setSelected(images[0] ?? null);
  }, [images, open, isLoading]);

  useEffect(() => {
    if (!isLoading) return;
    let index = 0;
    setLoadingText(loadingMessages[0]);
    const interval = setInterval(() => {
      index = (index + 1) % loadingMessages.length;
      setLoadingText(loadingMessages[index]);
    }, 2000);
    return () => clearInterval(interval);
  }, [isLoading]);

  return (
    <AlertDialog open={open} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent className="bg-gradient-to-br from-slate-800 to-[#111215] text-white max-w-4xl p-0 overflow-hidden">
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col h-full"
            >
              {/* Header */}
              <div className="p-6 border-b bg-gradient-to-r from-purple-50/10 to-pink-50/10">
                <div className="flex items-center justify-center space-x-2">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 2,
                      repeat: Number.POSITIVE_INFINITY,
                      ease: "linear",
                    }}
                  >
                    <Sparkles className="w-6 h-6 text-purple-400" />
                  </motion.div>
                  <AlertDialogTitle asChild>
                    <h2 className="text-xl font-semibold text-white">
                      Character Generation
                    </h2>
                  </AlertDialogTitle>
                </div>
              </div>
              {/* Main Content */}
              <div className="flex-1 p-6">
                <div className="grid grid-cols-3 gap-6 h-full">
                  {/* Left Preview Area */}
                  <div className="col-span-1 flex flex-col">
                    <h3 className="text-sm font-medium text-slate-300 mb-4">
                      Preview
                    </h3>
                    <div className="flex-1 relative">
                      <motion.div
                        className="w-full h-full bg-gradient-to-br from-gray-900/60 to-gray-800/60 rounded-lg flex items-center justify-center"
                        animate={{
                          background: [
                            "linear-gradient(135deg, #1e293b, #334155)",
                            "linear-gradient(135deg, #334155, #1e293b)",
                          ],
                        }}
                        transition={{
                          duration: 2,
                          repeat: Number.POSITIVE_INFINITY,
                        }}
                      >
                        <motion.div
                          animate={{ scale: [1, 1.1, 1] }}
                          transition={{
                            duration: 1.5,
                            repeat: Number.POSITIVE_INFINITY,
                          }}
                        >
                          <Loader2 className="w-12 h-12 text-gray-400 animate-spin" />
                        </motion.div>
                      </motion.div>
                    </div>
                  </div>
                  {/* Right Grid Area */}
                  <div className="col-span-2 flex flex-col">
                    <h3 className="text-sm font-medium text-slate-300 mb-4">
                      Generated Options
                    </h3>
                    <div className="grid grid-cols-2 gap-4 flex-1">
                      {[0, 1, 2, 3].map((index) => (
                        <motion.div
                          key={index}
                          className="relative bg-gradient-to-br from-gray-900/40 to-gray-800/40 rounded-lg overflow-hidden"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.2 }}
                        >
                          {/* Shimmer Effect */}
                          <motion.div
                            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                            animate={{ x: ["-100%", "100%"] }}
                            transition={{
                              duration: 1.5,
                              repeat: Number.POSITIVE_INFINITY,
                              delay: index * 0.3,
                              ease: "easeInOut",
                            }}
                          />
                          {/* Placeholder Content */}
                          <div className="flex items-center justify-center h-full">
                            <motion.div
                              animate={{
                                rotate: 360,
                                scale: [1, 1.2, 1],
                              }}
                              transition={{
                                rotate: {
                                  duration: 3,
                                  repeat: Number.POSITIVE_INFINITY,
                                  ease: "linear",
                                },
                                scale: {
                                  duration: 2,
                                  repeat: Number.POSITIVE_INFINITY,
                                  delay: index * 0.5,
                                },
                              }}
                            >
                              <Sparkles className="w-8 h-8 text-gray-500" />
                            </motion.div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>
                {/* Loading Status */}
                <div className="mt-6 text-center">
                  <motion.div
                    key={loadingText}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="flex items-center justify-center space-x-2"
                  >
                    <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
                    <span className="text-slate-200 font-medium">
                      {loadingText}
                    </span>
                  </motion.div>
                  {/* Progress Dots */}
                  <div className="flex justify-center space-x-1 mt-3">
                    {[0, 1, 2, 3, 4].map((dot) => (
                      <motion.div
                        key={dot}
                        className="w-2 h-2 bg-purple-400/60 rounded-full"
                        animate={{
                          scale: [1, 1.5, 1],
                          opacity: [0.3, 1, 0.3],
                        }}
                        transition={{
                          duration: 1.5,
                          repeat: Number.POSITIVE_INFINITY,
                          delay: dot * 0.2,
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
              {/* Footer */}
              <div className="p-6 border-t bg-gray-900/60 flex justify-end space-x-3">
                <Button
                  variant="outline"
                  disabled
                  className="bg-white/10 text-slate-400"
                >
                  Select
                </Button>
                <Button
                  variant="outline"
                  onClick={onClose}
                  className="bg-white/10 text-slate-200"
                >
                  Cancel
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="completed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col h-full"
            >
              {/* Completed State */}
              <div className="p-6 border-b">
                <AlertDialogTitle asChild>
                  <h2 className="text-xl font-semibold text-white text-center">
                    Character Generated!
                  </h2>
                </AlertDialogTitle>
              </div>
              <div className="flex-1 p-6">
                <div className="grid grid-cols-3 gap-6 h-full">
                  {/* Left Preview */}
                  <div className="col-span-1">
                    <h3 className="text-sm font-medium text-slate-300 mb-4">
                      Preview
                    </h3>
                    <div className="w-full h-full bg-gradient-to-br from-purple-900/30 to-pink-900/30 rounded-lg flex items-center justify-center">
                      {selected ? (
                        <AvatarImage
                          src={selected}
                          alt="Selected preview"
                          id="preview-large"
                        />
                      ) : (
                        <span className="text-slate-400">
                          No image selected
                        </span>
                      )}
                    </div>
                  </div>
                  {/* Right Grid */}
                  <div className="col-span-2">
                    <h3 className="text-sm font-medium text-slate-300 mb-4">
                      Choose Your Favorite
                    </h3>
                    <div className="grid grid-cols-2 gap-4 h-full">
                      {images.map((url, index) => (
                        <motion.div
                          key={url}
                          className={`bg-gradient-to-br from-blue-900/30 to-purple-900/30 rounded-lg cursor-pointer hover:scale-105 transition-transform flex items-center justify-center border-2 ${
                            selected === url
                              ? "border-purple-400"
                              : "border-transparent"
                          }`}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.1 }}
                          onClick={() => setSelected(url)}
                        >
                          <AvatarImage
                            src={url}
                            alt={`Option ${index + 1}`}
                            id={url}
                          />
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <div className="p-6 border-t bg-gray-900/60 flex justify-end space-x-3">
                <Button
                  className="bg-purple-600 hover:bg-purple-700"
                  disabled={!selected}
                  onClick={() => selected && onConfirm(selected)}
                >
                  Select
                </Button>
                <Button
                  variant="outline"
                  onClick={onClose}
                  className="bg-white/10 text-slate-200"
                >
                  Cancel
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </AlertDialogContent>
    </AlertDialog>
  );
}
