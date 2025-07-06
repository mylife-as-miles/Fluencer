import React from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { FaX } from "react-icons/fa6";
import { toast } from "sonner";
import api from "@/lib/api";
import Image from "next/image";

interface CharacterPreviewDialogProps {
  character: { id: number; name: string; image_url: string } | null;
  setCharacter: (
    character: { id: number; name: string; image_url: string } | null
  ) => void;
  onDelete: (id: number) => void;
}

const CharacterPreviewDialog: React.FC<CharacterPreviewDialogProps> = ({
  character,
  setCharacter,
  onDelete,
}) => {
  const [deleting, setDeleting] = React.useState(false);

  const handleDelete = async (id: number) => {
    if (!id) return;
    setDeleting(true);
    try {
      const resp = await api.delete(`/api/mycharacter/characters/${id}/`);
      if (resp.status === 204) {
        toast.success("Character deleted successfully.");
        setCharacter(null);
        onDelete(id);
      } else {
        toast.error("Failed to delete character.");
      }
    } catch (error) {
      // error is unknown type
      const err = error as { response?: { data?: { error?: string } } };
      if (err.response && err.response.data && err.response.data.error) {
        toast.error(err.response.data.error);
      } else {
        toast.error("Failed to delete character.");
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AlertDialog open={!!character} onOpenChange={() => setCharacter(null)}>
      <AlertDialogContent className="bg-gradient-to-br from-slate-800 to-[rgb(17,18,21)] via-[#111215] text-white h-fit w-full max-w-md max-h-screen overflow-y-scroll">
        <AlertDialogHeader>
          <span className="flex justify-between items-center">
            <AlertDialogTitle>Character Preview</AlertDialogTitle>
            <AlertDialogCancel className="text-white/50 hover:bg-white/10 hover:text-white rounded-full md:text-2xl bg-transparent w-fit border-none mt-0">
              <FaX />
            </AlertDialogCancel>
          </span>
          <AlertDialogDescription>
            {/* Avoid div inside p for hydration error: use fragment */}
            {character && (
              <>
                <span className="relative w-full h-fit flex flex-col items-center">
                  <Image
                    src={character.image_url}
                    alt={character.name}
                    width={320}
                    height={320}
                    className="rounded-lg max-w-full max-h-80 object-contain border border-brand-border"
                  />
                </span>
                <span className="mt-2 text-center text-lg text-brand-text-primary block w-full">
                  {character.name}
                </span>
              </>
            )}
          </AlertDialogDescription>
          <AlertDialogFooter className="flex w-full items-center justify-end gap-2 mt-4">
            {character && (
              <button
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg disabled:opacity-60"
                onClick={() => handleDelete(character.id)}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            )}
          </AlertDialogFooter>
        </AlertDialogHeader>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default CharacterPreviewDialog;
