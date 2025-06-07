"use client";

import { useState, useEffect } from "react";
import MyAvatar from "./MyAvatar";
import RealisticAvatar from "./RealisticAvatarComponents/RealisticAvatar";
import MyGallery from "./MyGalleryComponents/MyGallery";
import MyVoice from "./MyVoice";
import FavoritesButton from "./FavoritesButton";
import AvatarSearch from "./AvatarSearch";
import { motion, AnimatePresence } from "framer-motion";
import { avatarSectionVariants, tabContentVariants } from "@/utils/animations";
import { useMyAvatarStore } from "@/lib/myAvatarStore";

type Section = "realistic" | "custom" | "myavatar" | "myvoice";

const AvatarSection = () => {
  const [activeSection, setActiveSection] = useState<Section>("realistic");
  const { setIsOnMyAvatarSection } = useMyAvatarStore();

  // Sync global state when activeSection changes
  useEffect(() => {
    setIsOnMyAvatarSection(activeSection === "custom");
  }, [activeSection, setIsOnMyAvatarSection]);

  const sections: { key: Section; label: string; section: React.ReactNode }[] =
    [
      {
        key: "realistic",
        label: "Default Avatar",
        section: <RealisticAvatar />,
      },
      { key: "custom", label: "My Avatar", section: <MyAvatar /> },
      { key: "myavatar", label: "My Gallery", section: <MyGallery /> },
      { key: "myvoice", label: "My Voice", section: <MyVoice /> },
    ];
  return (
    <motion.div
      className="text-white md:w-3/5 w-full bg-transparent p-5 border border-brand-border rounded-lg"
      variants={avatarSectionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <div className="flex md:flex-row flex-col items-center md:pb-6">
        {/* Removed md:max-w-[...] to allow it to grow */}
        <div className="lg:text-lg font-semibold flex gap-x-5 overflow-x-auto pb-2 w-full hide-scrollbar">
          {sections.map(({ key, label }) => (
            <h2
              key={key}
              className={`relative cursor-pointer pb-1 whitespace-nowrap
                after:content-[''] after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:bg-brand-accent-cyan 
                after:scale-x-0 after:origin-left after:transition-transform after:duration-300 after:ease-in-out
                hover:after:scale-x-100 
                ${
                  activeSection === key
                    ? "after:scale-x-100 text-brand-accent-cyan"
                    : ""
                }
              `}
              onClick={() => setActiveSection(key)}
            >
              {label}
            </h2>
          ))}
        </div>
        {/* Kept md:w-fit and flex-shrink-0 */}
        <div
          className={`gap-3 md:w-fit w-full items-center justify-between mt-3 md:mt-0 flex-shrink-0 md:pb-2 pb-0 pl-0 md:pl-6 ${
            activeSection === "realistic" ? "flex" : "hidden"
          }`}
        >
          <AvatarSearch />
          <FavoritesButton />
        </div>
      </div>

      <div>
        <AnimatePresence>
          {sections.map(
            ({ key, section }) =>
              activeSection === key && (
                <motion.div
                  className=""
                  key={key}
                  variants={tabContentVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                >
                  {section}
                </motion.div>
              )
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default AvatarSection;
