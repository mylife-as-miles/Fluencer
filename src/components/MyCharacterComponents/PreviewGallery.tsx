import React from "react";
import PreviewGalleryImage from "./PreviewGalleryImage";
import EmptyCharacter from "@/components/EmptyCharacter";

interface PreviewGalleryProps {
  items: { id: number; name: string; image_url: string }[];
}

const PreviewGallery: React.FC<PreviewGalleryProps> = ({ items }) => {
  return (
    <div className="text-white md:w-3/5 w-full max-h-[100vh] h-fit overflow-y-scroll overflow-x-hidden hide-scrollbar shadow-lg bg-transparent p-5 border border-brand-border rounded-2xl">
      {items.length ? (
        <div className="grid grid-cols-2 gap-4">
          {items.map((item) => (
            <div key={item.id} className="flex flex-col">
              <div className="relative rounded-lg overflow-hidden bg-brand-input-background h-48 w-full">
                <PreviewGalleryImage
                  src={item.image_url}
                  alt={item.name}
                  id={`preview-${item.id}`}
                />
              </div>
              <div className="mt-2 text-center text-sm text-brand-text-primary">
                {item.name}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyCharacter />
      )}
    </div>
  );
};

export default PreviewGallery;
