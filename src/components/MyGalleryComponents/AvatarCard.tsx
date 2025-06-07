import { GeneratedVideo } from "@/lib/generateAvatarStore";

interface AvatarCardProps {
  avatar: GeneratedVideo;
  isVideoAvatar: boolean;
  onSelect: (avatar: GeneratedVideo | null) => void;
}

const AvatarCard: React.FC<AvatarCardProps> = ({
  avatar,
  isVideoAvatar,
  onSelect,
}) => {
  return (
    <div
      className={`flex flex-col items-center transition-all ease-in-out h-fit ${
        isVideoAvatar
          ? "scale-105 bg-gray-600/40 rounded-xl p-2"
          : "hover:scale-105 hover:bg-gray-600/20 rounded-xl"
      }`}
    >
      <div
        className="relative w-full h-full overflow-hidden"
        onClick={() => onSelect(avatar)}
      >
        <video
          src={avatar.video_url}
          className="rounded-xl object-cover cursor-pointer aspect-square"
        />
      </div>
    </div>
  );
};

export default AvatarCard;
