// src/components/BackgroundSettingsDialog.tsx
"use client";
import React, { useRef, useEffect, useState, ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { HexColorPicker } from "react-colorful";
import { useBackgroundStore, BackgroundType } from "@/lib/backgroundStore";
import { IoColorPalette } from "react-icons/io5";
import { Loader, PlusIcon, Trash2, Pencil } from "lucide-react";
import api from "@/lib/api";
import Cookies from "js-cookie";
import { toast } from "sonner";
import Image from "next/image";
import { uploadToCloudinary } from "@/lib/cloudinary";

// --- Types ---
type GradientTemplate = {
  type: "gradient";
  value: [string, string];
  label: string;
};
type SolidTemplate = {
  type: "solid";
  value: string;
  label: string;
};
type DefaultTemplate = SolidTemplate | GradientTemplate;

type ApiImage = {
  _id: string;
  type: "custom" | "default";
  url: string;
  createdAt: string;
};

type ApiResponse = {
  status: boolean;
  statusCode: number;
  message: string;
  data: {
    images: ApiImage[];
  };
};

const DEFAULT_TEMPLATES: DefaultTemplate[] = [
  { type: "solid", value: "#000000", label: "Black" },
  { type: "solid", value: "#ffffff", label: "White" },
  { type: "solid", value: "#3b82f6", label: "Blue" },
  { type: "solid", value: "#10b981", label: "Green" },
  { type: "gradient", value: ["#3b82f6", "#8b5cf6"], label: "Blue-Purple" },
  { type: "gradient", value: ["#ec4899", "#f43f5e"], label: "Pink-Red" },
];

const BackgroundSettingsDialog: React.FC = (): React.ReactElement => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const {
    type,
    color,
    gradientFrom,
    gradientTo,
    gradientAngle,
    customBackgrounds,
    setType,
    setColor,
    setGradientFrom,
    setGradientTo,
    setGradientAngle,
    addCustomBackground,
    isBackgroundDialogOpen,
    toggleBackgroundDialog,
  } = useBackgroundStore();

  // --- State for fetched images ---
  const [backgroundImages, setBackgroundImages] = useState<ApiImage[]>([]);
  const [loadingImages, setLoadingImages] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // --- State for delete confirmation ---
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [backgroundToDelete, setBackgroundToDelete] = useState<ApiImage | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  // --- Fetch images from API on mount ---
  useEffect(() => {
    const fetchImages = async () => {
      // --- Begin RealisticAvatar-style error handling ---
      const csrfToken = Cookies.get("csrf_token");
      if (!csrfToken) {
        console.error("CSRF token not found in cookies.");
        toast.error("Authentication failed. Please log in.");
        setLoadingImages(false);
        return;
      }
      setLoadingImages(true);
      setFetchError(null);
      try {
        const res = await api.post<ApiResponse>(
          "/api/v1/custom_back/allBackground/",
          {},
          {
            headers: {
              "X-CSRFTOKEN": csrfToken,
              accept: "application/json",
            },
          }
        );
        if (
          res.data &&
          res.data.status === true &&
          Array.isArray(res.data.data.images)
        ) {
          setBackgroundImages(res.data.data.images);
        } else {
          console.error(
            "Background images data is not in the expected format:",
            res.data
          );
          const errorMsg =
            typeof res.data === "object" &&
            res.data !== null &&
            "message" in res.data
              ? String(res.data.message)
              : "Error fetching background images (unexpected format)";
          toast.error(errorMsg);
          setFetchError(errorMsg);
        }
      } catch (error) {
        console.error("Error fetching background images:", error);
        toast.error("Error fetching background images");
        setFetchError("Error fetching background images");
      } finally {
        setLoadingImages(false);
      }
      // --- End RealisticAvatar-style error handling ---
    };
    fetchImages();
  }, []);

  // --- File upload handler ---
  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    try {
      const urls = await uploadToCloudinary(files);
      if (urls.length === 0) {
        toast.error("Image upload failed");
        return;
      }
      const csrfToken = Cookies.get("csrf_token");
      const res = await api.post(
        "/api/v1/custom_back/create/",
        {
          type: "custom",
          url: urls[0],
        },
        {
          headers: { "X-CSRFTOKEN": csrfToken },
        }
      );
      if (res.data && res.data.data) {
        setBackgroundImages((prev) => [res.data.data, ...prev]);
        toast.success("Custom background added!");
      } else {
        toast.error(res.data?.message || "Failed to add background");
      }
    } catch (e) {
      toast.error("Error adding background");
    }
  };

  // --- Delete handler ---
  const handleDeleteBackground = async () => {
    if (!backgroundToDelete) return;
    setDeleting(true);
    try {
      const csrfToken = Cookies.get("csrf_token");
      const res = await api.delete(
        `/api/v1/custom_back/${backgroundToDelete._id}/delete/`,
        {
          headers: { "X-CSRFTOKEN": csrfToken },
        }
      );
      if (res.data && res.data.status) {
        setBackgroundImages((prev) =>
          prev.filter((img) => img._id !== backgroundToDelete._id)
        );
        toast.success("Background deleted!");
      } else {
        toast.error(res.data?.message || "Failed to delete background");
      }
    } catch (e) {
      toast.error("Error deleting background");
    } finally {
      setDeleting(false);
      setDeleteDialogOpen(false);
      setBackgroundToDelete(null);
    }
  };

  // --- Render content by type ---
  const renderContent = (): React.ReactElement | null => {
    switch (type) {
      case "solid":
        return (
          <div className="space-y-4">
            <Label>Select Color</Label>
            <div className="flex gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <div className="h-10 w-10 rounded-md cursor-pointer border-2 border-dashed border-muted-foreground flex items-center justify-center">
                    <IoColorPalette />
                  </div>
                </PopoverTrigger>
                <PopoverContent className="w-full bg-background border-border">
                  <HexColorPicker color={color} onChange={setColor} />
                  <Input
                    value={color}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setColor(e.target.value)
                    }
                    className="mt-2"
                  />
                </PopoverContent>
              </Popover>
              {DEFAULT_TEMPLATES.filter((t) => t.type === "solid").map(
                (template) => (
                  <div
                    key={template.label}
                    className="h-10 w-10 rounded-md cursor-pointer border border-border"
                    style={{ backgroundColor: template.value }}
                    onClick={() => setColor(template.value)}
                  />
                )
              )}
            </div>
          </div>
        );
      case "gradient":
        return (
          <div className="space-y-4">
            <Label>Select Gradient</Label>
            <div className="flex gap-2 mb-4">
              {DEFAULT_TEMPLATES.filter(
                (t): t is GradientTemplate => t.type === "gradient"
              ).map((template) => (
                <div
                  key={template.label}
                  className="h-16 w-16 rounded-md cursor-pointer"
                  style={{
                    background: `linear-gradient(90deg, ${template.value[0]}, ${template.value[1]})`,
                  }}
                  onClick={() => {
                    setGradientFrom(template.value[0]);
                    setGradientTo(template.value[1]);
                  }}
                />
              ))}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>From Color</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <div
                      className="w-full h-10 rounded-md border border-border cursor-pointer"
                      style={{ backgroundColor: gradientFrom }}
                    />
                  </PopoverTrigger>
                  <PopoverContent className="w-full bg-background border-border">
                    <HexColorPicker
                      color={gradientFrom}
                      onChange={setGradientFrom}
                    />
                    <Input
                      value={gradientFrom}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setGradientFrom(e.target.value)
                      }
                      className="mt-2"
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label>To Color</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <div
                      className="w-full h-10 rounded-md border border-border cursor-pointer"
                      style={{ backgroundColor: gradientTo }}
                    />
                  </PopoverTrigger>
                  <PopoverContent className="w-full bg-background border-border">
                    <HexColorPicker
                      color={gradientTo}
                      onChange={setGradientTo}
                    />
                    <Input
                      value={gradientTo}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setGradientTo(e.target.value)
                      }
                      className="mt-2"
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Angle: {gradientAngle}°</Label>
              <Slider
                min={0}
                max={360}
                step={1}
                value={[gradientAngle]}
                onValueChange={([value]: number[]) => setGradientAngle(value)}
              />
            </div>
          </div>
        );
      case "image":
      case "video":
        return (
          <div className="space-y-4">
            <Label>Select {type === "image" ? "Image" : "Video"}</Label>
            <div className="grid grid-cols-4 gap-2">
              <div
                className="aspect-video rounded-md border-2 border-dashed border-muted-foreground flex items-center justify-center cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="flex flex-col items-center">
                  <PlusIcon className="w-6 h-6" />
                  <p className="text-xs text-muted-foreground">
                    Upload a photo/video
                  </p>
                </div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept={type === "image" ? "image/*" : "video/*"}
                  className="hidden"
                />
              </div>
              {/* Show loading/error states */}
              {loadingImages && (
                <div className="col-span-3 flex items-center justify-center">
                  <Loader className="animate-spin size-6" />
                </div>
              )}
              {fetchError && (
                <div className="col-span-3 text-red-500">{fetchError}</div>
              )}
              {/* Render custom backgrounds with hover actions */}
              {backgroundImages
                .filter((img) => img.type === "custom")
                .map((img) => (
                  <div
                    key={img._id}
                    className="aspect-video rounded-md cursor-pointer overflow-hidden relative group"
                  >
                    <Image
                      src={img.url}
                      alt={img._id}
                      width={200}
                      height={200}
                      className="w-full h-full object-cover"
                      unoptimized
                    />
                    {/* Action icons on hover */}
                    <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                      <button
                        type="button"
                        title="Edit this background"
                        className="bg-blue-600 text-white rounded-full p-1 hover:bg-blue-700"
                        // onClick={handleEdit} // Implement edit logic if needed
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        title="Delete this background"
                        className="bg-red-600 text-white rounded-full p-1 hover:bg-red-700"
                        onClick={() => {
                          setBackgroundToDelete(img);
                          setDeleteDialogOpen(true);
                        }}
                        aria-label="Delete background"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    {/* Badge */}
                    <span className="absolute bottom-2 left-2 bg-blue-600 text-xs text-white px-2 py-0.5 rounded">
                      Custom
                    </span>
                  </div>
                ))}
              {/* Render default backgrounds */}
              {backgroundImages
                .filter((img) => img.type === "default")
                .map((img) => (
                  <div
                    key={img._id}
                    className="aspect-video rounded-md cursor-pointer overflow-hidden relative"
                  >
                    <Image
                      src={img.url}
                      alt={img._id}
                      width={200}
                      height={200}
                      className="w-full h-full object-cover"
                      unoptimized
                    />
                    <span className="absolute bottom-2 left-2 bg-gray-700 text-xs text-white px-2 py-0.5 rounded">
                      Default
                    </span>
                  </div>
                ))}
              {customBackgrounds.map((url: string, index: number) => (
                <div
                  key={index}
                  className="aspect-video rounded-md cursor-pointer overflow-hidden relative group"
                >
                  <Image
                    src={url}
                    alt={`Custom ${index}`}
                    width={200}
                    height={150}
                    className="w-full h-full object-cover"
                    unoptimized
                  />
                  <span className="absolute bottom-2 left-2 bg-blue-600 text-xs text-white px-2 py-0.5 rounded">
                    Custom
                  </span>
                </div>
              ))}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <Dialog open={isBackgroundDialogOpen} onOpenChange={toggleBackgroundDialog}>
      <DialogContent className="max-w-2xl bg-gradient-to-br from-slate-800 to-[rgb(17,18,21)] via-[#111215] text-white border-brand-border">
        <DialogHeader>
          <DialogTitle className="text-foreground">
            Background Settings
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="space-y-2">
            <Label>Background Type </Label>
            <RadioGroup
              value={type}
              onValueChange={(value: string) =>
                setType(value as BackgroundType)
              }
              className="grid grid-cols-4 gap-2"
            >
              {["solid", "gradient", "image", "video"].map((bgType) => (
                <div key={bgType}>
                  <RadioGroupItem
                    value={bgType}
                    id={bgType}
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor={bgType}
                    className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-2 hover:bg-slate-700 peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary text-foreground text-sm"
                  >
                    <span className="capitalize text-white">{bgType}</span>
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          {renderContent()}

          <DialogFooter>
            <Button
              variant="outline"
              className="w-full bg-slate-900 hover:bg-slate-600 text-white"
              onClick={() => {
                toggleBackgroundDialog();
                setType("solid");
                setColor("#000000");
                setGradientFrom("#000000");
                setGradientTo("#ffffff");
                setGradientAngle(90);
              }}
            >
              Close
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-sm bg-slate-800 text-white">
          <DialogHeader>
            <DialogTitle>Delete Background</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            Are you sure you want to delete this background? This action cannot
            be undone.
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              className="bg-slate-900 hover:bg-slate-600 text-white"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteBackground}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
};

export default BackgroundSettingsDialog;
