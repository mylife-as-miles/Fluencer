import { FaRegStar, FaStar } from "react-icons/fa";
import { useAvatarStore } from "@/lib/avatarStore";

const FavoritesButton = () => {
  const setShowFavorites = useAvatarStore((state) => state.setShowFavorites);
  const showFavorites = useAvatarStore((state) => state.showFavorites);

  const handleShowFavorites = () => {
    setShowFavorites(!showFavorites);
  };

  return (
    <div onClick={handleShowFavorites} className="cursor-pointer">
      {showFavorites ? (
        <FaStar className="text-2xl md:text-base" />
      ) : (
        <FaRegStar className="text-2xl md:text-base" />
      )}
    </div>
  );
};

export default FavoritesButton;
