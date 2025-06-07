"use client";

import Image from "next/image";
import { useState, useRef, useCallback } from "react";
import { FaTimes } from "react-icons/fa";
import { IoImagesOutline } from "react-icons/io5";
import { uploadFileToSupabase } from "@/lib/supabaseUploader";
import { toast } from "sonner";

interface ImageUploadProps {
  onImageUpload?: (url: string) => void;
}

const ImageUpload = ({ onImageUpload }: ImageUploadProps) => {
  const [image, setImage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const dragAreaRef = useRef<HTMLLabelElement>(null);

  const handleImageChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      setIsUploading(true);

      // Show preview immediately
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);

      try {
        // Upload to Supabase
        const bucketName = "fluencermedia";
        const imageUrl = await uploadFileToSupabase(bucketName, file);

        if (imageUrl && onImageUpload) {
          onImageUpload(imageUrl);
          toast.success("Image uploaded successfully!");
        } else if (!imageUrl) {
          toast.error("Failed to upload image");
          setImage(null);
        }
      } catch (error) {
        console.error("Error uploading image:", error);
        toast.error("Failed to upload image");
        setImage(null);
      } finally {
        setIsUploading(false);
      }
    }
  };

  const removeImage = (event: React.MouseEvent) => {
    event.stopPropagation();
    setImage(null);
    if (onImageUpload) {
      onImageUpload("");
    }
  };

  const handleDrop = useCallback(
    async (event: React.DragEvent<HTMLLabelElement>) => {
      event.preventDefault();
      event.stopPropagation();

      const files = event.dataTransfer.files;
      if (files && files.length > 0) {
        const file = files[0];
        if (file.type.startsWith("image/")) {
          setIsUploading(true);

          // Show preview immediately
          const reader = new FileReader();
          reader.onloadend = () => {
            setImage(reader.result as string);
          };
          reader.readAsDataURL(file);

          try {
            // Upload to Supabase
            const bucketName = "fluencermedia";
            const imageUrl = await uploadFileToSupabase(bucketName, file);

            if (imageUrl && onImageUpload) {
              onImageUpload(imageUrl);
              toast.success("Image uploaded successfully!");
            } else if (!imageUrl) {
              toast.error("Failed to upload image");
              setImage(null);
            }
          } catch (error) {
            console.error("Error uploading image:", error);
            toast.error("Failed to upload image");
            setImage(null);
          } finally {
            setIsUploading(false);
          }
        }
      }
    },
    [onImageUpload]
  );

  const handleDragOver = useCallback(
    (event: React.DragEvent<HTMLLabelElement>) => {
      event.preventDefault();
      event.stopPropagation();
    },
    []
  );

  return (
    <div
      className={`w-5/6 rounded-lg bg-inherit text-white border border-dashed border-[#302d56] ${
        image ? "p-0" : "p-10 py-20"
      }`}
    >
      <label
        htmlFor="image-upload"
        className={`cursor-pointer flex flex-col items-center justify-center gap-2 p-6 ${
          image ? "pointer-events-none cursor-not-allowed" : ""
        } ${isUploading ? "opacity-50" : ""}`}
        ref={dragAreaRef}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        {image ? (
          <div className="relative w-full h-56 md:h-96 aspect-square">
            <Image
              src={image}
              alt="Uploaded"
              fill
              className="w-full h-full object-cover rounded-lg"
            />
            <button
              onClick={removeImage}
              className="absolute top-2 right-2 bg-red-600 p-1 rounded-full text-white"
            >
              <FaTimes size={16} className="pointer-events-auto" />
            </button>
          </div>
        ) : (
          <>
            <IoImagesOutline size={32} className="text-[#45424d]" />
            <p className="text-sm text-[#45424d]">
              {isUploading ? "Uploading..." : "Click or drag an image here"}
            </p>
            <p className="text-xs text-white">
              Maximum file size is 100MB. Supports JPEG, PNG and HEIC formats{" "}
            </p>
          </>
        )}
      </label>
      <input
        type="file"
        id="image-upload"
        accept="image/*"
        className="hidden"
        onChange={handleImageChange}
        disabled={isUploading}
      />
    </div>
  );
};

export default ImageUpload;
