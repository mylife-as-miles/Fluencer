import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";
import axios, { AxiosError } from "axios";

interface DownloadVideoButtonProps {
  videoUrl: string | undefined;
}

const DownloadVideoButton: React.FC<DownloadVideoButtonProps> = ({
  videoUrl,
}) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const handleDownload = async () => {
    try {
      setIsDownloading(true);
      const response = await api.post<string>(
        "/api/talkingavatar/download-video/",
        { url: videoUrl },
        {
          responseType: "blob",
        }
      );

      const blob = new Blob([response.data], { type: "video/mp4" });
      const link = document.createElement("a");
      link.href = window.URL.createObjectURL(blob);
      const contentDisposition = response.headers["content-disposition"];
      let filename = "downloaded_video.mp4";
      if (contentDisposition && contentDisposition.indexOf("filename") > -1) {
        filename = contentDisposition
          .split("filename=")[1]
          .split(";")[0]
          .replace(/['"]/g, "");
      }
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("Download initiated...");
      setIsDownloading(false);
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError;

        if (axiosError.response) {
          toast.error(
            `Request failed with status: ${axiosError.response.status}`
          );
        } else if (axiosError.request) {
          toast.error("No response received from the server.");
          toast.error("Failed to initiate download. Please try again.");
        } else {
          toast.error(`Error: ${axiosError.message}`);
        }
        console.info("Axios Error Config:", axiosError.config);
      } else {
        toast.error("An unexpected error occurred.");
      }
      setIsDownloading(false);
    }
  };

  return (
    <Button
      variant="default"
      className="bg-blue-700 hover:bg-blue-600 font-bold w-full"
      onClick={handleDownload}
      disabled={isDownloading}
    >
      {isDownloading ? "Downloading..." : "Download Video"}
    </Button>
  );
};

export default DownloadVideoButton;
