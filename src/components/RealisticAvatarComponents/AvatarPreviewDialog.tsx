import { Avatar } from "@/lib/avatarStore";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "../ui/button";
import VideoPlayer from "./VideoPlayer";
import { FaX } from "react-icons/fa6";

interface AvatarPreviewDialogProps {
  selectedAvatar: Avatar | null;
  setSelectedAvatar: (avatar: Avatar | null) => void;
  setVideoAvatar: (avatar: Avatar | null) => void;
}

const AvatarPreviewDialog: React.FC<AvatarPreviewDialogProps> = ({
  selectedAvatar,
  setSelectedAvatar,
  setVideoAvatar,
}) => {
  return (
    <AlertDialog
      open={!!selectedAvatar}
      onOpenChange={() => setSelectedAvatar(null)}
    >
      <AlertDialogContent className="bg-gradient-to-br from-slate-800 to-[rgb(17,18,21)] via-[#111215] text-white h-fit lg:w-2/5 sm:w-4/5 w-full min-w-fit max-w-[100vw] max-h-screen overflow-y-scroll">
        <AlertDialogHeader>
          <AlertDialogTitle>{selectedAvatar?.name}</AlertDialogTitle>
          <AlertDialogDescription>
            <span className="relative w-full h-fit">
              <VideoPlayer videoUrl={selectedAvatar?.videoUrl} />
            </span>

            <span className="flex items-center justify-between md:w-1/2 w-full self-center justify-self-center my-3">
              <span className="flex flex-col text-white w-full px-6 sm:px-8 md:">
                <span className="text-2xl font-semibold text-left">Name</span>
                <span className="text-brand-text-secondary text-left">
                  {selectedAvatar?._id}
                </span>
              </span>
              <AlertDialogCancel className="text-white/50 hover:bg-white/20 rounded-full md:text-2xl bg-transparent">
                <FaX />
              </AlertDialogCancel>
            </span>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex justify-between w-full px-2">
          <Button
            className="flex-1 text-white md:font-semibold md:text-xl bg-gradient-to-tr from-brand-accent-blue via-brand-button-start to-brand-button-end md:py-7 py-3 md:w-1/2 w-full hover:scale-105 transition-all ease-in-out"
            onClick={() => {
              setVideoAvatar(selectedAvatar);
              setSelectedAvatar(null);
            }}
          >
            Generate video with this avatar
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default AvatarPreviewDialog;
