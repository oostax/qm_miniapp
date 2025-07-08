'use client';

import React, { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { cva } from 'class-variance-authority';

type ButtonProps = {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  icon?: LucideIcon;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
};

const buttonVariants = cva(
  "flex items-center justify-center font-medium transition-all duration-200 rounded-full", 
  {
    variants: {
      variant: {
        primary: "bg-indigo-500 text-white hover:bg-indigo-600 border border-indigo-500",
        secondary: "bg-white/10 text-white hover:bg-white/20 border border-white/20",
        outline: "bg-transparent border border-indigo-400 text-indigo-400 hover:bg-indigo-400/10",
        ghost: "bg-transparent text-white hover:bg-white/10",
      },
      size: {
        sm: "text-xs px-3 py-1.5 gap-1.5",
        md: "text-sm px-4 py-2 gap-2",
        lg: "text-base px-5 py-2.5 gap-2.5",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  className = '',
  onClick,
  disabled = false,
  iconPosition = 'right',
  fullWidth = false,
}: ButtonProps) {
  return (
    <motion.button
      className={buttonVariants({ variant, size, className }) + (fullWidth ? ' w-full' : '')}
      onClick={onClick}
      disabled={disabled}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
    >
      {Icon && iconPosition === 'left' && <Icon className="w-4 h-4" />}
      {children}
      {Icon && iconPosition === 'right' && <Icon className="w-4 h-4" />}
    </motion.button>
  );
} 