import React, { useState } from "react";
import { FaSearch } from "react-icons/fa";
import { useAvatarStore } from "@/lib/avatarStore";
import { Command, CommandInput } from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const AvatarSearch = () => {
  const setAvatars = useAvatarStore((state) => state.setAvatars);
  const allAvatars = useAvatarStore((state) => state.allAvatars);
  const showFavorites = useAvatarStore((state) => state.showFavorites);
  const favoriteAvatars = useAvatarStore((state) => state.favoriteAvatars);
  const [open, setOpen] = useState(false);

  const handleSearch = (searchTerm: string) => {
    if (searchTerm) {
      const filtered = allAvatars.filter((avatar) =>
        avatar._id.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setAvatars(filtered);
    } else {
      if (showFavorites && favoriteAvatars) {
        setAvatars(favoriteAvatars);
      } else {
        setAvatars(allAvatars);
      }
    }
  };

  return (
    <>
      <div className="relative hidden md:flex">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <div className="relative">
              <FaSearch className="cursor-pointer" />
            </div>
          </PopoverTrigger>
          <PopoverContent className="p-0 lg:w-[55vw] w-[52vw] max-w-[55vw] bg-brand-background border-brand-border border-b-brand-border my-1 mr-10 hidden md:block">
            <Command className="border-0 border-b-brand-border">
              <CommandInput
                placeholder="Search avatars..."
                onValueChange={handleSearch}
                className="text-white placeholder:text-gray-400 border-none w-full"
              />
            </Command>
          </PopoverContent>
        </Popover>
      </div>
      <div className="flex md:hidden w-full">
        <Command className="border border-brand-border w-5/6">
          <CommandInput
            placeholder="Search avatars..."
            onValueChange={handleSearch}
            className="text-white placeholder:text-gray-400 border-none"
          />
        </Command>
      </div>
    </>
  );
};

export default AvatarSearch;
