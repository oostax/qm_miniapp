'use client';

import { useState, useEffect, useCallback } from 'react';

interface UserXPData {
  totalXP: number;
  currentLevel: number;
  nextLevelXP: number;
  progressToNextLevel: number;
  rank: {
    name: string;
    color: string;
  };
  breakdown: {
    trafficXP: number;
    achievementXP: number;
    feedbackXP: number;
    trafficGB: number;
  };
}

interface UseUserXPReturn {
  xpData: UserXPData | null;
  loading: boolean;
  error: string | null;
  refreshXP: () => Promise<void>;
}

export function useUserXP(username?: string): UseUserXPReturn {
  const [xpData, setXpData] = useState<UserXPData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Загрузка XP данных
  const refreshXP = useCallback(async () => {
    if (!username) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`/api/gamification/user-xp?username=${username}`);
      const result = await response.json();

      if (result.success) {
        setXpData(result.data);
      } else {
        setError(result.error || 'Ошибка загрузки XP данных');
      }
    } catch (err) {
      console.error('Error loading user XP:', err);
      setError('Ошибка загрузки данных');
    } finally {
      setLoading(false);
    }
  }, [username]);

  // Загружаем XP при монтировании компонента
  useEffect(() => {
    refreshXP();
  }, [refreshXP]);

  // Автоматическое обновление XP каждые 30 секунд для отслеживания изменений трафика
  useEffect(() => {
    if (!username) return;

    const interval = setInterval(() => {
      refreshXP();
    }, 30000); // 30 секунд

    return () => clearInterval(interval);
  }, [username, refreshXP]);

  return {
    xpData,
    loading,
    error,
    refreshXP
  };
}