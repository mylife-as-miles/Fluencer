"use client";

import { useMyAvatarStore } from "@/lib/myAvatarStore";
import { Loader2 } from "lucide-react";
import MyAvatarGrid from "./MyAvatarGrid";
import MyAvatarPreviewDialog from "./MyAvatarPreviewDialog";
import { useEffect } from "react";

const MyAvatarList = () => {
  const {
    avatars,
    isLoading,
    setSelectedAvatar,
    selectedAvatar,
    myVideoAvatar,
    setMyVideoAvatar,
  } = useMyAvatarStore();
  const fetchAvatars = useMyAvatarStore((state) => state.fetchAvatars);

  useEffect(() => {
    fetchAvatars();
  }, [fetchAvatars]);

  if (isLoading) {
    return (
      <div className="col-span-3 md:col-span-4 flex justify-center items-center p-8">
        <Loader2 className="h-10 w-10 animate-spin text-white" />
      </div>
    );
  }

  return (
    <div className="col-span-3 md:col-span-4">
      <MyAvatarGrid
        avatars={avatars}
        setSelectedAvatar={setSelectedAvatar}
        selectedAvatar={selectedAvatar}
        myVideoAvatar={myVideoAvatar}
      />
      <MyAvatarPreviewDialog
        selectedAvatar={selectedAvatar}
        setSelectedAvatar={setSelectedAvatar}
        setMyVideoAvatar={setMyVideoAvatar}
      />
    </div>
  );
};

export default MyAvatarList;
