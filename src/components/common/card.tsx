'use client';

import React from 'react';
import { motion, Variants } from 'framer-motion';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  highlight?: boolean;
  gradient?: string;
  borderGradient?: string;
  badge?: string | null;
  onClick?: () => void;
}

export function Card({
  children,
  className = '',
  highlight = false,
  gradient = 'from-white/[0.08] to-white/[0.02]',
  borderGradient = 'from-white/[0.15] to-white/[0.15]',
  badge = null,
  onClick,
}: CardProps) {
  const cardHover: Variants = {
    rest: { 
      scale: 1, 
      y: 0 
    },
    hover: { 
      scale: 1.02, 
      y: -5,
      transition: { 
        duration: 0.4, 
        ease: "easeOut" 
      }
    }
  };

  return (
    <motion.div
      className={`relative ${className}`}
      initial="rest"
      whileHover="hover"
      animate="rest"
      variants={onClick ? cardHover : undefined}
      onClick={onClick}
    >
      <motion.div
        className={`relative h-full p-6 rounded-2xl border backdrop-blur-xl overflow-hidden
          ${highlight
            ? 'bg-gradient-to-br from-white/[0.12] to-white/[0.04] border-indigo-400/50'
            : `bg-gradient-to-br ${gradient} border-${borderGradient}`
          }`}
        style={{
          boxShadow: highlight 
            ? "0 25px 50px -12px rgba(99, 102, 241, 0.4), 0 0 30px rgba(99, 102, 241, 0.2)"
            : "0 25px 50px -12px rgba(0, 0, 0, 0.5)"
        }}
      >
        {/* Badge */}
        {badge && (
          <motion.div
            className="absolute -top-3 left-1/2 transform -translate-x-1/2 px-4 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-indigo-500 to-purple-600 text-white"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {badge}
          </motion.div>
        )}

        {/* Content */}
        <div className="relative z-10">
          {children}
        </div>

        {/* Hover glow effect */}
        <motion.div
          className="absolute inset-0 rounded-2xl"
          style={{
            background: `linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(99, 102, 241, 0.1) 100%)`,
            filter: 'blur(20px)',
          }}
          initial={{ opacity: 0 }}
          whileHover={{ opacity: highlight ? 0.6 : 0.3 }}
          transition={{ duration: 0.3 }}
        />
      </motion.div>
    </motion.div>
  );
} 