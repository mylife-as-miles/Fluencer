"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Video, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function EmptyGallery() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-transparent rounded-lg h-[400px]">
      <AnimatePresence>
        {isVisible && (
          <motion.div
            className="flex flex-col items-center text-center max-w-md"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div
              className="mb-6 p-4 rounded-full bg-[#2a1e45] text-[#00e5c9] relative"
              initial={{ opacity: 1 }}
            >
              <Video size={40} />
              <motion.div
                className="absolute inset-0 rounded-full"
                initial={{ boxShadow: "0 0 0 0 rgba(0, 229, 201, 0)" }}
                animate={{
                  boxShadow: [
                    "0 0 0 0 rgba(0, 229, 201, 0)",
                    "0 0 0 15px rgba(0, 229, 201, 0.3)",
                    "0 0 0 0 rgba(0, 229, 201, 0)",
                  ],
                }}
                transition={{
                  repeat: Number.POSITIVE_INFINITY,
                  repeatType: "loop",
                  duration: 2,
                  repeatDelay: 0.5,
                }}
              />
            </motion.div>

            <motion.h3
              className="text-xl font-bold mb-2 text-white"
              animate={{ scale: [1, 1.03, 1] }}
              transition={{ repeat: 3, duration: 0.5, delay: 1 }}
            >
              Your Gallery is empty
            </motion.h3>

            <p className="text-gray-400 mb-6">Create a video to find it here</p>

            <motion.div
              initial={{ y: 0 }}
              animate={{ y: [0, -5, 0] }}
              transition={{
                repeat: Number.POSITIVE_INFINITY,
                repeatType: "loop",
                duration: 1.5,
                repeatDelay: 1,
              }}
            >
              <Button
                className="group bg-gradient-to-r from-[#7928ca] to-[#3b82f6] hover:from-[#8a3ad8] hover:to-[#4f8ef7] text-white border-0"
                variant="default"
              >
                Generate Video
                <motion.div
                  animate={{ rotate: [0, 90] }}
                  transition={{
                    delay: 2,
                    duration: 0.3,
                    repeat: 3,
                    repeatDelay: 2,
                  }}
                >
                  <Plus className="ml-2 h-4 w-4 transition-transform group-hover:rotate-90" />
                </motion.div>
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
