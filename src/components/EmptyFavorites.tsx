"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAvatarStore } from "@/lib/avatarStore";

export default function EmptyFavorites() {
  const [isVisible, setIsVisible] = useState(false);
  const { setShowFavorites } = useAvatarStore();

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
            <div className="relative mb-8">
              <motion.div
                className="absolute -right-10 -top-6"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1, duration: 0.5 }}
              >
                <motion.div
                  className="p-2 rounded-full bg-[#2a1e45] text-[#00e5c9]"
                  animate={{
                    scale: [1, 1.2, 1],
                    rotate: [0, 15, 0, -15, 0],
                    boxShadow: [
                      "0 0 0 0 rgba(0, 229, 201, 0)",
                      "0 0 0 8px rgba(0, 229, 201, 0.3)",
                      "0 0 0 0 rgba(0, 229, 201, 0)",
                    ],
                  }}
                  transition={{
                    repeat: Number.POSITIVE_INFINITY,
                    repeatType: "loop",
                    duration: 2,
                    repeatDelay: 1,
                  }}
                >
                  <Star className="h-6 w-6 fill-[#00e5c9]" />
                </motion.div>
              </motion.div>

              <motion.div
                className="w-24 h-24 rounded-full bg-[#1a1528] flex items-center justify-center"
                animate={{
                  borderColor: ["#2a1e45", "#00e5c9", "#2a1e45"],
                  borderWidth: ["1px", "3px", "1px"],
                }}
                transition={{
                  repeat: Number.POSITIVE_INFINITY,
                  repeatType: "loop",
                  duration: 2,
                  repeatDelay: 1,
                }}
              >
                <svg
                  width="60"
                  height="60"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12 5C13.66 5 15 6.34 15 8C15 9.66 13.66 11 12 11C10.34 11 9 9.66 9 8C9 6.34 10.34 5 12 5ZM12 19.2C9.5 19.2 7.29 17.92 6 15.98C6.03 13.99 10 12.9 12 12.9C13.99 12.9 17.97 13.99 18 15.98C16.71 17.92 14.5 19.2 12 19.2Z"
                    fill="#2a1e45"
                  />
                </svg>
              </motion.div>
            </div>

            <motion.h3
              className="text-xl font-bold mb-2 text-white"
              animate={{ scale: [1, 1.03, 1] }}
              transition={{ repeat: 3, duration: 0.5, delay: 1 }}
            >
              Favorite avatars is empty
            </motion.h3>

            <p className="text-gray-400 mb-6">
              Add an avatar to Favorites to see it here
            </p>

            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                className="group bg-[#1a1528] border border-[#00e5c9] text-[#00e5c9] hover:bg-[#2a1e45]"
                onClick={() => setShowFavorites(false)}
              >
                Browse Avatars
                <Plus className="ml-2 h-4 w-4 transition-transform group-hover:rotate-90" />
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
