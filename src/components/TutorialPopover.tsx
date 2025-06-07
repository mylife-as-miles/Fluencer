"use client";

import { motion } from "framer-motion";
import Script from "next/script";
import useTutorialStore from "@/lib/tutorialStore";
import { X } from "lucide-react";

const TutorialPopover = () => {
  const { showTutorials, closeTutorials } = useTutorialStore();

  if (!showTutorials) {
    return null;
  }

  return (
    <>
      <div
        className="fixed inset-0 bg-black/40 z-50"
        aria-hidden="true"
        onClick={closeTutorials}
      />
      <div className="fixed inset-0 flex items-center justify-center z-50">
        <motion.div
          className="relative bg-brand-background p-6 rounded-lg shadow-lg w-full h-full overflow-scroll text-white"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
        >
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-xl font-bold">Welcome to Fluencer!</h3>
            <X
              className="h-5 w-5 cursor-pointer text-muted-foreground hover:text-white"
              onClick={closeTutorials}
            />
          </div>
          <p className="mb-4 text-muted-foreground">
            Watch this short video to learn how to use Fluencer and create
            amazing videos with AI avatars. You can always access the tutorial
            from the help icon in the top right corner.
          </p>
          <div
            className="motion_popover"
            data-id="RGy1JKod"
            data-play-type="auto"
            data-type="thumbnail"
            style={{
              width: "100%",
              height: "100%",
              paddingTop: "56.25%",
              position: "relative",
            }}
          >
            <Script
              src="https://cdn.bigcommand.com/dynamic-embed/js/inline.js"
              strategy="afterInteractive"
            />
          </div>
          <button
            onClick={closeTutorials}
            className="mt-4 w-full rounded bg-gradient-to-r from-brand-button-start to-brand-button-end py-2 font-medium"
          >
            Got it
          </button>
        </motion.div>
      </div>
    </>
  );
};

export default TutorialPopover;
