"use client";

import { Button } from "./ui/button";
import { FaChevronDown } from "react-icons/fa";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";
import { useSpeechStore } from "@/lib/speechStore";

const ResolutionDropdown = () => {
  const { currentResolution, setResolution } = useSpeechStore();

  const resolutionOptions = [
    { value: "4k", label: "4K" },
    { value: "fhd", label: "FHD" },
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="default"
          className="bg-brand-input-background p-3 w-fit flex justify-between"
        >
          <p>{currentResolution.toUpperCase()}</p>
          <FaChevronDown className="inline self-center" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-fit bg-brand-background border-brand-border border text-brand-text-primary ml-4 max-h-64 overflow-scroll"
        side="right"
      >
        <DropdownMenuRadioGroup
          value={currentResolution}
          onValueChange={setResolution}
        >
          {resolutionOptions.map((radio, index) => (
            <DropdownMenuRadioItem value={radio.value} key={index} className="hover:bg-brand-input-background focus:bg-brand-input-background focus:text-brand-text-primary">
              <div className="w-1/3">{radio.label}</div>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ResolutionDropdown;
