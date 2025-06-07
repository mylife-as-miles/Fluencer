import { useState } from "react";
import { useMyAvatarStore } from "@/lib/myAvatarStore";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FaCoins } from "react-icons/fa";
import { useSpeechStore } from "@/lib/speechStore";
import TTSGeneratorPopup from "@/components/TTSGeneratorPopup";

const SubmitMyAvatarVideoButton: React.FC = () => {
  const { myVideoAvatar } = useMyAvatarStore();
  const { scriptText } = useSpeechStore();
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  const handleButtonDisabled = !myVideoAvatar || !scriptText?.length;

  const handleSubmit = () => {
    if (!myVideoAvatar) {
      return toast.error("No avatar selected.");
    }
    if (!scriptText) {
      return toast.error("No script provided.");
    }
    setIsPopupOpen(true);
  };

  return (
    <>
      <Button
        onClick={handleSubmit}
        disabled={handleButtonDisabled}
        variant="default"
        className="text-white font-bold sm:text-xl bg-gradient-to-tr from-brand-accent-blue via-brand-button-start to-brand-button-end sm:py-7 py-4 w-full hover:scale-105 transition-all ease-in-out"
      >
        Submit video{" "}
        <span className="flex justify-center items-center gap-2">
          <FaCoins /> 1
        </span>
      </Button>

      <TTSGeneratorPopup
        isOpen={isPopupOpen}
        onClose={() => setIsPopupOpen(false)}
      />
    </>
  );
};

export default SubmitMyAvatarVideoButton;
