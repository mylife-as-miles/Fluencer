import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera } from 'lucide-react';
import Image from 'next/image';

interface AvatarUploadAreaProps {
    selectedAvatarUrl: string | null;
    onOpenDialog: () => void;
    onClearAvatar: () => void;
    isMobile?: boolean;
}

export const AvatarUploadArea = ({
                                     selectedAvatarUrl,
                                     onOpenDialog,
                                     onClearAvatar,
                                     isMobile = false
                                 }: AvatarUploadAreaProps) => {
    const baseClasses = isMobile
        ? "flex sm:hidden flex-col items-center justify-center aspect-video w-[200px] h-28"
        : "aspect-video w-full h-32 rounded-xl border-2 border-dashed border-gray-600 hidden sm:flex items-center justify-center";

    return (
        <motion.div
            className={`${baseClasses} cursor-pointer relative overflow-hidden bg-gradient-to-br from-slate-800/30 to-slate-900/30 hover:border-purple-400 hover:bg-gradient-to-br hover:from-purple-500/10 hover:to-blue-500/10 transition-all duration-300 rounded-xl border-2 border-dashed border-gray-600`}
            whileHover={{ scale: 1.03, boxShadow: "0 8px 25px rgba(139, 92, 246, 0.15)" }}
            whileTap={{ scale: 0.98 }}
            onClick={onOpenDialog}
        >
            <AnimatePresence mode="wait">
                {selectedAvatarUrl ? (
                    <motion.div
                        key="avatar-selected"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="relative w-full h-full group"
                    >
                        <Image
                            src={selectedAvatarUrl}
                            alt="Selected Avatar"
                            fill
                            className="object-cover rounded-xl"
                            unoptimized={true} // Remove this if you want Next.js to optimize the image
                        />

                        {/* Success indicator */}
                        <motion.div
                            className="absolute top-2 right-2 bg-green-500 text-white rounded-full p-1"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.2, type: "spring" }}
                        >
                            ✓
                        </motion.div>

                        {/* Hover overlay */}
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-xl">
                            <div className="flex gap-2">
                                <motion.button
                                    className="bg-white/20 backdrop-blur-sm text-white px-3 py-2 rounded-lg text-sm font-medium"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onOpenDialog();
                                    }}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    Change
                                </motion.button>
                                <motion.button
                                    className="bg-red-500/80 text-white px-3 py-2 rounded-lg text-sm font-medium"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onClearAvatar();
                                    }}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    Remove
                                </motion.button>
                            </div>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="avatar-placeholder"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col items-center text-center"
                    >
                        <motion.div
                            animate={{
                                y: [0, -4, 0],
                            }}
                            transition={{
                                duration: 2,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                        >
                            <Camera className="w-6 h-6 text-gray-400 mb-1" />
                        </motion.div>
                        <h5 className="text-sm font-bold text-white">Avatar</h5>
                        <p className="text-xs text-gray-400 leading-tight">
                            Clear portrait photo
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};