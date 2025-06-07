"use client";

import useLoadingStore from "@/lib/loadingStore";
import LoadingAnimation from "./LoadingAnimation";
import { useMyAvatarStore } from "@/lib/myAvatarStore";

export const GenerateVideoLoading = () => {
  const { pollResult, generateVideoLoading } = useLoadingStore();
  const { awsResult } = useMyAvatarStore();

  if (generateVideoLoading) {
    const progress =
      pollResult && pollResult.state !== "" && pollResult.progress != null
        ? pollResult.progress
        : awsResult?.process;
    return <LoadingAnimation progress={progress} />;
  }
  return null;
};
