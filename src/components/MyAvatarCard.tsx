import { MyAvatar } from "@/lib/myAvatarStore";
import AvatarImage from "./RealisticAvatarComponents/AvatarImage";

interface MyAvatarCardProps {
  avatar: MyAvatar;
  onSelect: (avatar: MyAvatar | null) => void;
  isMyVideoAvatar: boolean;
}

const MyAvatarCard: React.FC<MyAvatarCardProps> = ({
  avatar,
  onSelect,
  isMyVideoAvatar,
}) => {
  return (
    <div
      className={`flex flex-col items-center transition-all ease-in-out h-fit border border-brand-border rounded-xl overflow-clip ${
        isMyVideoAvatar
          ? "scale-105 bg-gray-600/40 p-2"
          : "hover:scale-105 hover:bg-gray-600/20"
      }`}
    >
      <div
        className="relative w-full aspect-square"
        onClick={() => onSelect(avatar)}
      >
        <AvatarImage
          src={avatar.video_cover || ""}
          alt={avatar.name}
          id={avatar._id}
        />
      </div>

      <p className="mt-2 text-center text-white">{avatar.name}</p>
    </div>
  );
};

export default MyAvatarCard;
