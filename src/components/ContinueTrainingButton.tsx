import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";
import { useMyAvatarStore } from "@/lib/myAvatarStore";
import { FaCoins } from "react-icons/fa";
import useCreditStore from "@/lib/creditStore"; // Import the credit store

interface ContinueTrainingProps {
  avatarId: string;
}

const ContinueTrainingButton: React.FC<ContinueTrainingProps> = ({
  avatarId,
}) => {
  const [isContinuing, setIsContinuing] = useState(false);
  const { continueTraining, setSelectedAvatar, fetchAvatars } =
    useMyAvatarStore();
  const { fetchCredits } = useCreditStore();

  const handleContinue = async () => {
    if (!avatarId) {
      toast.error("No avatar ID provided to continue training.");
      return;
    }

    setIsContinuing(true);
    try {
      const success = await continueTraining(avatarId);
      if (success) {
        toast.success("Training continued successfully.");
        setSelectedAvatar(null);
        await fetchCredits();
      } else {
        toast.error("Failed to continue training.");
        setSelectedAvatar(null);
        fetchAvatars();
      }
    } catch (error) {
      console.error("Error continuing training:", error);
      toast.error("An unexpected error occurred.");
      fetchAvatars();
      setSelectedAvatar(null);
    } finally {
      setIsContinuing(false);
    }
  };

  return (
    <Button
      variant="default"
      className="text-white font-bold sm:text-xl bg-gradient-to-tr from-brand-accent-blue via-brand-button-start to-brand-button-end w-full md:w-1/3 min-w-fit hover:scale-105 transition-all ease-in-out"
      onClick={handleContinue}
      disabled={isContinuing}
    >
      {isContinuing ? (
        "Generating..."
      ) : (
        <p className="flex gap-4 items-center justify-center">
          Studio Avatar
          <span className="flex justify-center items-center gap-2">
            <FaCoins /> 50{" "}
          </span>
        </p>
      )}
    </Button>
  );
};

export default ContinueTrainingButton;
