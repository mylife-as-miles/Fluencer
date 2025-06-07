import { useState } from "react";
import { Button } from "./ui/button";
import { useSpeechStore } from "@/lib/speechStore";
import Image from "next/image";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import api from "@/lib/api";
import useLoadingStore from "@/lib/loadingStore";

interface CustomAvatarImagesProps {
  onGenerateMore: () => void;
}

const CustomAvatarImages: React.FC<CustomAvatarImagesProps> = ({
  onGenerateMore,
}) => {
  const customAvatar = useSpeechStore((state) => state.customAvatar);
  const selectedAvatar = useSpeechStore((state) => state.selectedAvatar);
  const setSelectedAvatar = useSpeechStore((state) => state.setSelectedAvatar);
  const generatedPrompt = useSpeechStore((state) => state.generatedPrompt);
  const trainName = useSpeechStore((state) => state.trainName);
  const setTrainName = useSpeechStore((state) => state.setTrainName);
  const trainGender = useSpeechStore((state) => state.trainGender);
  const setTrainGender = useSpeechStore((state) => state.setTrainGender);
  const [open, setOpen] = useState(false);
  const { startLoading, stopLoading } = useLoadingStore();

  const handleAvatarClick = (avatarUrl: string) => {
    setSelectedAvatar({ url: avatarUrl, prompt: generatedPrompt });
    setOpen(true);
  };

  const closePopup = () => {
    setOpen(false);
    setSelectedAvatar(null);
  };

  const handleTrainAvatar = async () => {
    if (selectedAvatar) {
      startLoading();
      try {
        const response = await api.post("/api/avatar/train-avatar/", {
          name: trainName,
          gender: trainGender,
          image_url: selectedAvatar.url,
        });

        // console.log("Avatar training response:", response.data);
        alert(response.data.response.msg);
        stopLoading();
        closePopup();
      } catch (error) {
        console.error("Avatar training error:", error);
        alert("Failed to train avatar. Check console.");
        stopLoading();
      }
    }
  };

  return (
    <div>
      {customAvatar.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:my-12 my-6 h-[50vh] overflow-y-scroll shadow-lg ">
          {customAvatar.map((avatar, index) => (
            <div
              key={index}
              className={`flex flex-col items-center transition-all ease-in-out duration-300 hover:scale-105`}
              onClick={() => handleAvatarClick(avatar)}
            >
              <div className="relative w-full aspect-square">
                <Image
                  src={avatar}
                  alt="Custom Avatar"
                  fill
                  sizes="100vw"
                  className="rounded-xl object-cover cursor-pointer"
                />
              </div>
              <span
                className="mt-2 text-left cursor-pointer"
                onClick={() => handleAvatarClick(avatar)}
              >
                {trainName}
              </span>
            </div>
          ))}
        </div>
      )}
      <Button
        onClick={onGenerateMore}
        className="bg-[#43438b] hover:bg-[#5050a6] text-white text-lg py-2 px-12 rounded block mx-auto"
      >
        Generate more avatars
      </Button>

      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent className="bg-gradient-to-br from-slate-800 to-[rgb(17,18,21)] via-[#111215] text-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Train Avatar</AlertDialogTitle>
            <AlertDialogDescription>
              {selectedAvatar?.prompt}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex justify-center">
            {selectedAvatar?.url && (
              <Image
                src={selectedAvatar.url}
                alt="Selected Avatar"
                className="max-w-full max-h-96"
              />
            )}
          </div>
          <div className="mb-4">
            <label htmlFor="name" className="block mb-2">
              Name
            </label>
            <input
              type="text"
              id="name"
              value={trainName}
              onChange={(e) => setTrainName(e.target.value)}
              className="w-full p-2 rounded bg-[#333045] text-white"
            />
          </div>
          <div className="mb-4">
            <label htmlFor="gender" className="block mb-2">
              Gender
            </label>
            <select
              id="gender"
              value={trainGender}
              onChange={(e) => setTrainGender(e.target.value)}
              className="w-full p-2 rounded bg-[#333045] text-white"
            >
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="other">Other</option>
            </select>
          </div>
          <AlertDialogFooter className="flex justify-between">
            <Button onClick={handleTrainAvatar}>Train Avatar</Button>
            <AlertDialogCancel className="text-black mb-4" onClick={closePopup}>
              Close
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default CustomAvatarImages;
