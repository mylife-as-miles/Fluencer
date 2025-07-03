import React, { useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface PreviewGalleryImageProps {
  src: string;
  alt: string;
  id: string;
  className?: string;
}

const PreviewGalleryImage: React.FC<PreviewGalleryImageProps> = ({
  src,
  alt,
  id,
  className,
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
      fill
      unoptimized
      loading="lazy"
      sizes="100vw"
      className={cn("object-cover", className)}
      onError={handleError}
    />
  );
};

export default PreviewGalleryImage;
