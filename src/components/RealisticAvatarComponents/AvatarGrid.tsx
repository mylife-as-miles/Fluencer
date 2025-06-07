import { Avatar } from "@/lib/avatarStore";
import { Skeleton } from "@/components/ui/skeleton";
import AvatarCard from "./AvatarCard";

interface AvatarGridProps {
  avatars: Avatar[] | null;
  setSelectedAvatar: (avatar: Avatar | null) => void;
  videoAvatar: Avatar | null;
  handleFavorite: (avatar: Avatar) => Promise<void>;
}

const AvatarGrid: React.FC<AvatarGridProps> = ({
  avatars,
  setSelectedAvatar,
  videoAvatar,
  handleFavorite,
}) => {
  return (
    <div className="bg-transparent">
      {avatars ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 my-6 h-[60vh] overflow-y-scroll overflow-x-hidden hide-scrollbar shadow-lg bg-transparent">
          {avatars.map((avatar) => (
            <AvatarCard
              key={avatar._id}
              avatar={avatar}
              isVideoAvatar={videoAvatar?._id === avatar._id}
              onSelect={setSelectedAvatar}
              handleFavorite={handleFavorite}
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
