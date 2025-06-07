import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";

interface AvatarImageProps {
  src: string;
  alt: string;
  id: string;
}

const AvatarImage: React.FC<AvatarImageProps> = ({ src, alt, id }) => {
  const [isError, setIsError] = useState(false);

  const handleError = () => {
    setIsError(true);
    toast.error(`Failed to load image for avatar: ${alt}`);
  };

  if (isError) {
    return <p className="text-red-500">Image failed to load.</p>;
  }

  return (
    <Image
      src={src}
      id={id}
      alt={alt}
      onError={handleError}
      fill
      unoptimized
      loading="lazy"
      sizes="100vw"
      className="object-cover cursor-pointer"
      onClick={() => {
      }}
    />
  );
};

export default AvatarImage;
