import React from "react";
import PreviewGalleryImage from "./PreviewGalleryImage";
import EmptyCharacter from "@/components/EmptyCharacter";

interface PreviewGalleryProps {
  items: { id: number; name: string; image_url: string }[];
  onCharacterDeleted?: () => void;
}

import { useState } from "react";
import CharacterPreviewDialog from "./CharacterPreviewDialog";

const PreviewGallery: React.FC<PreviewGalleryProps> = ({
  items,
  onCharacterDeleted,
}) => {
  const [selectedCharacter, setSelectedCharacter] = useState<{
    id: number;
    name: string;
    image_url: string;
  } | null>(null);

  const handleDelete = () => {
    setSelectedCharacter(null);
    if (onCharacterDeleted) {
      onCharacterDeleted();
    }
  };

  return (
    <div className="text-white md:w-3/5 w-full max-h-[100vh] h-fit overflow-y-scroll overflow-x-hidden hide-scrollbar shadow-lg bg-transparent p-5 border border-brand-border rounded-2xl">
      {items.length ? (
        <div className="grid grid-cols-2 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col cursor-pointer"
              onClick={() => setSelectedCharacter(item)}
            >
              <div className="relative rounded-lg overflow-hidden bg-brand-input-background w-full flex items-center justify-center aspect-square max-h-80">
                <PreviewGalleryImage
                  src={item.image_url}
                  alt={item.name}
                  id={`preview-${item.id}`}
                  className="w-full h-full object-contain max-h-80"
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
      <CharacterPreviewDialog
        character={selectedCharacter}
        setCharacter={setSelectedCharacter}
        onDelete={handleDelete}
      />
    </div>
  );
};

export default PreviewGallery;
