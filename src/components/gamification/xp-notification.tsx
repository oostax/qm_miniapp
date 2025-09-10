'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';

interface XPNotificationProps {
  xpGained: number;
  source: 'traffic' | 'achievement' | 'feedback';
  isVisible: boolean;
  onClose: () => void;
}

export function XPNotification({ xpGained, source, isVisible, onClose }: XPNotificationProps) {
  const [shouldShow, setShouldShow] = useState(false);

  useEffect(() => {
    if (isVisible && xpGained > 0) {
      setShouldShow(true);
      const timer = setTimeout(() => {
        setShouldShow(false);
        setTimeout(onClose, 300); // Даем время на анимацию закрытия
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [isVisible, xpGained, onClose]);

  const getSourceConfig = () => {
    switch (source) {
      case 'traffic':
        return {
          icon: TrendingUp,
          color: 'from-blue-400 to-blue-600',
          text: 'XP за трафик!'
        };
      case 'achievement':
        return {
          icon: Zap,
          color: 'from-green-400 to-green-600',
          text: 'XP за достижение!'
        };
      case 'feedback':
        return {
          icon: Zap,
          color: 'from-purple-400 to-purple-600',
          text: 'XP за отзыв!'
        };
      default:
        return {
          icon: Zap,
          color: 'from-gray-400 to-gray-600',
          text: 'XP получен!'
        };
    }
  };

  const config = getSourceConfig();
  const Icon = config.icon;

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          initial={{ opacity: 0, y: -50, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.9 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="fixed top-4 right-4 z-50 pointer-events-none"
        >
          <div className={`bg-gradient-to-r ${config.color} text-white px-4 py-3 rounded-2xl shadow-lg border border-white/20 backdrop-blur-sm`}>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center">
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <div className="font-medium text-sm">+{xpGained} XP</div>
                <div className="text-xs text-white/80">{config.text}</div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}