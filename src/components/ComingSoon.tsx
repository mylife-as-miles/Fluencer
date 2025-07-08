"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Settings, User, Video, Mic } from "lucide-react";
import { cn } from "@/lib/utils";

interface ComingSoonProps {
  className?: string;
}

export default function ComingSoon({ className = "" }: ComingSoonProps) {
  const [mounted, setMounted] = useState(false);
  const [currentDot, setCurrentDot] = useState(0);
  const [glowPosition, setGlowPosition] = useState({ x: 50, y: 50 });

  useEffect(() => {
    setMounted(true);

    const dotInterval = setInterval(() => {
      setCurrentDot((prev) => (prev + 1) % 3);
    }, 600);

    const glowInterval = setInterval(() => {
      setGlowPosition({
        x: 30 + Math.random() * 40,
        y: 30 + Math.random() * 40,
      });
    }, 3000);

    return () => {
      clearInterval(dotInterval);
      clearInterval(glowInterval);
    };
  }, []);

  if (!mounted) {
    return <div className="min-h-screen bg-background" />;
  }

  return (
    <div
      className={cn(
        "min-h-screen bg-background relative overflow-hidden",
        className
      )}
    >
      {/* Animated Glow Effect */}
      <motion.div
        className="absolute w-96 h-96 bg-gradient-to-r from-brand/20 to-brand-secondary/20 rounded-full blur-3xl"
        animate={{
          x: `${glowPosition.x}%`,
          y: `${glowPosition.y}%`,
        }}
        transition={{
          duration: 3,
          ease: "easeInOut",
        }}
      />

      {/* Floating Particles */}
      {[...Array(8)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-brand rounded-full"
          animate={{
            y: [0, -100, 0],
            opacity: [0, 1, 0],
          }}
          transition={{
            duration: 4,
            repeat: Number.POSITIVE_INFINITY,
            delay: i * 0.5,
          }}
          style={{
            left: `${20 + i * 10}%`,
            top: "80%",
          }}
        />
      ))}

      {/* Main Coming Soon Content */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center space-y-8"
        >
          {/* Icon with Animated Border */}
          <motion.div className="relative mx-auto w-24 h-24">
            <motion.div
              className="absolute inset-0 rounded-full bg-gradient-to-r from-brand to-brand-secondary"
              animate={{ rotate: 360 }}
              transition={{
                duration: 8,
                repeat: Number.POSITIVE_INFINITY,
                ease: "linear",
              }}
            />
            <div className="absolute inset-1 bg-background rounded-full flex items-center justify-center">
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
              >
                <Sparkles className="w-8 h-8 text-brand" />
              </motion.div>
            </div>
          </motion.div>

          {/* Coming Soon Text */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="space-y-4"
          >
            <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-foreground via-brand to-brand-secondary bg-clip-text text-transparent">
              Coming Soon
            </h1>

            {/* Animated Loading Dots */}
            <div className="flex justify-center space-x-2">
              {[0, 1, 2].map((index) => (
                <motion.div
                  key={index}
                  className="w-2 h-2 bg-brand rounded-full"
                  animate={{
                    scale: currentDot === index ? 1.5 : 1,
                    opacity: currentDot === index ? 1 : 0.5,
                  }}
                  transition={{ duration: 0.3 }}
                />
              ))}
            </div>
          </motion.div>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="text-muted-foreground text-lg max-w-md mx-auto leading-relaxed"
          >
            Something amazing is being crafted. Stay tuned for the next
            evolution.
          </motion.p>

          {/* Progress Indicator */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.6 }}
            className="space-y-3"
          >
            <div className="flex justify-between text-sm text-muted-foreground max-w-xs mx-auto">
              <span>Progress</span>
              <span>85%</span>
            </div>
            <div className="w-80 max-w-xs mx-auto h-1 bg-muted rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-brand to-brand-secondary rounded-full"
                initial={{ width: 0 }}
                animate={{ width: "85%" }}
                transition={{ delay: 1.2, duration: 1.5, ease: "easeOut" }}
              />
            </div>
          </motion.div>

          {/* Floating Action Icons */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5, duration: 0.6 }}
            className="flex justify-center space-x-8 pt-8"
          >
            {[
              { icon: Video, delay: 0 },
              { icon: Mic, delay: 0.2 },
              { icon: User, delay: 0.4 },
              { icon: Settings, delay: 0.6 },
            ].map(({ icon: Icon, delay }, index) => (
              <motion.div
                key={index}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 1.5 + delay, duration: 0.4 }}
                whileHover={{ scale: 1.1, y: -2 }}
                className="w-12 h-12 bg-muted border border-border rounded-lg flex items-center justify-center cursor-pointer group hover:border-brand/50 transition-all duration-300"
              >
                <Icon className="w-5 h-5 text-muted-foreground group-hover:text-brand transition-colors duration-300" />
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>

      {/* Subtle Grid Overlay */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `
            linear-gradient(hsl(var(--brand)) 1px, transparent 1px),
            linear-gradient(90deg, hsl(var(--brand)) 1px, transparent 1px)
          `,
          backgroundSize: "50px 50px",
        }}
      />
    </div>
  );
}
