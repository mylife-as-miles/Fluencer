import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";
import api from "@/lib/api";
import axios, { AxiosError } from "axios";
import { useGenerateAvatarStore } from "@/lib/generateAvatarStore";

interface DeleteVideoButtonProps {
  videoId: number | undefined;
}

const DeleteVideoButton: React.FC<DeleteVideoButtonProps> = ({ videoId }) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const { setSelectedAvatar } = useGenerateAvatarStore();

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await api.delete(`/api/talkingavatar/generated-videos/${videoId}/`);
      toast.success("Video deleted successfully.");
      setSelectedAvatar(null);
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError;

        if (axiosError.response) {
          if (axiosError.response.status === 404) {
            toast.error("Video not found.");
          } else {
            toast.error(
              `Request failed with status: ${axiosError.response.status}`
            );
          }
        } else if (axiosError.request) {
          toast.error("No response received from the server.");
        } else {
          toast.error(`Error deleting video: ${axiosError.message}`);
        }
        console.info("Axios Error Config:", axiosError.config);
      } else {
        toast.error("An unexpected error occurred.");
      }
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Button
      variant="destructive"
      className="mt-2 sm:mt-0 font-semibold w-full"
      onClick={handleDelete}
      disabled={isDeleting}
    >
      {isDeleting ? "Deleting..." : "Delete Video"}
    </Button>
  );
};

export default DeleteVideoButton;
