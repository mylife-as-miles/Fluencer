import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, Camera, Sparkles } from 'lucide-react';
import { EnhancedLoader } from '../LoadingAnimations';

interface BeautifulUploadAreaProps {
    imageUrl: string | null;
    uploading: boolean;
    onUpload: () => void;
    onClear: () => void;
}

export const BeautifulUploadArea = ({
                                        imageUrl,
                                        uploading,
                                        onUpload,
                                        onClear,
                                    }: BeautifulUploadAreaProps) => {
    const [isDragOver, setIsDragOver] = useState(false);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
        onUpload();
    };

    return (
        <motion.div
            className={`relative w-full aspect-video rounded-2xl border-2 border-dashed transition-all duration-300 overflow-hidden ${
                isDragOver
                    ? 'border-purple-400 bg-gradient-to-br from-purple-500/20 to-blue-500/20 shadow-lg shadow-purple-500/25'
                    : uploading
                        ? 'border-blue-400 bg-gradient-to-br from-blue-500/10 to-purple-500/10'
                        : imageUrl
                            ? 'border-green-400 bg-gradient-to-br from-green-500/5 to-emerald-500/5'
                            : 'border-gray-600 bg-gradient-to-br from-slate-800/50 to-slate-900/50 hover:border-purple-400 hover:shadow-lg hover:shadow-purple-500/10'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            whileHover={{ scale: imageUrl ? 1 : 1.02 }}
            layout
        >
            <AnimatePresence mode="wait">
                {uploading ? (
                    <motion.div
                        key="loading"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="flex flex-col items-center justify-center w-full h-full"
                    >
                        <EnhancedLoader size="large" />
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
                            <p className="text-lg text-purple-400 mb-2 font-medium">Uploading image...</p>
                            <EnhancedLoader variant="dots" />
                        </motion.div>
                    </motion.div>
                ) : imageUrl ? (
                    <motion.div
                        key="image-preview"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="relative w-full h-full group"
                    >
                        <img
                            src={imageUrl}
                            alt="Character Image"
                            className="w-full h-full object-cover rounded-2xl"
                        />

                        {/* Gradient overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent rounded-2xl" />

                        {/* Success indicator */}
                        <motion.div
                            className="absolute top-4 right-4 bg-green-500 text-white rounded-full p-2"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.2, type: "spring" }}
                        >
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 0.5 }}
                            >
                                ✓
                            </motion.div>
                        </motion.div>

                        {/* Hover controls */}
                        <motion.div
                            className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl"
                            initial={{ opacity: 0 }}
                            whileHover={{ opacity: 1 }}
                        >
                            <div className="flex gap-3">
                                <motion.button
                                    className="bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white px-6 py-3 rounded-xl flex items-center gap-2 font-medium"
                                    onClick={onUpload}
                                    whileHover={{ scale: 1.05, y: -2 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    <Upload className="w-4 h-4" />
                                    Replace
                                </motion.button>
                                <motion.button
                                    className="bg-red-500/80 backdrop-blur-sm hover:bg-red-500 text-white px-6 py-3 rounded-xl flex items-center gap-2 font-medium"
                                    onClick={onClear}
                                    whileHover={{ scale: 1.05, y: -2 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    <X className="w-4 h-4" />
                                    Remove
                                </motion.button>
                            </div>
                        </motion.div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="upload-placeholder"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="flex flex-col items-center justify-center w-full h-full cursor-pointer p-8"
                        onClick={onUpload}
                        whileHover={{ scale: 1.02 }}
                    >
                        {/* Animated camera icon */}
                        <motion.div
                            className="relative mb-6"
                            animate={{
                                y: [0, -10, 0],
                            }}
                            transition={{
                                duration: 3,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                        >
                            <div className="relative">
                                <Camera className="w-16 h-16 text-gray-400" />
                                <motion.div
                                    className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center"
                                    animate={{
                                        scale: [1, 1.2, 1],
                                        opacity: [0.7, 1, 0.7],
                                    }}
                                    transition={{
                                        duration: 2,
                                        repeat: Infinity,
                                        ease: "easeInOut",
                                    }}
                                >
                                    <Sparkles className="w-3 h-3 text-white" />
                                </motion.div>
                            </div>
                        </motion.div>

                        <div className="text-center space-y-3">
                            <h3 className="text-xl font-semibold text-white mb-2">
                                Upload Character Image
                            </h3>
                            <p className="text-gray-400 text-sm max-w-xs">
                                Drag and drop your image here, or click to browse
                            </p>

                            <motion.div
                                className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-xl font-medium mt-4"
                                whileHover={{ scale: 1.05, boxShadow: "0 10px 25px rgba(139, 92, 246, 0.3)" }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <Upload className="w-4 h-4" />
                                Choose File
                            </motion.div>

                            <div className="flex items-center justify-center gap-4 mt-4 text-xs text-gray-500">
                                <span>JPG</span>
                                <span>•</span>
                                <span>PNG</span>
                                <span>•</span>
                                <span>WebP</span>
                                <span>•</span>
                                <span>Max 10MB</span>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Drag overlay */}
            {isDragOver && (
                <motion.div
                    className="absolute inset-0 bg-gradient-to-br from-purple-500/30 to-blue-500/30 border-2 border-purple-400 rounded-2xl flex items-center justify-center backdrop-blur-sm"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                >
                    <div className="text-center">
                        <motion.div
                            animate={{ scale: [1, 1.1, 1] }}
                            transition={{ duration: 0.5, repeat: Infinity }}
                        >
                            <Upload className="w-12 h-12 text-purple-300 mx-auto mb-2" />
                        </motion.div>
                        <p className="text-purple-200 font-medium">Drop your image here!</p>
                    </div>
                </motion.div>
            )}

            {/* Upload progress overlay */}
            {uploading && (
                <motion.div
                    className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-2xl"
                    animate={{
                        opacity: [0.3, 0.6, 0.3],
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