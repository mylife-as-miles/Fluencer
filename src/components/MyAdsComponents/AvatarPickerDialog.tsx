"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import api from "@/lib/api";
import Cookies from "js-cookie";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { X, ImageIcon, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { EnhancedLoader } from "../LoadingAnimations";
import { EmptyState } from "../EmptyState";
import { DragDropUpload } from "../DragDropUpload";

interface Avatar {
  _id: string;
  imageUrl: string;
  videoUrl?: string;
  favorite?: boolean;
}

interface CustomAvatar {
  _id: string;
  name: string;
  video_cover: string;
  base_video?: string;
  [key: string]: any;
}

interface Character {
  id: number;
  name: string;
  image_url: string;
  created_at: string;
}

interface AvatarGroup {
  name: string;
  baseId: string;
  avatars: Avatar[];
  count: number;
}

interface AvatarPickerDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (avatarUrl: string) => void;
}

const sections = [
  { key: "realistic", label: "Default Avatar" },
  { key: "custom", label: "My Avatar" },
  { key: "character", label: "My Character" },
  { key: "upload", label: "Upload" },
];

const AvatarPickerDialog: React.FC<AvatarPickerDialogProps> = ({
                                                                 open,
                                                                 onClose,
                                                                 onConfirm,
                                                               }) => {
  const [activeSection, setActiveSection] = useState("realistic");
  const [avatars, setAvatars] = useState<Avatar[]>([]);
  const [customAvatars, setCustomAvatars] = useState<CustomAvatar[]>([]);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [avatarGroups, setAvatarGroups] = useState<AvatarGroup[]>([]);
  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showStylePopup, setShowStylePopup] = useState(false);
  const [currentGroup, setCurrentGroup] = useState<AvatarGroup | null>(null);

  // Upload state
  const [uploading, setUploading] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  // Process avatars into groups
  const processAvatars = useCallback((avatars: Avatar[]) => {
    const groups: Record<string, AvatarGroup> = {};

    avatars.forEach((avatar) => {
      const baseNameMatch = avatar._id.match(/^([a-zA-Z]+)(-\d+)?$/);
      const baseName = baseNameMatch ? baseNameMatch[1] : avatar._id;
      const baseId = baseName.toLowerCase();

      if (!groups[baseId]) {
        groups[baseId] = {
          name: baseName,
          baseId,
          avatars: [],
          count: 0,
        };
      }

      groups[baseId].avatars.push(avatar);
      groups[baseId].count++;
    });

    return Object.values(groups).sort((a, b) => a.name.localeCompare(b.name));
  }, []);

  // File upload handler using uploadToCloudinary
  const handleFileUpload = async (file: File) => {
    setUploading(true);
    try {
      // Create a FileList from the single file to match the uploadToCloudinary signature
      const dt = new DataTransfer();
      dt.items.add(file);
      const fileList = dt.files;

      const urls: string[] = await uploadToCloudinary(fileList);
      if (urls.length === 0) {
        toast.error("Avatar upload failed");
        return;
      }

      setUploadedImage(urls[0]);
      setSelectedAvatar(urls[0]);
      toast.success("Avatar uploaded successfully!");
    } catch (err: unknown) {
      toast.error("Avatar upload failed");
      console.error("Error uploading avatar:", err);
    } finally {
      setUploading(false);
    }
  };



  const handleDeleteUpload = () => {
    setUploadedImage(null);
    setSelectedAvatar(null);
    toast.success("Avatar removed");
  };

  useEffect(() => {
    if (!open) return;

    const fetchAvatars = async () => {
      setIsLoading(true);
      const csrfToken = Cookies.get("csrf_token");

      try {
        if (activeSection === "realistic") {
          const response = await api.post(
              "/api/avatar/fetch-avatar/",
              {},
              { headers: { "X-CSRFTOKEN": csrfToken } }
          );

          if (response.data && response.data.status === 200 && Array.isArray(response.data.response)) {
            setAvatars(response.data.response);
            setAvatarGroups(processAvatars(response.data.response));
          } else {
            setAvatars([]);
            setAvatarGroups([]);
          }
        } else if (activeSection === "custom") {
          const response = await api.get(
              "/api/myavatar/list/",
              { headers: { "X-CSRFTOKEN": csrfToken } }
          );

          if (Array.isArray(response.data)) {
            setCustomAvatars(response.data);
          } else {
            setCustomAvatars([]);
          }
        } else if (activeSection === "character") {
          const response = await api.get(
              "/api/mycharacter/characters/",
              { headers: { "X-CSRFTOKEN": csrfToken } }
          );

          if (Array.isArray(response.data)) {
            setCharacters(response.data);
          } else {
            setCharacters([]);
          }
        }
      } catch (error) {
        console.error("Error fetching avatars:", error);
        if (activeSection === "realistic") {
          setAvatars([]);
          setAvatarGroups([]);
        } else if (activeSection === "custom") {
          setCustomAvatars([]);
        } else if (activeSection === "character") {
          setCharacters([]);
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchAvatars();
  }, [open, activeSection, processAvatars]);

  useEffect(() => {
    if (!open) {
      setSelectedAvatar(null);
      setIsLoading(false);
      setShowStylePopup(false);
      setCurrentGroup(null);
      setUploadedImage(null);
      setUploading(false);
    }
  }, [open]);

  const handleConfirm = () => {
    if (selectedAvatar) {
      onConfirm(selectedAvatar);
      onClose();
    }
  };

  const handleAvatarClick = (group: AvatarGroup) => {
    if (group.count > 1) {
      setCurrentGroup(group);
      setShowStylePopup(true);
    } else {
      setSelectedAvatar(group.avatars[0].imageUrl);
    }
  };

  const handleStyleSelect = (avatarUrl: string) => {
    setSelectedAvatar(avatarUrl);
    setShowStylePopup(false);
  };

  return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl w-[90vw] h-[85vh] bg-slate-900 text-white flex flex-col">
          <DialogHeader>
            <DialogTitle className="text-start">Choose an Avatar</DialogTitle>
          </DialogHeader>

          <div className="flex gap-4 mb-4">
            {sections.map((section) => (
                <motion.button
                    key={section.key}
                    className={`relative cursor-pointer pb-1 whitespace-nowrap
                after:content-[''] after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:bg-brand-accent-cyan 
                after:scale-x-0 after:origin-left after:transition-transform after:duration-300 after:ease-in-out
                hover:after:scale-x-100 
                ${activeSection === section.key
                        ? "after:scale-x-100 text-brand-accent-cyan"
                        : ""
                    }`}
                    onClick={() => setActiveSection(section.key)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                >
                  {section.label}
                </motion.button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto scroll-smooth overscroll-contain will-change-transform transform-gpu hide-scrollbar [scrollbar-gutter:stable] [backface-visibility:hidden] [perspective:1000px]">
            <AnimatePresence mode="wait">
              {activeSection === "realistic" ? (
                  <motion.div
                      key="realistic"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                  >
                    {isLoading ? (
                        <div className="flex flex-col justify-center items-center h-full py-16">
                          <EnhancedLoader variant="pulse" size="large" />
                          <motion.div
                              className="mt-6 text-center"
                              animate={{
                                opacity: [0.5, 1, 0.5],
                              }}
                              transition={{
                                duration: 2,
                                repeat: Infinity,
                                ease: "easeInOut",
                              }}
                          >
                            <p className="text-lg text-purple-400 mb-3">Loading avatars...</p>
                            <EnhancedLoader variant="wave" />
                          </motion.div>
                        </div>
                    ) : avatarGroups.length === 0 ? (
                        <EmptyState
                            icon={ImageIcon}
                            title="No Default Avatars Found"
                            description="We couldn't find any default avatars at the moment. Please try refreshing or check back later."
                            action={
                              <motion.button
                                  className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-xl font-medium"
                                  onClick={() => window.location.reload()}
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                              >
                                Refresh
                              </motion.button>
                            }
                        />
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 pr-2">
                          {avatarGroups.map((group, index) => (
                              <motion.div
                                  key={group.baseId}
                                  className={`cursor-pointer rounded-lg overflow-hidden transition ${
                                      selectedAvatar && group.avatars.some(a => a.imageUrl === selectedAvatar)
                                          ? "ring-2 ring-brand-accent-cyan"
                                          : "hover:ring-1 hover:ring-gray-500"
                                  }`}
                                  onClick={() => handleAvatarClick(group)}
                                  whileHover={{ scale: 1.02 }}
                                  whileTap={{ scale: 0.98 }}
                                  initial={{ opacity: 0, y: 20 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: index * 0.05 }}
                              >
                                <div className="relative aspect-square group">
                                  <div className="relative w-full h-[85%] overflow-hidden">
                                    <img
                                        src={group.avatars[0].imageUrl}
                                        alt={group.name}
                                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                        loading="lazy"
                                        decoding="async"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/30 to-transparent opacity-95 transition-opacity duration-300 group-hover:opacity-100" />
                                  </div>

                                  {/* Style Indicators */}
                                  <div className="absolute bottom-7 left-2 flex space-x-1 items-center">
                                    {group.avatars.slice(0, 3).map((avatar, idx) => (
                                        <div key={idx} className="relative w-4 h-4">
                                          <img
                                              src={avatar.imageUrl}
                                              alt={`${group.name} style ${idx + 1}`}
                                              className="w-full h-full object-cover rounded-full border border-gray-300/80"
                                              loading="lazy"
                                              decoding="async"
                                          />
                                          <div className="absolute inset-0 rounded-full border border-white/10" />
                                        </div>
                                    ))}
                                    {group.count > 3 && (
                                        <div className="text-[10px] bg-slate-700/90 rounded-full px-1 flex items-center justify-center border border-gray-300/50">
                                          +{group.count - 3}
                                        </div>
                                    )}
                                    <div className="ml-5 text-[10px] text-gray-300/90">
                                      {group.count} style{group.count !== 1 ? 's' : ''}
                                    </div>
                                  </div>

                                  <div className="absolute bottom-0 left-0 right-0 px-2 pb-1">
                                    <div className="font-medium text-sm text-white mt-2 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                                      {group.name}
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                          ))}
                        </div>
                    )}
                  </motion.div>
              ) : activeSection === "custom" ? (
                  <motion.div
                      key="custom"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                  >
                    {isLoading ? (
                        <div className="flex flex-col justify-center items-center h-full py-16">
                          <EnhancedLoader variant="pulse" size="large" />
                          <motion.div
                              className="mt-6 text-center"
                              animate={{
                                opacity: [0.5, 1, 0.5],
                              }}
                              transition={{
                                duration: 2,
                                repeat: Infinity,
                                ease: "easeInOut",
                              }}
                          >
                            <p className="text-lg text-purple-400 mb-3">Loading your avatars...</p>
                            <EnhancedLoader variant="dots" />
                          </motion.div>
                        </div>
                    ) : customAvatars.length === 0 ? (
                        <EmptyState
                            icon={ImageIcon}
                            title="No Custom Avatars Yet"
                            description="You haven't created any custom avatars yet. Create your first avatar to get started with personalized content."
                            action={
                              <motion.button
                                  className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-xl font-medium"
                                  onClick={() => setActiveSection("upload")}
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                              >
                                Upload Avatar
                              </motion.button>
                            }
                        />
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 pr-2">
                          {customAvatars.map((avatar, index) => (
                              <motion.div
                                  key={avatar._id}
                                  className={`cursor-pointer rounded-lg overflow-hidden transition ${
                                      selectedAvatar === avatar.video_cover
                                          ? "ring-2 ring-brand-accent-cyan"
                                          : "hover:ring-1 hover:ring-gray-500"
                                  }`}
                                  onClick={() => setSelectedAvatar(avatar.video_cover)}
                                  whileHover={{ scale: 1.02 }}
                                  whileTap={{ scale: 0.98 }}
                                  initial={{ opacity: 0, y: 20 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: index * 0.1 }}
                              >
                                <div className="relative aspect-square">
                                  <img
                                      src={avatar.video_cover}
                                      alt={avatar.name}
                                      className="w-full h-full object-cover"
                                      loading="lazy"
                                      decoding="async"
                                  />
                                  <div className="absolute bottom-0 left-0 right-0 px-2 py-1 bg-black/60">
                                    <div className="font-medium text-white truncate">
                                      {avatar.name}
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                          ))}
                        </div>
                    )}
                  </motion.div>
              ) : activeSection === "character" ? (
                  <motion.div
                      key="character"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                  >
                    {isLoading ? (
                        <div className="flex flex-col justify-center items-center h-full py-16">
                          <EnhancedLoader variant="pulse" size="large" />
                          <motion.div
                              className="mt-6 text-center"
                              animate={{
                                opacity: [0.5, 1, 0.5],
                              }}
                              transition={{
                                duration: 2,
                                repeat: Infinity,
                                ease: "easeInOut",
                              }}
                          >
                            <p className="text-lg text-purple-400 mb-3">Loading characters...</p>
                            <EnhancedLoader variant="wave" />
                          </motion.div>
                        </div>
                    ) : characters.length === 0 ? (
                        <EmptyState
                            icon={AlertCircle}
                            title="No Characters Found"
                            description="You don't have any characters created yet. Characters allow you to create unique personas for your content."
                        />
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 pr-2">
                          {characters.map((character, index) => (
                              <motion.div
                                  key={character.id}
                                  className={`cursor-pointer rounded-lg overflow-hidden transition ${
                                      selectedAvatar === character.image_url
                                          ? "ring-2 ring-brand-accent-cyan"
                                          : "hover:ring-1 hover:ring-gray-500"
                                  }`}
                                  onClick={() => setSelectedAvatar(character.image_url)}
                                  whileHover={{ scale: 1.02 }}
                                  whileTap={{ scale: 0.98 }}
                                  initial={{ opacity: 0, y: 20 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: index * 0.1 }}
                              >
                                <div className="relative aspect-square">
                                  <img
                                      src={character.image_url}
                                      alt={character.name}
                                      className="w-full h-full object-cover"
                                  />
                                  <div className="absolute bottom-0 left-0 right-0 px-2 py-1 bg-black/60">
                                    <div className="font-medium text-white truncate">
                                      {character.name}
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                          ))}
                        </div>
                    )}
                  </motion.div>
              ) : activeSection === "upload" ? (
                  <motion.div
                      key="upload"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                  >
                    <DragDropUpload
                        onFileSelect={handleFileUpload}
                        uploading={uploading}
                        uploadedImage={uploadedImage}
                        onDelete={handleDeleteUpload}
                    />
                  </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          <DialogFooter className="flex flex-row justify-center gap-2 pt-4">
            <Button className="bg-slate-900 rounded-xl" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
                className="bg-brand-accent-cyan rounded-xl"
                variant="default"
                onClick={handleConfirm}
                disabled={!selectedAvatar || isLoading}
            >
              Confirm
            </Button>
          </DialogFooter>

          {/* Style Selection Popup */}
          <AnimatePresence>
            {showStylePopup && currentGroup && (
                <motion.div
                    className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                >
                  <motion.div
                      className="bg-slate-800 rounded-lg p-6 max-w-md w-full max-h-[80vh] overflow-y-auto"
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.9, opacity: 0 }}
                  >
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-medium">{currentGroup.name} Styles</h3>
                      <button
                          onClick={() => setShowStylePopup(false)}
                          className="text-gray-400 hover:text-white"
                      >
                        <X className="w-6 h-6" />
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      {currentGroup.avatars.map((avatar, idx) => (
                          <motion.div
                              key={idx}
                              className={`cursor-pointer rounded-lg border-2 overflow-hidden transition ${
                                  selectedAvatar === avatar.imageUrl
                                      ? "ring-2 ring-brand-accent-cyan"
                                      : "hover:ring-1 hover:ring-gray-400"
                              }`}
                              onClick={() => handleStyleSelect(avatar.imageUrl)}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: idx * 0.1 }}
                          >
                            <div className="aspect-square">
                              <img
                                  src={avatar.imageUrl}
                                  alt={`Style ${idx + 1}`}
                                  className="w-full h-full object-cover"
                                  loading="lazy"
                              />
                            </div>
                            <div className="p-2 text-center text-sm">
                              Style {idx + 1}
                            </div>
                          </motion.div>
                      ))}
                    </div>
                  </motion.div>
                </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>
  );
};

export default AvatarPickerDialog;
