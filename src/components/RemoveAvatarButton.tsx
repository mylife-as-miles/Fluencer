import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";
import { useMyAvatarStore } from "@/lib/myAvatarStore";

interface RemoveAvatarButtonProps {
  avatarId: string;
}

const RemoveAvatarButton: React.FC<RemoveAvatarButtonProps> = ({
  avatarId,
}) => {
  const [isRemoving, setIsRemoving] = useState(false);
  const { removeAvatar, setSelectedAvatar } = useMyAvatarStore();

  const handleRemove = async () => {
    if (!avatarId) {
      toast.error("No avatar ID provided to remove.");
      return;
    }

    setIsRemoving(true);
    try {
      const success = await removeAvatar(avatarId);
      if (success) {
        setSelectedAvatar(null);
        toast.success("Avatar removed successfully.");
      } else {
        toast.error("Failed to remove avatar.");
        setSelectedAvatar(null);
      }
    } catch (error) {
      console.error("Error removing avatar:", error);
      toast.error("An unexpected error occurred.");
      setSelectedAvatar(null);
    } finally {
      setSelectedAvatar(null);
      setIsRemoving(false);
    }
  };

  return (
    <Button
      variant="destructive"
      className="my-2 py-2 px-4 sm:my-0 font-semibold text-lg w-full md:w-1/3"
      onClick={handleRemove}
      disabled={isRemoving}
    >
      {isRemoving ? "Deleting..." : "Delete Avatar"}
    </Button>
  );
};

export default RemoveAvatarButton;
