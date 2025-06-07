import { GeneratedVideo } from "@/lib/generateAvatarStore";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import VideoPlayer from "./VideoPlayer";
import { FaX } from "react-icons/fa6";
import DownloadVideoButton from "../DownloadVideoButton";
import DeleteVideoButton from "../DeleteGeneratedVideo";

interface AvatarPreviewDialogProps {
  selectedAvatar: GeneratedVideo | null;
  setSelectedAvatar: (avatar: GeneratedVideo | null) => void;
}

const AvatarPreviewDialog: React.FC<AvatarPreviewDialogProps> = ({
  selectedAvatar,
  setSelectedAvatar,
}) => {
  return (
    <AlertDialog
      open={!!selectedAvatar}
      onOpenChange={() => setSelectedAvatar(null)}
    >
      <AlertDialogContent className="bg-gradient-to-br from-slate-800 to-[rgb(17,18,21)] via-[#111215] text-white h-fit lg:w-2/5 sm:w-4/5 w-full min-w-fit max-w-[100vw] max-h-screen overflow-y-scroll">
        <AlertDialogHeader>
          <span className="flex justify-between items-center">
            <AlertDialogTitle>Generated Video</AlertDialogTitle>
            <AlertDialogCancel className="text-white/50 hover:bg-white/10 hover:text-white rounded-full md:text-2xl bg-transparent justify-self-end self-end w-fit border-none mt-0">
              <FaX />
            </AlertDialogCancel>
          </span>

          <AlertDialogDescription>
            <span className="relative w-full h-fit">
              <VideoPlayer videoUrl={selectedAvatar?.video_url} />
            </span>
          </AlertDialogDescription>
          <AlertDialogFooter className="flex w-full items-center justify-between">
            <DeleteVideoButton videoId={selectedAvatar?.id} />
            <DownloadVideoButton videoUrl={selectedAvatar?.video_url} />
          </AlertDialogFooter>
        </AlertDialogHeader>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default AvatarPreviewDialog;
