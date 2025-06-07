"use client";

import { useState, useEffect } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { defaultCaptionAlign, useMyAvatarStore } from "@/lib/myAvatarStore";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { HexColorPicker } from "react-colorful";
import { Input } from "@/components/ui/input";

const SUPPORTED_FONTS = [
  "Arial",
  "AaYuanWeiTuSi",
  "Aoaki",
  "Aozora Mincho",
  "SJbangkaijianti",
  "337-SSHuaGuangTi",
  "YEFONTZhaoPaiTi",
  "ziticqnananti",
  "ZXFMingKeBen",
  "TangXianBinSong",
  "Luoguocheng-maobixiaoxiankaijia",
  "Kingnamype Yuanmo SC",
  "JMH",
  "huangkaihuaLawyerfont",
];

export default function CaptionSettingsDialog() {
  const {
    isCaptionEnabled,
    setIsCaptionEnabled,
    captionAlign: storeAlign,
    setCaptionAlign,
    hasOpenedCaptionSettings,
    setHasOpenedCaptionSettings,
  } = useMyAvatarStore();

  // Helper: convert rgba string to hex
  const rgbaToHex = (rgba: string) => {
    const match = rgba.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (match) {
      const r = parseInt(match[1], 10);
      const g = parseInt(match[2], 10);
      const b = parseInt(match[3], 10);
      return `#${((1 << 24) | (r << 16) | (g << 8) | b)
        .toString(16)
        .slice(1)
        .padStart(6, "0")}`;
    }
    return "#ffffff";
  };

  // Helper: convert hex to rgba string with provided alpha
  const hexToRgba = (hex: string, alpha: number) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  // Helper: extract alpha from rgba string
  const getAlpha = (rgba: string) => {
    const match = rgba.match(/rgba\(\d+,\s*\d+,\s*\d+,\s*([\d.]+)\)/);
    return match ? parseFloat(match[1]) : 1;
  };

  const [open, setOpen] = useState(false);
  const [config, setConfig] =
    useState<typeof defaultCaptionAlign>(defaultCaptionAlign);

  useEffect(() => {
    // Open dialog only the first time captions are enabled
    if (isCaptionEnabled && !hasOpenedCaptionSettings) {
      setConfig(storeAlign);
      setOpen(true);
    }
  }, [isCaptionEnabled, hasOpenedCaptionSettings, storeAlign]);

  const handleBack = () => {
    setOpen(false);
    setIsCaptionEnabled(false);
  };

  const handleContinue = () => {
    setCaptionAlign(config);
    setHasOpenedCaptionSettings(true);
    setOpen(false);
  };

  const handleChange = <K extends keyof typeof defaultCaptionAlign>(
    key: K,
    value: (typeof defaultCaptionAlign)[K]
  ) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <AlertDialog open={open} onOpenChange={(o) => !o && handleBack()}>
      <AlertDialogContent className="bg-gradient-to-br from-slate-800 via-[#111215] to-[rgb(17,18,21)] text-white border-slate-700 max-w-3xl w-full max-h-[80vh] overflow-y-auto hide-scrollbar">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-lg font-bold">
            Caption Settings
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm text-gray-400">
            Configure caption appearance before continuing
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-4 p-4">
          {/* Font selection */}
          <div className="space-y-2">
            <Label htmlFor="font">Font</Label>
            <Select
              value={config.FontName}
              onValueChange={(value) => handleChange("FontName", value)}
            >
              <SelectTrigger id="font" className="w-full">
                <SelectValue placeholder="Select font" />
              </SelectTrigger>
              <SelectContent>
                {SUPPORTED_FONTS.map((font) => (
                  <SelectItem key={font} value={font}>
                    {font}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="font-size">Font Size: {config.Fontsize}</Label>
            <Slider
              id="font-size"
              min={10}
              max={100}
              step={1}
              value={[config.Fontsize]}
              onValueChange={([v]) => handleChange("Fontsize", v)}
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <Label>Border Style</Label>
            <RadioGroup
              value={config.BorderStyle.toString()}
              onValueChange={(value) =>
                handleChange("BorderStyle", parseInt(value, 10))
              }
              className="grid grid-cols-3 gap-3"
            >
              {[
                { value: 1, label: "Outline" },
                { value: 3, label: "Opaque Box" },
                { value: 4, label: "Shadow" },
              ].map((style) => (
                <Label
                  htmlFor={`bs-${style.value}`}
                  key={style.value}
                  className="flex items-center gap-2"
                >
                  <RadioGroupItem
                    value={style.value.toString()}
                    id={`bs-${style.value}`}
                  />
                  {style.label}
                </Label>
              ))}
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label htmlFor="position">
              Position: {(config.subtitle_position * 100).toFixed(0)}%
            </Label>
            <Slider
              id="position"
              min={0}
              max={1}
              step={0.01}
              value={[config.subtitle_position]}
              onValueChange={([v]) => handleChange("subtitle_position", v)}
              className="w-full"
            />
          </div>

          {/* Text Color Picker */}
          <div className="space-y-2">
            <Label>Text Color</Label>
            <Popover>
              <PopoverTrigger asChild>
                <div
                  className="w-10 h-10 rounded border"
                  style={{ backgroundColor: config.PrimaryColour }}
                />
              </PopoverTrigger>
              <PopoverContent className="w-64 p-4">
                <HexColorPicker
                  color={rgbaToHex(config.PrimaryColour)}
                  onChange={(hex: string) =>
                    handleChange(
                      "PrimaryColour",
                      hexToRgba(hex, getAlpha(config.PrimaryColour))
                    )
                  }
                />
                <div className="mt-4 space-y-2">
                  <Label>RGBA</Label>
                  <Input
                    value={config.PrimaryColour}
                    onChange={(e) =>
                      handleChange("PrimaryColour", e.target.value)
                    }
                  />
                  <Label>
                    Opacity: {Math.round(getAlpha(config.PrimaryColour) * 100)}%
                  </Label>
                  <Slider
                    min={0}
                    max={1}
                    step={0.01}
                    value={[getAlpha(config.PrimaryColour)]}
                    onValueChange={([v]) => {
                      const hex = rgbaToHex(config.PrimaryColour);
                      handleChange("PrimaryColour", hexToRgba(hex, v));
                    }}
                  />
                </div>
              </PopoverContent>
            </Popover>
          </div>

          {/* Outline Color Picker */}
          <div className="space-y-2">
            <Label>Outline Color</Label>
            <Popover>
              <PopoverTrigger asChild>
                <div
                  className="w-10 h-10 rounded border"
                  style={{ backgroundColor: config.OutlineColour }}
                />
              </PopoverTrigger>
              <PopoverContent className="w-64 p-4">
                <HexColorPicker
                  color={rgbaToHex(config.OutlineColour)}
                  onChange={(hex: string) =>
                    handleChange(
                      "OutlineColour",
                      hexToRgba(hex, getAlpha(config.OutlineColour))
                    )
                  }
                />
                <div className="mt-4 space-y-2">
                  <Label>RGBA</Label>
                  <Input
                    value={config.OutlineColour}
                    onChange={(e) =>
                      handleChange("OutlineColour", e.target.value)
                    }
                  />
                  <Label>
                    Opacity: {Math.round(getAlpha(config.OutlineColour) * 100)}%
                  </Label>
                  <Slider
                    min={0}
                    max={1}
                    step={0.01}
                    value={[getAlpha(config.OutlineColour)]}
                    onValueChange={([v]) => {
                      const hex = rgbaToHex(config.OutlineColour);
                      handleChange("OutlineColour", hexToRgba(hex, v));
                    }}
                  />
                </div>
              </PopoverContent>
            </Popover>
          </div>

          {/* Background Color Picker */}
          <div className="space-y-2">
            <Label>Background Color</Label>
            <Popover>
              <PopoverTrigger asChild>
                <div
                  className="w-10 h-10 rounded border"
                  style={{ backgroundColor: config.BackColour }}
                />
              </PopoverTrigger>
              <PopoverContent className="w-64 p-4">
                <HexColorPicker
                  color={rgbaToHex(config.BackColour)}
                  onChange={(hex: string) =>
                    handleChange(
                      "BackColour",
                      hexToRgba(hex, getAlpha(config.BackColour))
                    )
                  }
                />
                <div className="mt-4 space-y-2">
                  <Label>RGBA</Label>
                  <Input
                    value={config.BackColour}
                    onChange={(e) => handleChange("BackColour", e.target.value)}
                  />
                  <Label>
                    Opacity: {Math.round(getAlpha(config.BackColour) * 100)}%
                  </Label>
                  <Slider
                    min={0}
                    max={1}
                    step={0.01}
                    value={[getAlpha(config.BackColour)]}
                    onValueChange={([v]) => {
                      const hex = rgbaToHex(config.BackColour);
                      handleChange("BackColour", hexToRgba(hex, v));
                    }}
                  />
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>

        {/* Live Preview */}
        <div className="mt-6 p-4 bg-black rounded-md relative overflow-hidden">
          <span
            className="absolute left-1/2 transform -translate-x-1/2 text-sm md:text-base whitespace-nowrap"
            style={{
              color: config.PrimaryColour,
              fontSize: `${config.Fontsize / 2}px`,
              fontFamily: config.FontName,
              padding: config.BorderStyle === 3 ? "4px 8px" : undefined,
              backgroundColor:
                config.BorderStyle === 3 ? config.BackColour : "transparent",
              textShadow:
                config.BorderStyle === 4
                  ? `2px 2px 2px ${config.OutlineColour}`
                  : undefined,
              outline:
                config.BorderStyle === 1
                  ? `2px solid ${config.OutlineColour}`
                  : undefined,
              bottom: `${config.subtitle_position * 100}%`,
              position: "absolute",
              transform: "translate(-50%, 50%)",
            }}
          >
            Sample Caption Text
          </span>
        </div>
        <AlertDialogFooter className="flex justify-end gap-2">
          <Button variant="outline" onClick={handleBack} className="bg-slate-800">
            Back
          </Button>
          <Button onClick={handleContinue}>Continue</Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
