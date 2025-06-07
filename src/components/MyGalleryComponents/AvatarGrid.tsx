import { Skeleton } from "@/components/ui/skeleton";
import AvatarCard from "./AvatarCard";
import { GeneratedVideo } from "@/lib/generateAvatarStore";

interface AvatarGridProps {
  avatars: GeneratedVideo[] | null;
  setSelectedAvatar: (avatar: GeneratedVideo | null) => void;
  videoAvatar: GeneratedVideo | null;
}

const AvatarGrid: React.FC<AvatarGridProps> = ({
  avatars,
  setSelectedAvatar,
  videoAvatar,
}) => {
  return (
    <div className="bg-transparent">
      {avatars ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 my-6 h-[60vh] overflow-y-scroll overflow-x-hidden shadow-lg bg-transparent hide-scrollbar">
          {avatars.map((avatar, index) => (
            <AvatarCard
              key={index}
              avatar={avatar}
              isVideoAvatar={videoAvatar?.id === avatar.id}
              onSelect={setSelectedAvatar}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:my-12 my-6 h-[50vh] overflow-scroll shadow-lg ">
          {Array.from({ length: 12 }).map((_, index) => (
            <div key={index} className="flex flex-col items-center">
              <div className="relative w-full aspect-square">
                <Skeleton className="rounded-xl object-cover bg-gray-800 h-full w-ful" />
              </div>
              <Skeleton className="mt-2 w-full h-4 bg-gray-800" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AvatarGrid;
