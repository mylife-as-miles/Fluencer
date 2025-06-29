import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "../ui/button";
import useCreditStore from "@/lib/creditStore";
import useAuthStore from "@/lib/authStore";
import { FaInfinity } from "react-icons/fa6";

export default function GenerateVideoDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const accessToken = useAuthStore((state) => state.accessToken);
  const credits = useCreditStore((state) => state.credits);
    const fetchCredits = useCreditStore((state) => state.fetchCredits);
  const styles = ["talking", "showcase"];
  const [activeStyle, setActiveStyle] = useState("talking");
  const activeIndex = styles.indexOf(activeStyle);
  useEffect(() => {
      if (accessToken) {
        fetchCredits();
      }
    }, [accessToken, fetchCredits]);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-gradient-to-br from-slate-800 to-[rgb(17,18,21)] via-[#111215] text-white border-brand-border">
        <DialogHeader>
          <DialogTitle>Generate Video</DialogTitle>
        </DialogHeader>
        <DialogDescription>
          <span className="mb-4 text-white">Pick a motion style</span>
        </DialogDescription>
        <div className="mb-0 w-full relative flex gap-x-2 bg-slate-800 rounded-lg p-1 overflow-hidden">
          {/* Sliding background */}
          <motion.div
            key={activeStyle}
            initial={{ x: activeStyle === "showcase" ? "100%" : "0%" }}
            animate={{ x: `${activeIndex * 100}%` }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className="absolute top-0 left-0 h-full w-1/2 rounded-lg border-2 border-purple-800 z-0"
          />
          {/* Buttons */}
          {styles.map((style) => (
            <Button
              key={style}
              variant="ghost"
              onClick={() => setActiveStyle(style)}
              className={
                "flex-1 z-10 transition-none " +
                (activeStyle === style
                  ? "text-white"
                  : "text-blue-200 hover:bg-slate-700")
              }
              style={{
                backgroundColor:
                  activeStyle === style ? "transparent" : undefined,
              }}
            >
              {style.charAt(0).toUpperCase() + style.slice(1)} style
            </Button>
          ))}
        </div>
        {activeStyle === "talking" && (
          <p className="mb-4 text-sm">
            Silent mouth-moving videos: Draft now, generate your avatar, and add
            voice later
          </p>
        )}

        {activeStyle === "showcase" && (
          <p className="mb-4">
            Describe your avatar's every move: Smile, hold your product, or
            react to scenes.
          </p>
        )}

        <div className="mb-4">
          {activeStyle === "talking" && (
            <>
              <textarea
                placeholder='e.g. "explaining the benefits of the product", "giving tips"'
                className="w-full p-4 bg-slate-800 rounded-lg resize-none text-white"
              />
            </>
          )}

          {activeStyle === "showcase" && (
            <div>
              <div className="">
                <p className="mb-2 text-white">
                  Describe how the avatar should appear in motion. (Optional)
                </p>
                <textarea
                  placeholder='e.g. "holding the product casually while smiling", "rotating the product slowly"'
                  className="w-full p-4 bg-slate-800 rounded-lg resize-none text-white"
                />
              </div>
            </div>
          )}
        </div>

        <div className="bg-slate-800 p-2 rounded-lg">
          <div className="flex justify-between ">
            <span>Credits needed</span>
            <span>3</span>
          </div>
          <hr className="my-4 w-full h-1 rounded" />
          <div className="flex justify-between">
            <span>Available credits</span>
            <span>{credits === -1 ? <FaInfinity className="md:ml-2" /> : credits}</span>
          </div>
        </div>
        <DialogFooter>
          <Button className="text-white font-bold sm:text-xl bg-gradient-to-tr from-brand-accent-blue via-brand-button-start to-brand-button-end sm:py-7 py-4 w-full hover:scale-105 transition-all ease-in-out">
            Generate
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
