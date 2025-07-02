import React from 'react';
import { motion } from 'framer-motion';
import { Loader} from 'lucide-react';

interface LoaderProps {
    size?: "small" | "default" | "large";
    variant?: "spinner" | "pulse" | "dots" | "wave";
    className?: string;
}

export const EnhancedLoader = ({ variant = "spinner", size = "default", className = "" }: LoaderProps) => {
    const sizeClasses = {
        small: "w-8 h-8",
        default: "w-12 h-12",
        large: "w-16 h-16"
    };

    const iconSizes = {
        small: "w-4 h-4",
        default: "w-6 h-6",
        large: "w-8 h-8"
    };

    if (variant === "dots") {
        return (
            <div className={`flex space-x-2 ${className} items-center justify-center `}>
                {[0, 1, 2].map((i) => (
                    <motion.div
                        key={i}
                        className="w-3 h-3 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full"
                        animate={{
                            scale: [1, 1.5, 1],
                            opacity: [0.5, 1, 0.5],
                        }}
                        transition={{
                            duration: 1.5,
                            repeat: Infinity,
                            delay: i * 0.2,
                            ease: "easeInOut",
                        }}
                    />
                ))}
            </div>
        );
    }

    if (variant === "wave") {
        return (
            <div className={`flex space-x-1 ${className} items-center justify-center`}>
                {[0, 1, 2, 3, 4].map((i) => (
                    <motion.div
                        key={i}
                        className="w-2 bg-gradient-to-t from-purple-500 to-blue-500 rounded-full"
                        animate={{
                            height: [20, 40, 20],
                        }}
                        transition={{
                            duration: 1,
                            repeat: Infinity,
                            delay: i * 0.1,
                            ease: "easeInOut",
                        }}
                    />
                ))}
            </div>
        );
    }

    if (variant === "pulse") {
        return (
            <motion.div
                className={`relative ${className} items-center justify-center`}
                animate={{
                    scale: [1, 1.2, 1],
                }}
                transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
            >
                <div className={`${sizeClasses[size]} rounded-full bg-gradient-to-r from-purple-500 to-blue-500 opacity-20`} />
                <motion.div
                    className={`absolute inset-0 ${sizeClasses[size]} rounded-full bg-gradient-to-r from-purple-500 to-blue-500`}
                    animate={{
                        scale: [0.8, 1, 0.8],
                        opacity: [0.7, 0.3, 0.7],
                    }}
                    transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                />
                <div className="absolute inset-0 flex items-center justify-center">
                    <Loader className={`${iconSizes[size]} text-white animate-spin`} />
                </div>
            </motion.div>
        );
    }

    return (
        <motion.div
            animate={{ rotate: 360 }}
            transition={{
                duration: 1,
                repeat: Infinity,
                ease: "linear",
            }}
            className={className}
        >
            <Loader className={`${sizeClasses[size]} text-purple-500`} />
        </motion.div>
    );
};

export const PulseLoader = ({ className = "" }: { className?: string }) => (
    <motion.div
        className={`flex items-center justify-center ${className}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
    >
        <motion.div
            className="relative"
            animate={{
                scale: [1, 1.2, 1],
            }}
            transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut",
            }}
        >
            <div className="w-16 h-16 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 opacity-20" />
            <motion.div
                className="absolute inset-0 w-16 h-16 rounded-full bg-gradient-to-r from-purple-500 to-blue-500"
                animate={{
                    scale: [0.8, 1, 0.8],
                    opacity: [0.7, 0.3, 0.7],
                }}
                transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
            />
            <div className="absolute inset-4 flex items-center justify-center">
                <Loader className="w-8 h-8 text-white animate-spin" />
            </div>
        </motion.div>
    </motion.div>
);