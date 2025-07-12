import { useState } from "react";
import PreviewGalleryImage from "./PreviewGalleryImage";
import EmptyCharacter from "@/components/EmptyCharacter";
import { Masonry } from "masonic";
import CharacterPreviewDialog from "./CharacterPreviewDialog";

interface PreviewGalleryProps {
  items: { id: number; name: string; image_url: string }[];
  onCharacterDeleted?: () => void;
}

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

  const MasonryCard = ({
    data,
  }: {
    data: { id: number; name: string; image_url: string };
  }) => (
    <div
      className="flex flex-col cursor-pointer p-2"
      onClick={() => setSelectedCharacter(data)}
    >
      <div className="relative rounded-lg overflow-hidden bg-transparent w-full flex items-center justify-center shadow-sm">
        <PreviewGalleryImage
          src={data.image_url}
          alt={data.name}
          id={`preview-${data.id}`}
          width={250}
          height={300}
          className="w-full h-auto object-contain bg-transparent rounded-lg"
        />
      </div>
      <div className="mt-2 text-center text-sm text-brand-text-primary">
        {data.name}
      </div>
    </div>
  );

  return (
    <div className="text-white md:w-3/5 w-full max-h-[150vh] h-fit overflow-y-scroll overflow-x-hidden hide-scrollbar shadow-lg bg-transparent p-5 border border-brand-border rounded-2xl">
      {items.length ? (
        <Masonry
          items={items}
          columnGutter={8}
          columnWidth={250}
          overscanBy={5}
          render={MasonryCard}
        />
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
