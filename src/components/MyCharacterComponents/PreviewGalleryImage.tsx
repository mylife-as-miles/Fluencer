import React, { useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface PreviewGalleryImageProps {
  src: string;
  alt: string;
  id: string;
  className?: string;
  width?: number;
  height?: number;
}

const PreviewGalleryImage: React.FC<PreviewGalleryImageProps> = ({
  src,
  alt,
  id,
  className,
  width = 150,
  height = width,
}) => {
  const [hasError, setHasError] = useState(false);

  const handleError = () => {
    setHasError(true);
    toast.error(`Failed to load preview image: ${alt}`);
  };

  if (hasError) {
    return <p className="text-red-500">Image failed to load.</p>;
  }

  return (
    <Image
      src={src}
      id={id}
      alt={alt}
      width={width}
      height={height}
      unoptimized
      loading="lazy"
      className={cn("object-cover", className)}
      onError={handleError}
    />
  );
};

export default PreviewGalleryImage;
