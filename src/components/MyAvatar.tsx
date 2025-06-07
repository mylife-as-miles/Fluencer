"use client";

import { useEffect } from "react";
import MyAvatarSetupPanel from "./MyAvatarSetupPanel";
import MyAvatarMediaUploader from "./MyAvatarMediaUploader";
import MyAvatarList from "./MyAvatarList";
import { useMyAvatarStore } from "@/lib/myAvatarStore";
import { FiArrowRight, FiPlus } from "react-icons/fi";

const MyAvatar = () => {
  const { fetchAvatars, avatars, avatarViewMode, setAvatarViewMode } =
    useMyAvatarStore();

  useEffect(() => {
    // Fetch avatars on mount. The store now handles setting the initial mode.
    fetchAvatars();
  }, [fetchAvatars]);

  return (
    <div className="bg-brand-background">
      <div className="container mx-auto">
        <div className="px-4 py-4 flex justify-between items-center">
          <div>
            {avatarViewMode === "create" ? (
              <h2 className="text-2xl font-bold text-white lg:hidden self-start">
                Generate your Avatar
              </h2>
            ) : (
              <h2 className="text-2xl font-bold text-white">Your Avatars</h2>
            )}

            <p className="text-sm text-gray-300">
              {avatarViewMode === "create" ? (
                <span className="lg:hidden self-start">
                  Create a custom AI avatar for yourself
                </span>
              ) : null}
            </p>
          </div>
          <div className="flex">
            {avatarViewMode === "list" ? (
              <button
                onClick={() => setAvatarViewMode("create")}
                className="bg-brand-button-end text-white p-2 rounded-full hover:bg-brand-button-end/90"
                title="Add new voice"
              >
                <FiPlus className="h-5 w-5" />
              </button>
            ) : avatars.length > 0 ? (
              <button
                onClick={() => setAvatarViewMode("list")}
                className="flex items-center gap-1 text-sm text-gray-300 hover:text-white transition-colors"
              >
                {" "}
                <span className="hidden md:block">Back to avatars</span>
                <FiArrowRight className="md:h-4 md:w-4 h-6 w-6" />
              </button>
            ) : null}
          </div>
        </div>

        {avatarViewMode === "create" ? (
          <div className="grid grid-cols-3 lg:grid-cols-5 gap-8">
            <MyAvatarSetupPanel />
            <MyAvatarMediaUploader />
          </div>
        ) : (
          <MyAvatarList />
        )}
      </div>
    </div>
  );
};

export default MyAvatar;
