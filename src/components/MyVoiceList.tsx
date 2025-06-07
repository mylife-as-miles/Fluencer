import { useEffect, useState } from "react";
import { FiPlus, FiTrash2, FiPlay, FiPause } from "react-icons/fi";
import { useVoiceStore, Voice } from "@/lib/voiceStore";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/alert-dialog";

const MyVoiceList = () => {
  const { voices, isLoadingVoices, fetchVoices, toggleShowForm, deleteVoice } =
    useVoiceStore();
  const [voiceToDelete, setVoiceToDelete] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [playingAudio, setPlayingAudio] = useState<{
    voiceId: string;
    audioUrl: string;
    audioElement: HTMLAudioElement | null;
  } | null>(null);

  useEffect(() => {
    fetchVoices();
  }, [fetchVoices]);

  const handleDeleteClick = (_id: string) => {
    setVoiceToDelete(_id);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (voiceToDelete) {
      await deleteVoice(voiceToDelete);
      setIsDeleteDialogOpen(false);
      setVoiceToDelete(null);
    }
  };

  const handlePlayAudio = (_id: string, audioUrl: string) => {
    // Stop currently playing audio if any
    if (playingAudio && playingAudio.audioElement) {
      playingAudio.audioElement.pause();
      playingAudio.audioElement.currentTime = 0;
    }

    // If clicking the same audio that's already playing, stop it
    if (
      playingAudio &&
      playingAudio.voiceId === _id &&
      playingAudio.audioUrl === audioUrl
    ) {
      setPlayingAudio(null);
      return;
    }

    // Create a new audio element for the clicked audio
    const audioElement = new Audio(audioUrl);
    audioElement.addEventListener("ended", () => {
      setPlayingAudio(null);
    });
    audioElement.play();

    // Update state with the new playing audio
    setPlayingAudio({
      voiceId: _id,
      audioUrl,
      audioElement,
    });
  };

  // Helper function for date formatting
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString; // Return raw input if invalid
    return date.toLocaleString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (isLoadingVoices) {
    return (
      <div className="bg-dark-gradient rounded-lg p-8 space-y-6 border border-blue-950/80">
        <h2 className="text-2xl font-bold text-white">My Voices</h2>
        <div className="flex items-center justify-center h-40">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-brand-accent-cyan"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-dark-gradient rounded-lg p-8 space-y-6 border border-blue-950/80">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-white">My Voices</h2>
        <button
          onClick={toggleShowForm}
          className="bg-brand-button-end text-white p-2 rounded-full hover:bg-brand-button-end/90"
          title="Add new voice"
        >
          <FiPlus className="h-5 w-5" />
        </button>
      </div>

      {voices.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-400">
            You haven&apos;t created any voice clones yet.
          </p>
          <button
            onClick={toggleShowForm}
            className="mt-4 bg-brand-accent-cyan text-white px-4 py-2 rounded-lg font-semibold hover:bg-brand-accent-cyan/90"
          >
            Create Voice Clone
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {voices.map((voice: Voice) => (
            <div
              key={voice._id}
              className="border border-brand-border rounded-lg p-4 transition-colors hover:bg-blue-950/20"
            >
              <div className="flex flex-col md:flex-row md:justify-between">
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-white">
                      {voice.name}
                    </h3>
                    <div className="flex items-center gap-3 self-end flex-shrink-0">
                      <span
                        className={`px-2 py-1 text-xs rounded ${
                          voice.current_status === "completed"
                            ? "bg-green-500/20 text-green-300"
                            : voice.current_status === "failed"
                            ? "bg-red-500/20 text-red-300"
                            : "bg-yellow-500/20 text-yellow-300"
                        }`}
                      >
                        {voice.current_status === "completed"
                          ? "Ready"
                          : voice.current_status === "failed"
                          ? "Failed"
                          : "Processing"}
                      </span>
                      <button
                        onClick={() => handleDeleteClick(voice._id)}
                        className="text-gray-400 hover:text-red-400 transition-colors p-1.5 rounded-full hover:bg-red-500/10"
                        title="Delete voice"
                      >
                        <FiTrash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  {/* Audio samples section with purple icon buttons */}
                  <div className="flex justify-between items-center md:pr-3">
                    <div className="mt-3">
                      <h4 className="sr-only">Audio samples</h4>
                      <div className="flex flex-wrap gap-2">
                        {voice.voice_urls.map((url, index) => (
                          <button
                            key={url}
                            onClick={() => handlePlayAudio(voice._id, url)}
                            className="bg-purple-600 hover:bg-purple-700 text-white rounded-full p-2 shadow-md"
                            title={`Sample ${index + 1}`}
                          >
                            {playingAudio &&
                            playingAudio.voiceId === voice._id &&
                            playingAudio.audioUrl === url ? (
                              <FiPause className="h-6 w-6" />
                            ) : (
                              <FiPlay className="h-6 w-6" />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="mt-0 text-sm text-gray-400 space-y-1 text-right">
                      <p className="capitalize">Gender: {voice.gender}</p>
                      <p title="Created At">{formatDate(voice.createdAt)}</p>
                    </div>{" "}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent className="bg-gray-900 border border-gray-800">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">
              Delete Voice Clone
            </AlertDialogTitle>
            <AlertDialogDescription className="text-gray-400">
              Are you sure you want to delete this voice clone? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-transparent text-white border border-gray-700 hover:bg-gray-800 hover:text-white">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 text-white hover:bg-red-700"
              onClick={handleDeleteConfirm}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default MyVoiceList;
