"use client";
import Image from "next/image";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface AvatarItem {
    id: number;
    name: string;
    designation: string;
    image: string;
}

interface AvatarGroupProps {
    items: AvatarItem[];
    className?: string;
    maxVisible?: number;
    size?: "xs" | "sm" | "md" | "lg";
}

// Individual Avatar Component
const Avatar = ({
                    item,
                    index,
                    totalItems,
                    size,
                    isHovered,
                    onHover,
                    onLeave,
                }: {
    item: AvatarItem;
    index: number;
    totalItems: number;
    size: "xs" | "sm" | "md" | "lg";
    isHovered: boolean;
    onHover: () => void;
    onLeave: () => void;
}) => {
    const sizeClasses = {
        xs: "h-5 w-5 text-[8px] border", // Adjusted for extra small
        sm: "h-8 w-8 text-xs",
        md: "h-10 w-10 text-sm",
        lg: "h-12 w-12 text-base",
    };

    return (
        <div
            className="relative group flex items-center justify-center"
            onMouseEnter={onHover}
            onMouseLeave={onLeave}
            style={{
                marginLeft: index === 0 ? 0 : "-0.5rem",
                zIndex: isHovered ? 100 : totalItems - index, // Dynamic z-index
            }}
        >
            <AnimatePresence>
                {isHovered && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className={cn(
                            "absolute whitespace-nowrap flex flex-col items-center justify-center rounded-lg bg-white shadow-lg px-2 py-1 border min-w-max",
                            size === "xs" ? "-top-10" : "-top-14" // Position based on size
                        )}
                    >
                        <div className="font-bold text-gray-900 truncate max-w-[80px]">
                            {item.name}
                        </div>
                        {item.designation && (
                            <div className="text-gray-600 truncate max-w-[80px]">
                                {item.designation}
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.div
                whileHover={{ scale: 1.1 }}
                transition={{ type: "spring", stiffness: 400, damping: 10 }}
                className="relative"
            >
                <Image
                    height={100}
                    width={100}
                    src={item.image}
                    alt={item.name}
                    className={cn(
                        "object-cover rounded-full border-2 border-background",
                        sizeClasses[size]
                    )}
                    unoptimized
                />
            </motion.div>
        </div>
    );
};

const AvatarGroup = ({
                         items,
                         className,
                         maxVisible = 5,
                         size = "md",
                     }: AvatarGroupProps) => {
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

    const visibleItems = items.slice(0, maxVisible);
    const remainingCount = items.length - maxVisible;

    return (
        <div className={cn("flex items-center justify-center", className)}>
            {visibleItems.map((item, index) => (
                <Avatar
                    key={item.id}
                    item={item}
                    index={index}
                    totalItems={visibleItems.length}
                    size={size}
                    isHovered={hoveredIndex === item.id}
                    onHover={() => setHoveredIndex(item.id)}
                    onLeave={() => setHoveredIndex(null)}
                />
            ))}

            {remainingCount > 0 && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={cn(
                        "flex items-center justify-center rounded-full border-2 border-background bg-muted text-muted-foreground font-medium",
                        size === "xs"
                            ? "h-5 w-5 text-[8px]"
                            : size === "md"
                                ? "h-10 w-10"
                                : "h-12 w-12",
                        "ml-[-0.5rem]"
                    )}
                >
                    +{remainingCount}
                </motion.div>
            )}
        </div>
    );
};

export default AvatarGroup;
