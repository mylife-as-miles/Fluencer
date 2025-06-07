import { MyAvatar } from "@/lib/myAvatarStore";
import MyAvatarCard from "./MyAvatarCard";

interface MyAvatarGridProps {
  avatars: MyAvatar[] | null;
  setSelectedAvatar: (avatar: MyAvatar | null) => void;
  selectedAvatar: MyAvatar | null;
  myVideoAvatar: MyAvatar | null;
}

const MyAvatarGrid: React.FC<MyAvatarGridProps> = ({
  avatars,
  setSelectedAvatar,
  myVideoAvatar,
}) => {
  return (
    <div className="bg-transparent">
      {avatars ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 my-6 h-[60vh] overflow-y-scroll overflow-x-hidden shadow-lg bg-transparent">
          {avatars.map((avatar) => (
            <MyAvatarCard
              key={avatar._id}
              avatar={avatar}
              isMyVideoAvatar={myVideoAvatar?._id === avatar._id}
              onSelect={setSelectedAvatar}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:my-12 my-6 h-[50vh] overflow-scroll shadow-lg">
          {Array.from({ length: 12 }).map((_, index) => (
            <div key={index} className="flex flex-col items-center">
              <div className="relative w-full aspect-square bg-gray-800 rounded-xl" />
              <div className="mt-2 w-full h-4 bg-gray-800 rounded" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyAvatarGrid;
