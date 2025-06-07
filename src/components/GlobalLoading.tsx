"use client";

import PropagateLoader from "react-spinners/PropagateLoader";
import useLoadingStore from "@/lib/loadingStore";

const GlobalLoading = () => {
  const { isLoading } = useLoadingStore();

  if (isLoading) {
    return (
      <>
        <div className="fixed top-0 left-0 w-full h-full bg-black/40 flex flex-col items-center justify-center z-[1000]">
          <PropagateLoader
            color="#333045"
            loading={isLoading}
            size={50}
            aria-label="Loading Spinner"
            data-testid="loader"
          />
        </div>
      </>
    );
  }
  return null;
};

export default GlobalLoading;
