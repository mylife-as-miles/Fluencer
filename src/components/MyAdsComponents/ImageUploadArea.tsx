import React, { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Loader } from 'lucide-react';

interface ImageUploadAreaProps {
    onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
    uploading: boolean;
    label: string;
    description: string;
}

export const ImageUploadArea = ({
                                    onUpload,
                                    uploading,
                                    label,
                                    description,
                                }: ImageUploadAreaProps) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    return (
        <motion.div
            className="aspect-video w-[150px] sm:w-full h-24 sm:h-32 rounded-xl border-2 border-dashed border-gray-600 flex items-center justify-center cursor-pointer relative overflow-hidden bg-gradient-to-br from-slate-800/30 to-slate-900/30 hover:border-purple-400 hover:bg-gradient-to-br hover:from-purple-500/10 hover:to-blue-500/10 transition-all duration-300"
            whileHover={{ scale: 1.03, boxShadow: "0 8px 25px rgba(139, 92, 246, 0.15)" }}
            whileTap={{ scale: 0.98 }}
            onClick={() => !uploading && fileInputRef.current?.click()}
        >
            <AnimatePresence mode="wait">
                {uploading ? (
                    <motion.div
                        key="loading"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="flex flex-col items-center gap-2"
                    >
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{
                                duration: 1,
                                repeat: Infinity,
                                ease: "linear",
                            }}
                        >
                            <Loader className="w-6 h-6 text-purple-500" />
                        </motion.div>
                        <span className="text-xs text-purple-400 font-medium">Uploading...</span>
                    </motion.div>
                ) : (
                    <motion.div
                        key="upload"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="flex flex-col items-center gap-1 text-center"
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
                            <Upload className="w-6 h-6 text-gray-400" />
                        </motion.div>
                        <h5 className="text-sm font-bold text-white">{label}</h5>
                        <p className="text-xs text-gray-400 leading-tight">{description}</p>
                    </motion.div>
                )}
            </AnimatePresence>

            <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                className="hidden"
                onChange={onUpload}
                disabled={uploading}
            />

            {/* Pulse overlay when uploading */}
            {uploading && (
                <motion.div
                    className="absolute inset-0 bg-purple-500/10 rounded-xl"
                    animate={{
                        opacity: [0.1, 0.3, 0.1],
                    }}
                    transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                />
            )}
        </motion.div>
    );
};