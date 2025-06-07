"use client";

import { useEffect } from "react";
import { useAvatarStore, Avatar } from "@/lib/avatarStore";
import Cookies from "js-cookie";
import useLoadingStore from "@/lib/loadingStore";
import { toast } from "sonner";
import api from "@/lib/api";
import AvatarGrid from "./AvatarGrid";
import AvatarPreviewDialog from "./AvatarPreviewDialog";
import EmptyFavorites from "@/components/EmptyFavorites";
import EmptyAvatars from "@/components/EmptyAvatars";

interface FavoriteResponse {
  status: string;
  error?: string;
}
interface ApiResponse {
  status: number;
  response: Avatar[];
}

const RealisticAvatarList = () => {
  const avatars = useAvatarStore((state) => state.avatars);
  const setAvatars = useAvatarStore((state) => state.setAvatars);
  const selectedAvatar = useAvatarStore((state) => state.selectedAvatar);
  const setSelectedAvatar = useAvatarStore((state) => state.setSelectedAvatar);
  const videoAvatar = useAvatarStore((state) => state.videoAvatar);
  const setVideoAvatar = useAvatarStore((state) => state.setVideoAvatar);
  const favoriteAvatars = useAvatarStore((state) => state.favoriteAvatars);
  const setFavoriteAvatars = useAvatarStore(
    (state) => state.setFavoriteAvatars
  );
  const showFavorites = useAvatarStore((state) => state.showFavorites);
  const setAllAvatars = useAvatarStore((state) => state.setAllAvatars);
  const { startLoading, stopLoading } = useLoadingStore();
  const allAvatars = useAvatarStore((state) => state.allAvatars); // Get allAvatars for the check

  const preloadImage = (url: string): Promise<string | null> => {
    return new Promise((resolve) => {
      if (!url) {
        resolve(null);
        return;
      }
      const img = new window.Image();
      img.onload = () => resolve(url);
      img.onerror = () => resolve(null);
      img.src = url;
    });
  };

  useEffect(() => {
    const fetchAvatars = async () => {
      startLoading();
      const csrfToken = Cookies.get("csrf_token");

      if (!csrfToken) {
        console.error("CSRF token not found in cookies.");
        toast.error("Authentication failed. Please log in.");
        stopLoading();
        return;
      }

      let allAvatarsData: Avatar[] | null = null;

      try {
        const allResponse = await api.post<ApiResponse>(
          "/api/avatar/fetch-avatar/",
          {},
          {
            headers: {
              "X-CSRFTOKEN": csrfToken,
            },
          }
        );

        // Updated check: Verify status is 200 AND response is an array
        if (
          allResponse.data &&
          allResponse.data.status === 200 &&
          Array.isArray(allResponse.data.response)
        ) {
          // toast.success("All avatars fetched successfully");
          allAvatarsData = allResponse.data.response;
          setAllAvatars(allAvatarsData);
        } else {
          console.error(
            "All avatars data is not in the expected format:",
            allResponse.data
          );
          const errorMsg =
            typeof allResponse.data === "object" &&
            allResponse.data !== null &&
            "message" in allResponse.data
              ? String(allResponse.data.message)
              : "Error fetching all avatars (unexpected format)";
          toast.error(errorMsg);
        }
      } catch (error) {
        console.error("Error fetching all avatars:", error);
        toast.error("Error fetching all avatars");
      }

      try {
        const favResponse = await api.get<ApiResponse>(
          "/api/avatar/fetch-favorites-avatar/",
          {
            headers: {
              "X-CSRFTOKEN": csrfToken,
            },
          }
        );

        if (
          favResponse.data &&
          favResponse.data.status === 200 &&
          favResponse.data.response
        ) {
          // toast.success("Favorite avatars fetched successfully");
          const favoriteAvatarsFromApi = favResponse.data.response.map(
            (fav) => ({ ...fav, favorite: true })
          );
          setFavoriteAvatars(favoriteAvatarsFromApi); // Source of favoriteAvatars array is this API call
        } else {
          console.error(
            "Favorite avatars data is not in the expected format:",
            favResponse.data
          );
          toast.error("Error fetching favorite avatars");
        }
      } catch (error) {
        console.error("Error fetching favorite avatars:", error);
        toast.error("Error fetching favorite avatars");
      } finally {
        stopLoading();
      }

      if (allAvatarsData && allAvatarsData.length > 0) {
        const imageUrls = allAvatarsData
          .map((avatar) => avatar.imageUrl)
          .filter((url) => !!url);
        const batchSize = 4;

        const processBatch = async (startIndex: number) => {
          const endIndex = Math.min(startIndex + batchSize, imageUrls.length);
          const currentBatchUrls = imageUrls.slice(startIndex, endIndex);

          await Promise.all(currentBatchUrls.map(preloadImage));

          if (endIndex < imageUrls.length) {
            setTimeout(() => {
              processBatch(endIndex);
            }, 100);
          }
        };

        processBatch(0);
      }
    };

    fetchAvatars();
  }, [
    setAllAvatars,
    setFavoriteAvatars,
    startLoading,
    stopLoading,
    // showFavorites removed as dependency as it shouldn't trigger fetchAvatars
  ]);

  useEffect(() => {
    if (showFavorites) {
      if (favoriteAvatars) {
        setAvatars(favoriteAvatars);
      } else {
        setAvatars([]);
        toast.error("Favorite avatars are null.");
      }
    } else {
      const allAvatarsState = useAvatarStore.getState().allAvatars;
      if (allAvatarsState) {
        setAvatars(allAvatarsState);
      } else {
        setAvatars([]);
      }
    }
  }, [showFavorites, setAvatars, favoriteAvatars]);

  const handleFavorite = async (avatar: Avatar) => {
    const csrfToken = Cookies.get("csrf_token");
    if (!csrfToken) {
      toast.error("Authentication required. Please login");
      return;
    }

    try {
      if (avatar.favorite) {
        const response = await api.delete<FavoriteResponse>(
          "/api/avatar/favorite-avatar/",
          {
            headers: {
              "X-CSRFTOKEN": csrfToken,
            },
            data: { avatar_id: avatar._id },
          }
        );
        if (response.data && response.data.status === "unfavorited") {
          const store = useAvatarStore.getState();
          const updatedAllAvatars = (store.allAvatars ?? []).map((a) =>
            a._id === avatar._id ? { ...a, favorite: false } : a
          );
          store.setAllAvatars(updatedAllAvatars);
          const updatedFavoriteAvatars = (store.favoriteAvatars ?? []).filter(
            (fav) => fav._id !== avatar._id
          );
          store.setFavoriteAvatars(updatedFavoriteAvatars);
        } else {
          console.error("Error response removing favorite:", response.data);
          toast.error(
            response.data?.error || "Failed to remove from favorites"
          );
        }
      } else {
        const response = await api.post<FavoriteResponse>(
          "/api/avatar/favorite-avatar/",
          { avatar_id: avatar._id },
          {
            headers: {
              "X-CSRFTOKEN": csrfToken,
            },
          }
        );
        if (response.data && response.data.status === "favorited") {
          const store = useAvatarStore.getState();
          const updatedAllAvatars = (store.allAvatars ?? []).map((a) =>
            a._id === avatar._id ? { ...a, favorite: true } : a
          );
          store.setAllAvatars(updatedAllAvatars);
          const currentFavorites = store.favoriteAvatars ?? []; // Use ?? [] here
          const updatedFavorites = [
            ...currentFavorites.filter((fav) => fav._id !== avatar._id),
            { ...avatar, favorite: true },
          ];
          store.setFavoriteAvatars(updatedFavorites);
        } else {
          toast.error(response.data?.error || "Failed to add to favorites");
        }
      }
    } catch (error) {
      toast.error(`An error occurred while updating favorites. ${error}`);
    }
  };

  return (
    <div className="bg-transparent">
      {showFavorites ? (
        favoriteAvatars && favoriteAvatars.length > 0 ? (
          <AvatarGrid
            avatars={avatars} // avatars is already set to favoriteAvatars when showFavorites is true
            setSelectedAvatar={setSelectedAvatar}
            videoAvatar={videoAvatar}
            handleFavorite={handleFavorite}
          />
        ) : (
          <EmptyFavorites />
        )
      ) : allAvatars && allAvatars.length > 0 ? ( // Check allAvatars directly when not showing favorites
        <AvatarGrid
          avatars={avatars} // avatars is already set to allAvatars when showFavorites is false
          setSelectedAvatar={setSelectedAvatar}
          videoAvatar={videoAvatar}
          handleFavorite={handleFavorite}
        />
      ) : (
        <EmptyAvatars />
      )}
      <AvatarPreviewDialog
        selectedAvatar={selectedAvatar}
        setSelectedAvatar={setSelectedAvatar}
        setVideoAvatar={setVideoAvatar}
      />
    </div>
  );
};

export default RealisticAvatarList;
