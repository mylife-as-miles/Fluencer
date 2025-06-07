"use client";

import { motion } from "framer-motion";

interface LoadingAnimationProps {
  progress: number | undefined | null;
  statusText?: string; // Add optional statusText prop
}

export default function LoadingAnimation({
  progress,
  statusText = "Processing...",
}: LoadingAnimationProps) {
  // Destructure statusText with default
  // Determine the display progress, defaulting to 0 if undefined or null
  const displayProgress =
    progress !== undefined && progress !== null ? Math.floor(progress) : 0;

  return (
    <div className="flex flex-col items-center justify-center fixed top-0 left-0 w-full h-full min-h-screen bg-[#0a061c] text-white p-4 z-50">
      <div className="relative w-full max-w-[200px] aspect-square mb-8">
        {/* Outer glow effect */}
        <div className="absolute inset-0 rounded-full bg-[#3b28a0] opacity-30 blur-xl" />

        {/* Gradient circle */}
        <motion.div
          className="absolute inset-0 rounded-full bg-gradient-to-br from-[#3b28a0] to-[#d13ba0] flex items-center justify-center"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          {/* Percentage text - Use displayProgress from props */}
          <span className="text-5xl font-bold">{`${displayProgress}%`}</span>
        </motion.div>
      </div>

      {/* Status text - Use statusText prop */}
      <motion.div
        className="text-center space-y-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
      >
        <h2 className="text-4xl font-bold">{statusText}</h2>{" "}
        {/* Use statusText prop */}
        <p className="text-xl text-gray-400 max-w-md">
          AI is generating your avatar&apos;s appearance. This may take a few
          minutes.
        </p>
      </motion.div>
    </div>
  );
}
