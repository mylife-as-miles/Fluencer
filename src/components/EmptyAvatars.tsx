"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Crown, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function UpgradePrompt() {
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
              className="mb-6 p-4 rounded-full bg-[#2a1e45] text-[#c41fff]"
              animate={{
                scale: [1, 1.1, 1],
                boxShadow: [
                  "0 0 0 0 rgba(196, 31, 255, 0)",
                  "0 0 0 15px rgba(196, 31, 255, 0.3)",
                  "0 0 0 0 rgba(196, 31, 255, 0)",
                ],
              }}
              transition={{
                repeat: Number.POSITIVE_INFINITY,
                repeatType: "loop",
                duration: 2,
                repeatDelay: 1,
              }}
            >
              <Crown size={40} />
            </motion.div>

            <motion.h3
              className="text-xl font-bold mb-2 text-white"
              animate={{ scale: [1, 1.03, 1] }}
              transition={{ repeat: 3, duration: 0.5, delay: 1 }}
            >
              Avatars not available
            </motion.h3>

            <p className="text-gray-400 mb-6">
              Upgrade your plan to access avatars and unlock premium features
            </p>

            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button className="group bg-gradient-to-r from-[#7928ca] to-[#3b82f6] hover:from-[#8a3ad8] hover:to-[#4f8ef7] text-white border-0">
                Upgrade Now
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
