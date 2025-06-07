"use client";

import { useState } from "react";
import { Button } from "./ui/button";
import { FaChevronRight } from "react-icons/fa";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";

const LanguageDropdown = () => {
  const [position, setPosition] = useState("English");
  const languageGroup = [
    { value: "English", label: "English - US" },
    { value: "French", label: "French - FE" },
    { value: "Deutch", label: "Deutch - DE" },
  ];
  const getLabelFromValue = (value: string): string => {
    const foundLanguage = languageGroup.find((lang) => lang.value === value);
    return foundLanguage ? foundLanguage.label : value;
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="default"
          className="bg-brand-background border-[1px] border-brand-border p-3 w-1/3 flex justify-between"
        >
          <p className="w-5/6 overflow-hidden">{getLabelFromValue(position)}</p>
          <FaChevronRight className="inline self-center w-1/6" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-56 bg-[#333045] text-white ml-6 max-h-64 overflow-scroll border-none"
        side="right"
      >
        <DropdownMenuRadioGroup value={position} onValueChange={setPosition}>
          {languageGroup.map((radio, index) => (
            <DropdownMenuRadioItem value={radio.value} key={index} className="">
              <div className="w-1/3 flex flex-row">{radio.label}</div>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default LanguageDropdown;
