'use client';

import { motion } from 'framer-motion';
import { Particles } from './particles';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

export function Background() {
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Mounted state to prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <>
      {/* Main gradient background */}
      <motion.div 
        className="fixed inset-0 bg-gradient-to-br dark:from-indigo-500/[0.08] dark:via-purple-500/[0.05] dark:to-rose-500/[0.08] light:from-indigo-500/[0.03] light:via-purple-500/[0.02] light:to-rose-500/[0.03] z-[-2]"
        animate={{
          backgroundPosition: ['0% 0%', '100% 100%', '0% 0%'],
        }}
        transition={{
          duration: 40,
          repeat: Infinity,
          ease: "linear"
        }}
        style={{
          backgroundSize: '400% 400%'
        }}
      />
      
      {/* Animated orbs */}
      <motion.div
        className="fixed top-1/4 left-1/6 w-80 h-80 dark:bg-indigo-400/10 light:bg-indigo-400/5 rounded-full blur-3xl z-[-1]"
        animate={{
          x: [0, 150, 0],
          y: [0, 80, 0],
          scale: [1, 1.3, 1],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      <motion.div
        className="fixed bottom-1/4 right-1/6 w-64 h-64 dark:bg-rose-400/10 light:bg-rose-400/5 rounded-full blur-3xl z-[-1]"
        animate={{
          x: [0, -120, 0],
          y: [0, -60, 0],
          scale: [1, 1.2, 1],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />

      {/* Particles effect - only show in dark mode */}
      {theme === 'dark' && (
        <Particles
          className="fixed inset-0 z-[-1]"
          quantity={100}
          color="#ffffff"
        />
      )}
    </>
  );
} 