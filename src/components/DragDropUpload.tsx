import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Trash2, Camera, Sparkles, FileImage } from 'lucide-react';
import { toast } from 'sonner';
import { EnhancedLoader } from './LoadingAnimations';
import Image from 'next/image';

interface DragDropUploadProps {
    onFileSelect: (file: File) => void;
    uploading: boolean;
    uploadedImage: string | null;
    onDelete: () => void;
}

export const DragDropUpload = ({
                                   onFileSelect,
                                   uploading,
                                   uploadedImage,
                                   onDelete,
                               }: DragDropUploadProps) => {
    const [isDragOver, setIsDragOver] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);

        const files = e.dataTransfer.files;
        if (files.length > 0) {
            const file = files[0];
            if (file.type.startsWith('image/')) {
                onFileSelect(file);
            } else {
                toast.error("Please select a valid image file");
            }
        }
    };

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            onFileSelect(files[0]);
        }
    };

    const handleClick = () => {
        if (!uploading && !uploadedImage) {
            fileInputRef.current?.click();
        }
    };

    return (
        <div className="flex flex-col items-center justify-center h-full p-4">
            <motion.div
                className={`relative border-2 border-dashed rounded-2xl p-8 text-center w-full max-w-lg transition-all duration-300 cursor-pointer ${
                    isDragOver
                        ? 'border-purple-400 bg-gradient-to-br from-purple-500/20 to-blue-500/20 shadow-lg shadow-purple-500/25'
                        : uploadedImage
                            ? 'border-green-400 bg-gradient-to-br from-green-500/10 to-emerald-500/10'
                            : 'border-gray-600 bg-gradient-to-br from-slate-800/30 to-slate-900/30 hover:border-purple-400 hover:shadow-lg hover:shadow-purple-500/10'
                } ${uploading ? 'border-blue-400 bg-gradient-to-br from-blue-500/10 to-purple-500/10' : ''}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={handleClick}
                whileHover={{ scale: uploadedImage ? 1 : 1.02 }}
                whileTap={{ scale: uploadedImage ? 1 : 0.98 }}
                layout
            >
                <AnimatePresence mode="wait">
                    {uploading ? (
                        <motion.div
                            key="uploading"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            className="flex flex-col items-center justify-center py-12"
                        >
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
                                <p className="text-lg text-purple-400 mb-3 font-medium">Uploading your avatar...</p>
                                <EnhancedLoader variant="dots" />
                            </motion.div>
                        </motion.div>
                    ) : uploadedImage ? (
                        <motion.div
                            key="uploaded"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="relative"
                        >
                            <div className="relative group">
                                <div className="w-full h-64 relative rounded-xl mb-4 overflow-hidden">
                                    <Image
                                        src={uploadedImage}
                                        alt="Uploaded avatar"
                                        fill
                                        className="object-cover"
                                        unoptimized // Remove this if you want Next.js to optimize the image
                                    />
                                </div>

                                {/* Success indicator */}
                                <motion.div
                                    className="absolute top-4 right-4 bg-green-500 text-white rounded-full py-2 px-4"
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

                                {/* Overlay with controls */}
                                <motion.div
                                    className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-xl"
                                    initial={{ opacity: 0 }}
                                    whileHover={{ opacity: 1 }}
                                >
                                    <div className="flex gap-3">
                                        <motion.button
                                            className="bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white px-6 py-3 rounded-xl flex items-center gap-2 font-medium"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                fileInputRef.current?.click();
                                            }}
                                            whileHover={{ scale: 1.05, y: -2 }}
                                            whileTap={{ scale: 0.95 }}
                                        >
                                            <Upload className="w-4 h-4" />
                                            Replace
                                        </motion.button>
                                        <motion.button
                                            className="bg-red-500/80 backdrop-blur-sm hover:bg-red-500 text-white px-6 py-3 rounded-xl flex items-center gap-2 font-medium"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onDelete();
                                            }}
                                            whileHover={{ scale: 1.05, y: -2 }}
                                            whileTap={{ scale: 0.95 }}
                                        >
                                            <Trash2 className="w-4 h-4" />
                                            Delete
                                        </motion.button>
                                    </div>
                                </motion.div>
                            </div>

                            <div className="text-green-400 font-medium text-lg">
                                ✓ Avatar uploaded successfully
                            </div>
                            <div className="text-sm text-gray-500 mt-2">
                                Click to replace or hover to see options
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="empty"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="py-3"
                        >
                            <motion.div
                                className="mb-8"
                                animate={{
                                    y: [0, -8, 0],
                                }}
                                transition={{
                                    duration: 3,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                }}
                            >
                                <div className="relative">
                                    <Camera className="w-20 h-20 text-gray-400 mx-auto mb-1" />
                                    <motion.div
                                        className="absolute -top-2 right-36 w-8 h-8 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center"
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
                                        <Sparkles className="w-4 h-4 text-white" />
                                    </motion.div>
                                </div>
                            </motion.div>

                            <div className="space-y-2 text-gray-300">
                                <h3 className="text-2xl font-semibold mb-2">
                                    Upload Your Avatar
                                </h3>
                                <p className="text-gray-400 text-base mb-6 max-w-sm mx-auto leading-relaxed">
                                    Drag and drop your image here, or click to browse your files
                                </p>

                                <motion.div
                                    className="inline-flex items-center gap-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-8 py-4 rounded-xl font-medium text-lg"
                                    whileHover={{ scale: 1.05, boxShadow: "0 10px 25px rgba(139, 92, 246, 0.3)" }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    <Upload className="w-5 h-5" />
                                    Choose File
                                </motion.div>

                                <div className="flex items-center justify-center gap-6 mt-6 text-sm text-gray-500">
                                    <span className="flex items-center gap-1">
                                        <FileImage className="w-4 h-4" />
                                        JPG
                                    </span>
                                    <span>•</span>
                                    <span className="flex items-center gap-1">
                                        <FileImage className="w-4 h-4" />
                                        PNG
                                    </span>
                                    <span>•</span>
                                    <span className="flex items-center gap-1">
                                        <FileImage className="w-4 h-4" />
                                        WebP
                                    </span>
                                </div>
                                <p className="text-xs text-gray-600 mt-2">
                                    Maximum file size: 10MB
                                </p>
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
                                <Upload className="w-16 h-16 text-purple-200 mx-auto mb-3" />
                            </motion.div>
                            <p className="text-purple-200 font-medium text-lg">Drop your image here!</p>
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

            <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                className="hidden"
                onChange={handleFileInput}
            />
        </div>
    );
};