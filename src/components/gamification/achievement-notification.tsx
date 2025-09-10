'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Star, Crown, Shield } from 'lucide-react';
import { useEffect, useState } from 'react';

interface AchievementNotificationProps {
  achievement: {
    id: string;
    title: string;
    description: string;
    rarity: string;
    reward: {
      description: string;
    };
  } | null;
  onClose: () => void;
}

export function AchievementNotification({ achievement, onClose }: AchievementNotificationProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (achievement) {
      setIsVisible(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onClose, 300);
      }, 4000);

      return () => clearTimeout(timer);
    }
  }, [achievement, onClose]);

  const getRarityConfig = (rarity: string) => {
    switch (rarity) {
      case 'common':
        return {
          color: 'from-gray-400 to-gray-500',
          icon: Shield,
          title: 'Достижение получено!'
        };
      case 'rare':
        return {
          color: 'from-blue-400 to-blue-500',
          icon: Star,
          title: 'Редкое достижение!'
        };
      case 'epic':
        return {
          color: 'from-purple-400 to-purple-500',
          icon: Trophy,
          title: 'Эпическое достижение!'
        };
      case 'legendary':
        return {
          color: 'from-yellow-400 to-orange-500',
          icon: Crown,
          title: 'Легендарное достижение!'
        };
      default:
        return {
          color: 'from-gray-400 to-gray-500',
          icon: Shield,
          title: 'Достижение получено!'
        };
    }
  };

  if (!achievement) return null;

  const config = getRarityConfig(achievement.rarity);
  const Icon = config.icon;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -100, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -100, scale: 0.8 }}
          className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 max-w-sm w-full mx-4"
        >
          <div className={`bg-gradient-to-r ${config.color} p-0.5 rounded-2xl`}>
            <div className="bg-black/90 backdrop-blur-xl rounded-2xl p-4">
              <div className="flex items-start gap-3">
                <div className={`w-12 h-12 bg-gradient-to-br ${config.color} rounded-xl flex items-center justify-center flex-shrink-0`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-semibold text-sm mb-1">
                    {config.title}
                  </h3>
                  <p className="text-white/90 font-medium text-sm mb-1">
                    {achievement.title}
                  </p>
                  <p className="text-white/60 text-xs mb-2">
                    {achievement.description}
                  </p>
                  <div className="flex items-center gap-1 text-xs">
                    <Trophy className="h-3 w-3 text-yellow-400" />
                    <span className="text-yellow-400">
                      {achievement.reward.description}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}