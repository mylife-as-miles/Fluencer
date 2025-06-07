import React from "react";
import { FiPlus } from "react-icons/fi";
import { Skeleton } from "@/components/ui/skeleton";

const ImagePlaceholder = () => (
  <Skeleton className="relative rounded-md bg-gray-700 aspect-square flex items-center justify-center">
    <FiPlus className="h-6 w-6 text-gray-400" />
  </Skeleton>
);

export default ImagePlaceholder;
