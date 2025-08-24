"use client";

import { useEffect } from "react";
import useAuthStore from "@/lib/authStore";
import useCreditStore from "@/lib/creditStore";
import api from "@/lib/api";
import { toast } from "sonner";
import { usePathname } from "next/navigation";

export default function ProfileFetcher() {
  const {
    setUserAvatar,
    setUserName,
    setUserEmail,
    accessToken,
    userName, // Get userName to check if profile is fetched
  } = useAuthStore();
  const { fetchCredits, credits } = useCreditStore(); // Get credits to check if fetched
  const pathname = usePathname();

  const isPublicPage =
    pathname.startsWith("/login") ||
    pathname.startsWith("/sign-up") ||
    pathname.startsWith("/appsumo/signup") ||
    pathname.startsWith("/password-reset");

  useEffect(() => {
    // Only fetch if we have a token, we are not on a public page,
    // and the user data hasn't been fetched yet.
    if (accessToken && !isPublicPage && !userName) {
      const fetchProfile = async () => {
        try {
          const userData = (await api.get("/api/auth/profile/")).data;
          setUserAvatar(userData.avatar);
          setUserName(userData.name);
          setUserEmail(userData.email);
        } catch (error) {
          console.error("Failed to fetch profile:", error);
          toast.error("Failed to fetch profile. Please try again.");
        }
      };

      fetchProfile();
    }

    // Fetch credits if we have a token, not on a public page, and credits are not set.
    if (accessToken && !isPublicPage && credits === null) {
      fetchCredits();
    }
  }, [
    accessToken,
    isPublicPage,
    userName,
    credits,
    setUserAvatar,
    setUserName,
    setUserEmail,
    fetchCredits,
  ]);

  return null;
}
