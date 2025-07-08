"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Crown } from "lucide-react";

interface ComingSoonProps {
  className?: string;
}

export default function ComingSoon({ className = "" }: ComingSoonProps) {
  const [mounted, setMounted] = useState(false);
  const [currentDot, setCurrentDot] = useState(0);
  const [glowPosition, setGlowPosition] = useState({ x: 50, y: 50 });

  useEffect(() => {
    setMounted(true);

    // Animate loading dots
    const dotInterval = setInterval(() => {
      setCurrentDot((prev) => (prev + 1) % 3);
    }, 600);

    // Animate glow position
    const glowInterval = setInterval(() => {
      setGlowPosition({
        x: 30 + Math.random() * 40,
        y: 30 + Math.random() * 40,
      });
    }, 3000);

    return () => {
      clearInterval(dotInterval);
      clearInterval(glowInterval);
    };
  }, []);

  if (!mounted) {
    return <div className="min-h-screen bg-[#0f1419]" />;
  }

  return (
    <div
      className={`min-h-screen bg-[#0f1419] relative overflow-hidden ${className}`}
    >
      {/* Heavily Blurred Background Content */}
      <div className="absolute inset-0 blur-[20px] opacity-30">
        {/* Left Panel Mock */}
        <div className="absolute left-4 top-20 w-80 h-96 bg-[#1a1b2e] rounded-lg border border-[#2a2b3e] p-6">
          <div className="text-cyan-400 text-lg font-medium mb-4">Script</div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-600 rounded w-3/4"></div>
            <div className="h-4 bg-gray-600 rounded w-1/2"></div>
            <div className="h-4 bg-gray-600 rounded w-5/6"></div>
            <div className="h-4 bg-gray-600 rounded w-2/3"></div>
          </div>
          <div className="absolute bottom-6 left-6 right-6">
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 h-12 rounded-lg"></div>
          </div>
        </div>

        {/* Right Panel Mock */}
        <div className="absolute right-4 top-20 w-96 h-96 bg-[#1a1b2e] rounded-lg border border-[#2a2b3e] p-6">
          <div className="flex space-x-6 mb-6">
            <div className="text-cyan-400 border-b-2 border-cyan-400 pb-2">
              Default Avatar
            </div>
            <div className="text-gray-400">My Avatar</div>
            <div className="text-gray-400">My Gallery</div>
          </div>
          <div className="flex flex-col items-center justify-center h-48">
            <div className="w-20 h-20 bg-purple-600 rounded-full flex items-center justify-center mb-4">
              <Crown className="w-8 h-8 text-white" />
            </div>
            <div className="text-white text-lg mb-2">Feature not available</div>
            <div className="text-gray-400 text-sm text-center mb-4">
              Upgrade your plan to access premium features
            </div>
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 h-10 w-32 rounded-lg"></div>
          </div>
        </div>

        {/* Top Navigation Mock */}
        <div className="absolute top-4 left-4 right-4 h-16 bg-[#1a1b2e] rounded-lg border border-[#2a2b3e] flex items-center px-6">
          <div className="text-purple-400 text-xl font-bold">fluencer</div>
          <div className="flex-1 text-center text-gray-300">
            Grow your social media with AI
          </div>
          <div className="flex space-x-4">
            <div className="w-8 h-8 bg-gray-600 rounded"></div>
            <div className="w-8 h-8 bg-gray-600 rounded-full"></div>
          </div>
        </div>

        {/* Additional Background Elements */}
        <div className="absolute bottom-20 left-20 w-64 h-32 bg-[#1a1b2e] rounded-lg border border-[#2a2b3e]"></div>
        <div className="absolute top-40 right-20 w-48 h-48 bg-[#1a1b2e] rounded-lg border border-[#2a2b3e]"></div>
      </div>

      {/* Animated Glow Effect */}
      <motion.div
        className="absolute w-96 h-96 bg-gradient-to-r from-purple-500/20 to-cyan-500/20 rounded-full blur-3xl"
        animate={{
          x: `${glowPosition.x}%`,
          y: `${glowPosition.y}%`,
        }}
        transition={{
          duration: 3,
          ease: "easeInOut",
        }}
      />

      {/* Floating Particles */}
      {[...Array(8)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-cyan-400 rounded-full"
          animate={{
            y: [0, -100, 0],
            opacity: [0, 1, 0],
          }}
          transition={{
            duration: 4,
            repeat: Number.POSITIVE_INFINITY,
            delay: i * 0.5,
          }}
          style={{
            left: `${20 + i * 10}%`,
            top: "80%",
          }}
        />
      ))}

      {/* Main Coming Soon Content */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center space-y-8"
        >
          {/* Icon with Animated Border */}
          <motion.div className="relative mx-auto w-24 h-24">
            <motion.div
              className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-500 to-cyan-500"
              animate={{ rotate: 360 }}
              transition={{
                duration: 8,
                repeat: Number.POSITIVE_INFINITY,
                ease: "linear",
              }}
            />
            <div className="absolute inset-1 bg-[#0f1419] rounded-full flex items-center justify-center">
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
              >
                <Sparkles className="w-8 h-8 text-cyan-400" />
              </motion.div>
            </div>
          </motion.div>

          {/* Coming Soon Text */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="space-y-4"
          >
            <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-white via-cyan-400 to-purple-400 bg-clip-text text-transparent">
              Coming Soon
            </h1>

            {/* Animated Loading Dots */}
            <div className="flex justify-center space-x-2">
              {[0, 1, 2].map((index) => (
                <motion.div
                  key={index}
                  className="w-2 h-2 bg-cyan-400 rounded-full"
                  animate={{
                    scale: currentDot === index ? 1.5 : 1,
                    opacity: currentDot === index ? 1 : 0.5,
                  }}
                  transition={{ duration: 0.3 }}
                />
              ))}
            </div>
          </motion.div>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="text-gray-400 text-lg max-w-md mx-auto leading-relaxed"
          >
            Something amazing is being crafted. Stay tuned for the next
            evolution.
          </motion.p>

          {/* Progress Indicator */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.6 }}
            className="space-y-3"
          >
            <div className="flex justify-between text-sm text-gray-500 max-w-xs mx-auto">
              <span>Progress</span>
              <span>85%</span>
            </div>
            <div className="w-80 max-w-xs mx-auto h-1 bg-[#2a2b3e] rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-purple-500 to-cyan-500 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: "85%" }}
                transition={{ delay: 1.2, duration: 1.5, ease: "easeOut" }}
              />
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Subtle Grid Overlay */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `
            linear-gradient(rgba(6, 182, 212, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(6, 182, 212, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: "50px 50px",
        }}
      />
    </div>
  );
}
