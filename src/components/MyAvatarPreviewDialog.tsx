import { MyAvatar } from "@/lib/myAvatarStore";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog";
import { FaX } from "react-icons/fa6";
import VideoPlayer from "@/components/MyGalleryComponents/VideoPlayer";
import ContinueTrainingButton from "./ContinueTrainingButton";
import RemoveAvatarButton from "./RemoveAvatarButton";
import { Button } from "@/components/ui/button";

interface MyAvatarPreviewDialogProps {
  selectedAvatar: MyAvatar | null;
  setSelectedAvatar: (avatar: MyAvatar | null) => void;
  setMyVideoAvatar: (avatar: MyAvatar | null) => void;
}

const MyAvatarPreviewDialog: React.FC<MyAvatarPreviewDialogProps> = ({
  selectedAvatar,
  setSelectedAvatar,
  setMyVideoAvatar,
}) => {
  return (
    <AlertDialog
      open={!!selectedAvatar}
      onOpenChange={() => setSelectedAvatar(null)}
    >
      <AlertDialogContent className="bg-gradient-to-br from-slate-800 to-[rgb(17,18,21)] via-[#111215] text-white h-fit lg:w-2/5 sm:w-4/5 w-full min-w-fit max-w-[100vw] max-h-screen overflow-y-scroll">
        <AlertDialogHeader>
          <span className="flex justify-between items-center">
            <AlertDialogTitle>{selectedAvatar?.name}</AlertDialogTitle>
            <AlertDialogCancel className="text-white/50 hover:bg-white/10 hover:text-white rounded-full md:text-2xl bg-transparent justify-self-end self-end w-fit border-none mt-0">
              <FaX />
            </AlertDialogCancel>
          </span>

          <AlertDialogDescription>
            <span className="relative w-full h-fit">
              <VideoPlayer videoUrl={selectedAvatar?.base_video} />
            </span>
          </AlertDialogDescription>
          <AlertDialogFooter className="flex w-full items-center justify-between">
            {selectedAvatar?.user_video_twin_id && (
              <>
                <ContinueTrainingButton
                  avatarId={selectedAvatar.user_video_twin_id}
                />{" "}
                <RemoveAvatarButton
                  avatarId={selectedAvatar.user_video_twin_id}
                />
                <Button
                  variant="default"
                  onClick={() => {
                    setMyVideoAvatar(selectedAvatar);
                    setSelectedAvatar(null);
                  }}
                  className="bg-brand-button-start hover:bg-brand-button-start/90 w-full md:w-1/3 text-lg text-white py-2 px-4 rounded-lg font-semibold"
                >
                  Select Avatar
                </Button>
              </>
            )}
          </AlertDialogFooter>
        </AlertDialogHeader>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default MyAvatarPreviewDialog;
