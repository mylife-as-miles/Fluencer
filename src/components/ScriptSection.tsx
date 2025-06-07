"use client";

import { useState } from "react";
import Script from "./Script";
import GenerateVideoButton from "./GenerateVideoButton";
import { motion } from "framer-motion";
import { pageVariants } from "@/utils/animations";
import MyAvatarScript from "./MyAvatarScript";
import { useMyAvatarStore } from "@/lib/myAvatarStore";
import SubmitMyAvatarVideoButton from "./SubmitMyAvatarVideoButton";

type Section = "script" | "audio";

const ScriptSection = () => {
  const [activeSection, setActiveSection] = useState<Section>("script");
  const { isOnMyAvatarSection } = useMyAvatarStore();

  const sections: { key: Section; label: string; section: React.ReactNode }[] =
    [
      {
        key: "script",
        label: "Script",
        section: isOnMyAvatarSection ? <MyAvatarScript /> : <Script />,
      },
    ];

  return (
    <motion.div
      className="w-full md:w-2/5 bg-inherit text-white h-full mb-10 md:mb-0 md:border-t-[1px] md:border-r-[1px] border-[1px] md:border-l-0 md:border-b-0 border-brand-border p-5 rounded-2xl"
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <div className="space-y-4 w-full">
        <div className="w-full">
          <div className="text-2xl font-bold flex items-center bg-brand-input-background rounded-lg">
            {sections.map(({ key, label }) => (
              <h2
                key={key}
                className={`relative cursor-pointer pb-1 w-full text-center text-brand-accent-cyan shadow-xl p-3 flex items-center justify-center rounded-lg duration-500 ease-in-out transition-all`}
                onClick={() => setActiveSection(key)}
              >
                {label}
              </h2>
            ))}
          </div>
        </div>
        <div className="duration-500 ease-in-out transition-transform">
          {sections.map(({ key, section }) => (
            <div key={key}> {activeSection === key && section}</div>
          ))}
        </div>
        {isOnMyAvatarSection ? (
          <SubmitMyAvatarVideoButton />
        ) : (
          <GenerateVideoButton />
        )}
      </div>
    </motion.div>
  );
};

export default ScriptSection;
