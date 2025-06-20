import React, { useState, useEffect } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import AvatarImage from "../RealisticAvatarComponents/AvatarImage";

interface PreviewModalProps {
  images: string[];
  open: boolean;
  onClose: () => void;
  onConfirm: (url: string) => void;
}

export default function PreviewModal({
  images,
  open,
  onClose,
  onConfirm,
}: PreviewModalProps) {
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    if (open) setSelected(images[0] ?? null);
  }, [images, open]);

  return (
    <AlertDialog open={open} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent className="bg-gradient-to-br from-slate-800 to-[#111215] text-white max-w-4xl">
        <AlertDialogHeader>
          <div className="flex justify-between items-center">
            <AlertDialogTitle>Select Your Favorite Image</AlertDialogTitle>
          </div>
        </AlertDialogHeader>
        <div className="flex gap-4 p-4">
          {/* Large preview area */}
          <div className="w-1/2 h-80 border border-brand-border rounded-lg overflow-hidden relative">
            {selected ? (
              <AvatarImage
                src={selected}
                alt="Selected preview"
                id="preview-large"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-sm text-gray-500">
                No image selected
              </div>
            )}
          </div>
          {/* Thumbnails grid */}
          <div className="w-1/2 grid grid-cols-2 gap-2">
            {images.map((url) => (
              <div
                key={url}
                onClick={() => setSelected(url)}
                className={`cursor-pointer border-2 rounded-lg overflow-hidden relative ${
                  selected === url ? "border-slate-600" : "border-transparent"
                }`}
              >
                <AvatarImage src={url} alt="Thumbnail" id={url} />
              </div>
            ))}
          </div>
        </div>
        <AlertDialogFooter className="flex justify-end space-x-2">
          <Button variant="destructive" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={!selected}
            onClick={() => selected && onConfirm(selected)}
          >
            Confirm Selection
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
