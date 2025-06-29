"use client";
import React, { useEffect, useState, useCallback } from "react";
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
                <button
                    key={section.key}
                    className={`relative cursor-pointer pb-1 whitespace-nowrap
                after:content-[''] after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:bg-brand-accent-cyan 
                after:scale-x-0 after:origin-left after:transition-transform after:duration-300 after:ease-in-out
                hover:after:scale-x-100 
                ${
                        activeSection === section.key
                            ? "after:scale-x-100 text-brand-accent-cyan"
                            : ""
                    }
              `}
                    onClick={() => setActiveSection(section.key)}
                >
                  {section.label}
                </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto scroll-smooth overscroll-contain will-change-transform transform-gpu [scrollbar-gutter:stable] [backface-visibility:hidden] [perspective:1000px]">
            {activeSection === "realistic" ? (
                isLoading ? (
                    <div className="flex justify-center items-center h-full">
                      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-accent-cyan"></div>
                    </div>
                ) : avatarGroups.length === 0 ? (
                    <div className="text-center text-gray-400 py-8">
                      No avatars found.
                    </div>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 pr-2">
                      {avatarGroups.map((group) => (
                          <div
                              key={group.baseId}
                              className={`cursor-pointer rounded-lg overflow-hidden transition ${
                                  selectedAvatar && group.avatars.some(a => a.imageUrl === selectedAvatar)
                                      ? "ring-2 ring-brand-accent-cyan"
                                      : "hover:ring-1 hover:ring-gray-500"
                              }`}
                              onClick={() => handleAvatarClick(group)}
                          >
                            <div className="relative aspect-square group">
                              {/* Main Image with Enhanced Gradient */}
                              <div className="relative w-full h-[85%] overflow-hidden">
                                <img
                                    src={group.avatars[0].imageUrl}
                                    alt={group.name}
                                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                    loading="lazy"
                                    decoding="async"
                                />
                                {/* Enhanced Gradient Overlay */}
                                <div className="absolute inset-0
                    bg-gradient-to-t from-black/65 via-black/30 to-transparent
                    opacity-95 transition-opacity duration-300 group-hover:opacity-100" />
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
                                      {/* Mini gradient for thumbnails */}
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

                              {/* Name with Text Shadow */}
                              <div className="absolute bottom-0 left-0 right-0 px-2 pb-1">
                                <div className="font-medium text-sm text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                                  {group.name}
                                </div>
                              </div>
                            </div>
                          </div>
                      ))}
                    </div>
                )
            ) : activeSection === "custom" ? (
                isLoading ? (
                    <div className="flex justify-center items-center h-full">
                      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-accent-cyan"></div>
                    </div>
                ) : customAvatars.length === 0 ? (
                    <div className="text-center text-gray-400 py-8">
                      No custom avatars found.
                    </div>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 pr-2">
                      {customAvatars.map((avatar) => (
                          <div
                              key={avatar._id}
                              className={`cursor-pointer rounded-lg overflow-hidden transition ${
                                  selectedAvatar === avatar.video_cover
                                      ? "ring-2 ring-brand-accent-cyan"
                                      : "hover:ring-1 hover:ring-gray-500"
                              }`}
                              onClick={() => setSelectedAvatar(avatar.video_cover)}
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
                          </div>
                      ))}
                    </div>
                )
            ) : activeSection === "character" ? (
                isLoading ? (
                    <div className="flex justify-center items-center h-full">
                      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-accent-cyan"></div>
                    </div>
                ) : characters.length === 0 ? (
                    <div className="text-center text-gray-400 py-8">
                      No characters found.
                    </div>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 pr-2">
                      {characters.map((character) => (
                          <div
                              key={character.id}
                              className={`cursor-pointer rounded-lg overflow-hidden transition ${
                                  selectedAvatar === character.image_url
                                      ? "ring-2 ring-brand-accent-cyan"
                                      : "hover:ring-1 hover:ring-gray-500"
                              }`}
                              onClick={() => setSelectedAvatar(character.image_url)}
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
                          </div>
                      ))}
                    </div>
                )
            ) : activeSection === "upload" ? (
                <div className="flex flex-col items-center justify-center h-full">
                  <div className="border-2 border-dashed border-gray-600 rounded-lg p-8 text-center w-full max-w-md">
                    <div className="mb-4 text-gray-400">
                      Upload your custom avatar
                    </div>
                    <Button className="bg-brand-accent-cyan rounded-xl">
                      Select File
                    </Button>
                    <div className="mt-2 text-xs text-gray-500">
                      Supported formats: JPG, PNG, GIF
                    </div>
                  </div>
                </div>
            ) : null}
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
          {showStylePopup && currentGroup && (
              <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
                <div className="bg-slate-800 rounded-lg p-6 max-w-md w-full max-h-[80vh] overflow-y-auto">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-medium">{currentGroup.name} Styles</h3>
                    <button
                        onClick={() => setShowStylePopup(false)}
                        className="text-gray-400 hover:text-white"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    {currentGroup.avatars.map((avatar, idx) => (
                        <div
                            key={idx}
                            className={`cursor-pointer rounded-lg border-2 overflow-hidden transition ${
                                selectedAvatar === avatar.imageUrl
                                    ? "ring-2 ring-brand-accent-cyan"
                                    : "hover:ring-1 hover:ring-gray-400"
                            }`}
                            onClick={() => handleStyleSelect(avatar.imageUrl)}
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
                        </div>
                    ))}
                  </div>
                </div>
              </div>
          )}
        </DialogContent>
      </Dialog>
  );
};

export default AvatarPickerDialog;