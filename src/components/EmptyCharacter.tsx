"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, ArrowLeft, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function EmptyCharacter() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-brand-background rounded-lg h-[400px] relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-10 left-10 w-20 h-20 rounded-full bg-[#c41fff]"></div>
        <div className="absolute bottom-10 right-10 w-16 h-16 rounded-full bg-[#00e5c9]"></div>
        <div className="absolute top-1/2 left-1/4 w-12 h-12 rounded-full bg-[#7928ca]"></div>
      </div>

      <AnimatePresence>
        {isVisible && (
          <motion.div
            className="flex flex-col items-center text-center max-w-md relative z-10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Main character icon with floating sparkles */}
            <div className="relative mb-8">
              <motion.div
                className="p-6 rounded-full bg-gradient-to-br from-[#2a1e45] to-[#1a1528] text-[#c41fff] relative"
                animate={{
                  scale: [1, 1.05, 1],
                  boxShadow: [
                    "0 0 0 0 rgba(196, 31, 255, 0)",
                    "0 0 0 20px rgba(196, 31, 255, 0.1)",
                    "0 0 0 0 rgba(196, 31, 255, 0)",
                  ],
                }}
                transition={{
                  repeat: Number.POSITIVE_INFINITY,
                  repeatType: "loop",
                  duration: 3,
                  repeatDelay: 1,
                }}
              >
                <User size={48} strokeWidth={1.5} />

                {/* Floating sparkles around the icon */}
                {[...Array(6)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute text-[#00e5c9]"
                    style={{
                      top: `${20 + Math.sin((i * 60 * Math.PI) / 180) * 40}px`,
                      left: `${20 + Math.cos((i * 60 * Math.PI) / 180) * 40}px`,
                    }}
                    animate={{
                      scale: [0, 1, 0],
                      rotate: [0, 180, 360],
                      opacity: [0, 1, 0],
                    }}
                    transition={{
                      repeat: Number.POSITIVE_INFINITY,
                      repeatType: "loop",
                      duration: 2,
                      delay: i * 0.3,
                      repeatDelay: 2,
                    }}
                  >
                    <Sparkles size={12} />
                  </motion.div>
                ))}
              </motion.div>
            </div>

            <motion.h3
              className="text-xl font-bold mb-2 text-white"
              animate={{ scale: [1, 1.03, 1] }}
              transition={{ repeat: 3, duration: 0.5, delay: 1 }}
            >
              No character created yet
            </motion.h3>

            <p className="text-gray-400 mb-6">
              Create your unique AI character by describing their personality
              and traits
            </p>

            {/* Animated arrow pointing left */}
            <div className="flex items-center gap-4 mb-6">
              <motion.div
                className="flex items-center gap-2 text-[#00e5c9]"
                animate={{ x: [0, -10, 0] }}
                transition={{
                  repeat: Number.POSITIVE_INFINITY,
                  repeatType: "loop",
                  duration: 2,
                  repeatDelay: 1,
                }}
              >
                <ArrowLeft size={20} />
                <span className="text-sm font-medium">Start here</span>
              </motion.div>
            </div>

            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button className="group bg-gradient-to-r from-[#c41fff] to-[#7928ca] hover:from-[#d63bff] hover:to-[#8a3ad8] text-white border-0">
                <Sparkles className="mr-2 h-4 w-4" />
                Create Character
                <motion.div
                  animate={{ rotate: [0, 15, 0, -15, 0] }}
                  transition={{
                    delay: 2,
                    duration: 1,
                    repeat: 3,
                    repeatDelay: 3,
                  }}
                >
                  <ArrowLeft className="ml-2 h-4 w-4 transition-transform group-hover:-translate-x-1" />
                </motion.div>
              </Button>
            </motion.div>

            {/* Pulsing guide text */}
            <motion.p
              className="text-xs text-gray-500 mt-4"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{
                repeat: Number.POSITIVE_INFINITY,
                repeatType: "loop",
                duration: 2,
                delay: 3,
              }}
            >
              ← Use the prompt section to describe your character
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Animated background elements pointing left */}
      <motion.div
        className="absolute left-4 top-1/2 transform -translate-y-1/2"
        animate={{
          x: [0, -10, 0],
          opacity: [0.3, 0.7, 0.3],
        }}
        transition={{
          repeat: Number.POSITIVE_INFINITY,
          repeatType: "loop",
          duration: 2,
          repeatDelay: 1,
        }}
      >
        <div className="flex flex-col gap-2">
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              className="w-8 h-0.5 bg-gradient-to-l from-transparent to-[#00e5c9]"
              animate={{ scaleX: [0, 1, 0] }}
              transition={{
                repeat: Number.POSITIVE_INFINITY,
                repeatType: "loop",
                duration: 1.5,
                delay: i * 0.2,
                repeatDelay: 2,
              }}
            />
          ))}
        </div>
      </motion.div>
    </div>
  );
}
