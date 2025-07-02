import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface EmptyStateProps {
    icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
    title: string;
    description: string;
    action?: React.ReactNode;
}

export const EmptyState = ({
                               icon: Icon,
                               title,
                               description,
                               action
                           }: EmptyStateProps) => (
    <motion.div
        className="flex flex-col items-center justify-center h-full py-16 px-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
    >
        <motion.div
            className="relative mb-6"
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
                <Icon className="w-20 h-20 text-gray-500" />
                <motion.div
                    className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center"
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

        <div className="text-center space-y-3 max-w-md">
            <h3 className="text-xl font-semibold text-gray-300">
                {title}
            </h3>
            <p className="text-gray-500 text-sm leading-relaxed">
                {description}
            </p>
            {action && (
                <div className="mt-6">
                    {action}
                </div>
            )}
        </div>
    </motion.div>
);