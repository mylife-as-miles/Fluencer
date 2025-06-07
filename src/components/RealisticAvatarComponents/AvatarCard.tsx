import { useState, useEffect } from "react";
import { Avatar } from "@/lib/avatarStore";
import { Star } from "lucide-react";
import AvatarImage from "./AvatarImage";
import { toast} from "sonner"

interface AvatarCardProps {
  avatar: Avatar;
  isVideoAvatar: boolean;
  onSelect: (avatar: Avatar | null) => void;
  handleFavorite: (avatar: Avatar) => Promise<void>;
}

const AvatarCard: React.FC<AvatarCardProps> = ({
  avatar,
  isVideoAvatar,
  onSelect,
  handleFavorite,
}) => {
  const [isLocallyFavorite, setIsLocallyFavorite] = useState(avatar.favorite);

  useEffect(() => {
    setIsLocallyFavorite(avatar.favorite);
  }, [avatar.favorite]);

  const toggleFavorite = async () => {
    setIsLocallyFavorite(!isLocallyFavorite);
    try {
      await handleFavorite({ ...avatar, favorite: isLocallyFavorite });
      toast.success(
        `${avatar._id} ${isLocallyFavorite ? "removed from" : "added to"} favorites`
      );
    } catch (error) {
      console.error("Error updating favorite status:", error);
      setIsLocallyFavorite(avatar.favorite); // Revert to previous state
    }
  };

  return (
    <div
      className={`flex flex-col items-center transition-all ease-in-out h-fit border border-brand-border rounded-xl overflow-clip ${
        isVideoAvatar
          ? "scale-105 bg-gray-600/40 p-2"
          : "hover:scale-105 hover:bg-gray-600/20 "
      }`}
    >
      <div
        className="relative w-full aspect-square"
        onClick={() => onSelect(avatar)}
      >
        <AvatarImage
          src={avatar.imageUrl}
          alt={avatar._id}
          id={avatar._id}
        />
      </div>

      <label
        className="my-2 cursor-pointer flex items-center justify-evenly w-full px-2 rounded-md hover:border-0"
        onClick={() => onSelect(avatar)}
      >
        <p className="text-left w-4/5">{avatar._id}</p>

        <button
          title="Favorite"
          className="w-1/5 items-center justify-center flex"
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite();
          }}
        >
          {/* {!isLocallyFavorite ? "Filled" : "Outline"} */}
          <Star
            className={`h-5 w-5 ${
              isLocallyFavorite ? "text-white" : "text-gray-400"
            }`}
            fill={isLocallyFavorite ? "#ffffff" : undefined}
          />
        </button>
      </label>
    </div>
  );
};

export default AvatarCard;
