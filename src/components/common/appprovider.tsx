'use client';

import { ReactNode, useEffect, useState } from 'react';
import { AppContext } from '@/lib/context';
import { User, SystemStats } from '@/lib/api';
import { MarzbanAPI } from '@/lib/api';
import { useTelegramUser } from '@/lib/telegram';
import { LoadingScreen } from './loadingscreen';
import { ThemeProvider } from 'next-themes';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

interface AppProviderProps {
  children: ReactNode;
}

export function AppProvider({ children }: AppProviderProps) {
  const [queryClient] = useState(() => new QueryClient());
  const [api] = useState(() => new MarzbanAPI());
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [systemStats, setSystemStats] = useState<SystemStats | null>(null);
  const telegramUser = useTelegramUser();

  // Проверка аутентификации при загрузке
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Проверяем, есть ли сохраненный токен
        const isAuth = await api.isAuthenticated();
        setIsAuthenticated(isAuth);

        if (isAuth) {
          // Если пользователь авторизован как админ, загружаем системную статистику
          try {
            const stats = await api.getSystemStats();
            setSystemStats(stats);
            setIsAdmin(true);
          } catch (error) {
            console.error('Ошибка при загрузке системной статистики:', error);
            setIsAdmin(false);
          }

          // Пытаемся найти пользователя по Telegram ID или username
          if (telegramUser) {
            try {
              // Сначала пробуем найти по Telegram ID
              if (telegramUser.user && telegramUser.user.id) {
                const usersResult = await api.getUsers();
                if (!usersResult) return;
                
                const telegramId = telegramUser.user.id;
                const userByTelegramId = usersResult.users.find(
                  (u) => u.note && u.note.includes(String(telegramId))
                );
                
                if (userByTelegramId) {
                  const userData = await api.getUser(userByTelegramId.username);
                  setCurrentUser(userData);
                } else {
                  // Если не нашли по ID, пробуем по username (без @)
                  const username = telegramUser.user.username?.replace('@', '');
                  if (username) {
                    try {
                      const userData = await api.getUser(username);
                      setCurrentUser(userData);
                    } catch (error) {
                      console.error('Пользователь не найден по username:', error);
                    }
                  }
                }
              }
            } catch (error) {
              console.error('Ошибка при поиске пользователя:', error);
            }
          }
        }
      } catch (error) {
        console.error('Ошибка при проверке аутентификации:', error);
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [api, telegramUser]);

  // Функция для входа в систему
  const login = async (username: string, password: string) => {
    try {
      await api.login(username, password);
      setIsAuthenticated(true);
      
      // Проверяем, является ли пользователь администратором
      try {
        const stats = await api.getSystemStats();
        setSystemStats(stats);
        setIsAdmin(true);
      } catch (error) {
        console.error('Ошибка при загрузке системной статистики:', error);
        setIsAdmin(false);
      }
      
      return true;
    } catch (error) {
      console.error('Ошибка при входе:', error);
      return false;
    }
  };

  // Функция для выхода из системы
  const logout = async () => {
    try {
      await api.logout();
    } catch (error) {
      console.error('Ошибка при выходе:', error);
    } finally {
      setIsAuthenticated(false);
      setCurrentUser(null);
      setIsAdmin(false);
      setSystemStats(null);
    }
  };

  // Функция для обновления данных пользователя
  const refreshUserData = async () => {
    if (!currentUser || !isAuthenticated) return;
    
    try {
      const userData = await api.getUser(currentUser.username);
      setCurrentUser(userData);
    } catch (error) {
      console.error('Ошибка при обновлении данных пользователя:', error);
    }
  };

  // Функция для обновления системной статистики
  const refreshSystemStats = async () => {
    if (!isAdmin || !isAuthenticated) return;
    
    try {
      const stats = await api.getSystemStats();
      setSystemStats(stats);
    } catch (error) {
      console.error('Ошибка при обновлении системной статистики:', error);
    }
  };

  // Контекст приложения
  const contextValue = {
    isAuthenticated,
    isAdmin,
    currentUser,
    telegramUser,
    systemStats,
    loading,
    api,
    login,
    logout,
    refreshUserData,
    refreshSystemStats,
  };

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} forcedTheme="dark">
        <AppContext.Provider value={contextValue}>
          {children}
        </AppContext.Provider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}