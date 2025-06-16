"use client";

import { FaInfinity } from "react-icons/fa6";
import { LuCircleHelp } from "react-icons/lu";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import UserAvatar from "./UserAvatar";
import useAuthStore from "@/lib/authStore";
import Image from "next/image";
import useCreditStore from "@/lib/creditStore";
import useTutorialStore from "@/lib/tutorialStore";
import AnimatedGift from "@/components/AnimatedGift";
import { SidebarTrigger } from "@/components/ui/sidebar";

const Navbar = () => {
  const router = useRouter();
  const pathname = usePathname();
  const userAvatar = useAuthStore((state) => state.userAvatar);
  const accessToken = useAuthStore((state) => state.accessToken);
  const credits = useCreditStore((state) => state.credits);
  const fetchCredits = useCreditStore((state) => state.fetchCredits);

  useEffect(() => {
    if (accessToken) {
      fetchCredits();
    }
  }, [accessToken, fetchCredits]);
  const showNavbar =
    pathname === "/login" ||
    pathname === "/sign-up" ||
    pathname.startsWith("/password-reset");

  if (!showNavbar) {
    return (
      <div className="w-full bg-inherit md:h-20 h-16 text-brand-text-primary flex items-center md:justify-between md:px-8 px-4 border-b-[1px] border-brand-border">
        <div className="flex md:gap-10 items-center w-2/3">
          <div
            onClick={() => {
              router.push("/");
            }}
            className="cursor-pointer"
          >
            <Image
              src={"/images/logo.webp"}
              alt="Fluencer Logo"
              width={150}
              height={150}
            />
          </div>
          <SidebarTrigger className="mr-4 lg:hidden text-white" />
          <div className="w-full">
            <p className="lg:px-5 text-xs md:text-sm lg:text-base hidden md:inline text-brand-text-secondary w-full">
              Grow your social media with AI Spokesperson videos
            </p>
          </div>
        </div>

        <div className="flex gap-4 items-center">
          <AnimatedGift />
          <LuCircleHelp
            className="text-white hover:text-white/80 cursor-pointer text-[15px] md:text-[25px]"
            title="Tutorial"
            onClick={() => {
              useTutorialStore.setState({ showTutorials: true });
            }}
          />
          <div className="lg:p-3 p-2 border-2 border-brand-border bg-inherit rounded-full flex sm:gap-3 gap-1 justify-center items-center cursor-pointer">
            <p className="md:text-base text-sm flex items-center justify-around">
              <span>
                {credits === -1 ? <FaInfinity className="md:ml-2" /> : credits}
              </span>
              <span className="mx-2">Credits</span>{" "}
            </p>
          </div>
          <UserAvatar src={userAvatar} />
        </div>
      </div>
    );
  }
  return null;
};

export default Navbar;
