'use client';

import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { Achievement, AchievementCategory } from '../types/gamification';

interface UseAchievementsReturn {
  achievements: Achievement[];
  categories: AchievementCategory[];
  loading: boolean;
  error: string | null;
  refreshAchievements: () => Promise<void>;
  updateProgress: (achievementId: string, progress: number, action?: string) => Promise<void>;
  claimReward: (achievementId: string) => Promise<{ success: boolean; xpGained?: number }>;
  getAchievementsByCategory: (categoryId: string) => Achievement[];
  getCompletedCount: () => number;
  getTotalRewardValue: () => number;
}

export function useAchievements(username?: string): UseAchievementsReturn {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [categories, setCategories] = useState<AchievementCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Загрузка достижений
  const refreshAchievements = useCallback(async () => {
    if (!username) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`/api/gamification/achievements?username=${username}`);
      const result = await response.json();

      console.log('[ACHIEVEMENTS] API Response:', result);

      if (result.success) {
        setAchievements(result.data.achievements || []);
        setCategories(result.data.categories || []);
        console.log('[ACHIEVEMENTS] Loaded:', {
          achievements: result.data.achievements?.length || 0,
          categories: result.data.categories?.length || 0
        });
      } else {
        setError(result.error || 'Ошибка загрузки достижений');
        console.error('[ACHIEVEMENTS] Error:', result.error);
      }
    } catch (err) {
      console.error('Error loading achievements:', err);
      setError('Ошибка загрузки данных');
    } finally {
      setLoading(false);
    }
  }, [username]);

  // Обновление прогресса достижения
  const updateProgress = useCallback(async (achievementId: string, progress: number, action?: string) => {
    if (!username) return;

    try {
      const response = await fetch('/api/gamification/achievements/progress', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username,
          achievementId,
          progress,
          action
        }),
      });

      const result = await response.json();

      if (result.success) {
        // Обновляем локальное состояние
        setAchievements(prev => prev.map(achievement => 
          achievement.id === achievementId 
            ? { 
                ...achievement, 
                progress: result.data.progress,
                completed: result.data.completed 
              }
            : achievement
        ));

        // Если достижение выполнено, показываем уведомление
        if (result.data.completed && result.data.reward) {
          const achievement = achievements.find(a => a.id === achievementId);
          if (achievement) {
            // Здесь можно вызвать событие для показа уведомления
            window.dispatchEvent(new CustomEvent('achievementCompleted', {
              detail: { achievement, reward: result.data.reward }
            }));
          }
        }
      } else {
        console.error('Error updating progress:', result.error);
      }
    } catch (err) {
      console.error('Error updating achievement progress:', err);
    }
  }, [username, achievements]);

  // Получение награды
  const claimReward = useCallback(async (achievementId: string): Promise<{ success: boolean; xpGained?: number }> => {
    if (!username) return { success: false };

    // Находим достижение для получения информации о награде
    const achievement = achievements.find(a => a.id === achievementId);
    if (!achievement) {
      console.error('Achievement not found:', achievementId);
      return { success: false };
    }

    try {
      const response = await fetch('/api/gamification/claim-reward', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username,
          achievementId,
          rewardType: achievement.reward.type,
          rewardValue: achievement.reward.value
        }),
      });

      const result = await response.json();

      if (result.success) {
        // Обновляем локальное состояние
        setAchievements(prev => prev.map(achievement => 
          achievement.id === achievementId 
            ? { ...achievement, claimed: true }
            : achievement
        ));

        toast.success(result.message || 'Награда получена!');
        
        // Вычисляем полученный XP
        let xpGained = 0;
        if (achievement.reward.type === 'status_points') {
          xpGained = achievement.reward.value;
        } else if (achievement.reward.type === 'subscription_days') {
          // Если в сообщении есть информация о конвертации, извлекаем XP
          const xpMatch = result.message.match(/(\d+) XP/);
          if (xpMatch) {
            xpGained = parseInt(xpMatch[1]);
          } else {
            // Если конвертации не было, XP = 0 (получены дни подписки)
            xpGained = 0;
          }
        }
        
        // Обновляем достижения через небольшую задержку для отображения изменений
        setTimeout(() => {
          refreshAchievements();
        }, 1000);
        
        return { success: true, xpGained };
      } else {
        toast.error(result.error || 'Ошибка получения награды');
        return { success: false };
      }
    } catch (err) {
      console.error('Error claiming reward:', err);
      toast.error('Ошибка получения награды');
      return { success: false };
    }
  }, [username, achievements, refreshAchievements]);

  // Получение достижений по категории
  const getAchievementsByCategory = useCallback((categoryId: string): Achievement[] => {
    if (!achievements || !Array.isArray(achievements)) return [];
    return achievements.filter(achievement => achievement.category === categoryId);
  }, [achievements]);

  // Подсчет выполненных достижений
  const getCompletedCount = useCallback((): number => {
    if (!achievements || !Array.isArray(achievements)) return 0;
    return achievements.filter(achievement => achievement.completed).length;
  }, [achievements]);

  // Расчет общей ценности наград
  const getTotalRewardValue = useCallback((): number => {
    if (!achievements || !Array.isArray(achievements)) return 0;
    return achievements
      .filter(achievement => achievement.completed)
      .reduce((total, achievement) => {
        if (achievement.reward?.type === 'subscription_days') {
          return total + achievement.reward.value;
        } else if (achievement.reward?.type === 'status_points') {
          return total + (achievement.reward.value / 100); // 100 XP = 1 день
        }
        return total;
      }, 0);
  }, [achievements]);

  // Загружаем достижения при монтировании компонента
  useEffect(() => {
    refreshAchievements();
  }, [refreshAchievements]);

  return {
    achievements,
    categories,
    loading,
    error,
    refreshAchievements,
    updateProgress,
    claimReward,
    getAchievementsByCategory,
    getCompletedCount,
    getTotalRewardValue
  };
}