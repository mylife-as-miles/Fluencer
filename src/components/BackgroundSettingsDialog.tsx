// src/components/BackgroundSettingsDialog.tsx
"use client";
import { useRef } from "react";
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
import { PlusIcon } from "lucide-react";

// Default templates
const DEFAULT_TEMPLATES = [
  // Solid colors
  { type: "solid", value: "#000000", label: "Black" },
  { type: "solid", value: "#ffffff", label: "White" },
  { type: "solid", value: "#3b82f6", label: "Blue" },
  { type: "solid", value: "#10b981", label: "Green" },

  // Gradients
  { type: "gradient", value: ["#3b82f6", "#8b5cf6"], label: "Blue-Purple" },
  { type: "gradient", value: ["#ec4899", "#f43f5e"], label: "Pink-Red" },

  // Default images (use your actual image paths)
  {
    type: "image",
    value:
      "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?q=80&w=2076&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    label: "Office",
  },
  {
    type: "image",
    value:
      "https://plus.unsplash.com/premium_photo-1661765778256-169bf5e561a6?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    label: "Interior",
  },
  {
    type: "image",
    value:
      "https://images.unsplash.com/photo-1526057565006-20beab8dd2ed?q=80&w=1587&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    label: "Interior2",
  },
  {
    type: "image",
    value:
      "https://images.unsplash.com/photo-1595846265893-f433f6cca81d?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    label: "Office2",
  },
];

export default function BackgroundSettingsDialog() {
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

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      addCustomBackground(url);
    }
  };

  const renderContent = () => {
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
                    onChange={(e) => setColor(e.target.value)}
                    className="mt-2"
                  />
                </PopoverContent>
              </Popover>
              {DEFAULT_TEMPLATES.filter((t) => t.type === "solid").map(
                (template) => (
                  <div
                    key={template.label}
                    className="h-10 w-10 rounded-md cursor-pointer border border-border"
                    style={{ backgroundColor: template.value as string }}
                    onClick={() => setColor(template.value as string)}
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
              {DEFAULT_TEMPLATES.filter((t) => t.type === "gradient").map(
                (template) => (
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
                )
              )}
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
                      onChange={(e) => setGradientFrom(e.target.value)}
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
                      onChange={(e) => setGradientTo(e.target.value)}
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
                onValueChange={([value]) => setGradientAngle(value)}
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
                className="aspect-square rounded-md border-2 border-dashed border-muted-foreground flex items-center justify-center cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="flex flex-col items-center">
                  <PlusIcon className="w-6 h-6" />
                  <p className="text-xs text-muted-foreground">Upload a photo/video</p>
                </div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept={type === "image" ? "image/*" : "video/*"}
                  className="hidden"
                />
              </div>
              {DEFAULT_TEMPLATES.filter((t) => t.type === "image").map(
                (template) => (
                  <div
                    key={template.label}
                    className="aspect-square rounded-md cursor-pointer overflow-hidden"
                    onClick={() => {
                      if (type === "image") {
                        // Set as current image
                        // setCurrentImage(template.value as string);
                      }
                    }}
                  >
                    <img
                      src={
                        typeof template.value === "string" ? template.value : ""
                      }
                      alt={template.label}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )
              )}
              {customBackgrounds.map((url, index) => (
                <div
                  key={index}
                  className="aspect-square rounded-md cursor-pointer overflow-hidden"
                >
                  <img
                    src={url}
                    alt={`Custom ${index}`}
                    className="w-full h-full object-cover"
                  />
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
      <DialogContent className="max-w-2xl bg-[rgb(17,18,21)] text-white border-border">
        <DialogHeader>
          <DialogTitle className="text-foreground">
            Background Settings
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="space-y-2">
            <Label>Background Type</Label>
            <RadioGroup
              value={type}
              onValueChange={(value) => setType(value as BackgroundType)}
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
                    className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-2 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary text-foreground text-sm"
                  >
                    <span className="capitalize text-white">{bgType}</span>
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          {renderContent()}
        </div>

        <DialogFooter>
          <Button
            onClick={() => toggleBackgroundDialog(false)}
            className="bg-primary hover:bg-primary/90"
          >
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
