import React, { useState } from "react";
import Image from "next/image";
import { FaX, FaDownload, FaEye } from "react-icons/fa6";

interface PreviewGalleryProps {
  imageUrls: string[];
}

const PreviewGallery: React.FC<PreviewGalleryProps> = ({ imageUrls }) => {
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  return (
    <div className="text-white md:w-3/5 w-full bg-transparent p-5 border border-brand-border rounded-2xl">
      {imageUrls.length ? (
        <div className="grid grid-cols-2 gap-4">
          {imageUrls.map((url, idx) => (
            <div
              key={idx}
              className="relative cursor-pointer group"
              onClick={() => setLightboxUrl(url)}
            >
              <Image
                src={url}
                alt={`Preview ${idx}`}
                width={300}
                height={300}
                className="w-full rounded-lg"
              />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg">
                <FaEye className="text-white text-3xl" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center text-slate-400">No previews yet</div>
      )}

      {lightboxUrl && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="relative">
            <Image
              src={lightboxUrl}
              alt="Lightbox Preview"
              width={600}
              height={600}
              className="rounded-xl"
            />
            <button
              onClick={() => setLightboxUrl(null)}
              className="absolute top-2 right-2 text-white bg-black/50 p-1 rounded-full"
            >
              <FaX size={24} />
            </button>
            <a
              href={lightboxUrl}
              download
              className="absolute bottom-2 right-2 text-white bg-black/50 p-1 rounded-full"
            >
              <FaDownload size={24} />
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

export default PreviewGallery;
