'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Gift, Star, Crown, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface AchievementNotificationProps {
  achievement: {
    id: string;
    title: string;
    description: string;
    rarity: 'common' | 'rare' | 'epic' | 'legendary';
    reward: {
      type: string;
      value: number;
      description: string;
    };
    category: string;
  } | null;
  isVisible: boolean;
  onClose: () => void;
  onClaim?: () => void;
}

export function AchievementNotification({
  achievement,
  isVisible,
  onClose,
  onClaim
}: AchievementNotificationProps) {
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    if (isVisible) {
      // Автоматически скрываем через 8 секунд
      const timer = setTimeout(() => {
        onClose();
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  const getRarityConfig = (rarity: string) => {
    const configs = {
      common: {
        gradient: 'from-gray-400 to-gray-600',
        glow: 'shadow-gray-500/20',
        icon: <Star className="h-6 w-6" />,
        particles: '✨'
      },
      rare: {
        gradient: 'from-blue-400 to-blue-600',
        glow: 'shadow-blue-500/30',
        icon: <Trophy className="h-6 w-6" />,
        particles: '💎'
      },
      epic: {
        gradient: 'from-purple-400 to-purple-600',
        glow: 'shadow-purple-500/40',
        icon: <Gift className="h-6 w-6" />,
        particles: '🌟'
      },
      legendary: {
        gradient: 'from-yellow-400 to-orange-500',
        glow: 'shadow-yellow-500/50',
        icon: <Crown className="h-6 w-6" />,
        particles: '👑'
      }
    };
    return configs[rarity as keyof typeof configs] || configs.common;
  };

  // Проверяем, что achievement существует
  if (!achievement) {
    return null;
  }

  const rarityConfig = getRarityConfig(achievement.rarity);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed top-4 right-4 z-50 max-w-sm"
          initial={{ opacity: 0, x: 300, scale: 0.8 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 300, scale: 0.8 }}
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 25,
            duration: 0.6
          }}
        >
          {/* Фоновые эффекты */}
          <div className="absolute inset-0 -z-10">
            {/* Основной фон */}
            <div className={`absolute inset-0 bg-gradient-to-br ${rarityConfig.gradient} opacity-90 rounded-2xl blur-sm ${rarityConfig.glow} shadow-2xl`} />

            {/* Анимированные частицы */}
            <div className="absolute inset-0 overflow-hidden rounded-2xl">
              {[...Array(6)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute text-lg"
                  initial={{
                    x: Math.random() * 300,
                    y: Math.random() * 200,
                    opacity: 0,
                    scale: 0
                  }}
                  animate={{
                    y: [null, -20, -40],
                    opacity: [0, 1, 0],
                    scale: [0, 1, 0.5],
                    rotate: [0, 180, 360]
                  }}
                  transition={{
                    duration: 3,
                    delay: i * 0.2,
                    repeat: Infinity,
                    repeatDelay: 2
                  }}
                >
                  {rarityConfig.particles}
                </motion.div>
              ))}
            </div>
          </div>

          {/* Основной контент */}
          <div className="relative bg-black/80 backdrop-blur-xl border border-white/20 rounded-2xl p-6 text-white">
            {/* Заголовок с кнопкой закрытия */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <motion.div
                  className={`w-12 h-12 bg-gradient-to-br ${rarityConfig.gradient} rounded-xl flex items-center justify-center text-white`}
                  animate={{
                    scale: [1, 1.1, 1],
                    rotate: [0, 5, -5, 0]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    repeatType: "reverse"
                  }}
                >
                  {rarityConfig.icon}
                </motion.div>
                <div>
                  <motion.h3
                    className="font-bold text-lg"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    Достижение получено!
                  </motion.h3>
                  <Badge className={`bg-gradient-to-r ${rarityConfig.gradient} text-white border-0 text-xs`}>
                    {achievement.rarity.toUpperCase()}
                  </Badge>
                </div>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="text-white/60 hover:text-white hover:bg-white/10 p-1 h-auto"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Информация о достижении */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mb-4"
            >
              <h4 className="font-semibold text-white mb-1">{achievement.title}</h4>
              <p className="text-white/70 text-sm mb-3">{achievement.description}</p>

              {/* Награда */}
              <div className="flex items-center gap-2 p-3 bg-white/10 rounded-xl border border-white/20">
                <Gift className="h-4 w-4 text-green-400" />
                <span className="text-green-400 font-medium text-sm">
                  {achievement.reward.description}
                </span>
              </div>
            </motion.div>

            {/* Кнопки действий */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex gap-2"
            >
              {onClaim && (
                <Button
                  onClick={onClaim}
                  className={`flex-1 bg-gradient-to-r ${rarityConfig.gradient} hover:opacity-90 text-white border-0`}
                >
                  <Gift className="h-4 w-4 mr-2" />
                  Получить награду
                </Button>
              )}

              <Button
                variant="outline"
                onClick={() => setShowDetails(!showDetails)}
                className="border-white/20 text-white hover:bg-white/10"
              >
                {showDetails ? 'Скрыть' : 'Подробнее'}
              </Button>
            </motion.div>

            {/* Дополнительные детали */}
            <AnimatePresence>
              {showDetails && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="mt-4 pt-4 border-t border-white/20"
                >
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-white/60">Категория:</span>
                      <span className="text-white">{achievement.category}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/60">Редкость:</span>
                      <span className="text-white capitalize">{achievement.rarity}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/60">Тип награды:</span>
                      <span className="text-white">{achievement.reward.type}</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}