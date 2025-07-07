'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { marzbanAPI, User, SystemStats } from './api';
import { useTelegramUser, TelegramUser } from './telegram';
import { toast } from 'sonner';

interface AppContextType {
  isAuthenticated: boolean;
  isAdmin: boolean;
  currentUser: User | null;
  telegramUser: TelegramUser | null;
  systemStats: SystemStats | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  refreshUserData: () => Promise<void>;
  refreshSystemStats: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [systemStats, setSystemStats] = useState<SystemStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const { user: telegramUser } = useTelegramUser();

  // Проверка авторизации при загрузке
  useEffect(() => {
    const checkAuth = async () => {
      const isAuth = marzbanAPI.isAuthenticated();
      setIsAuthenticated(isAuth);

      if (isAuth) {
        // Если пользователь авторизован как админ
        if (localStorage.getItem('is_admin') === 'true') {
          setIsAdmin(true);
          await refreshSystemStats();
        } else {
          // Если обычный пользователь, пытаемся получить его данные
          await refreshUserData();
        }
      }

      setLoading(false);
    };

    checkAuth();
  }, [refreshSystemStats, refreshUserData]);

  // Автоматическая попытка получить данные пользователя по его Telegram username
  useEffect(() => {
    const autoLogin = async () => {
      if (!isAuthenticated && telegramUser?.username && !loading) {
        try {
          const userData = await marzbanAPI.getUser(telegramUser.username);
          if (userData) {
            setCurrentUser(userData);
            setIsAuthenticated(true);
            setIsAdmin(false);
            toast.success('Авторизация успешна');
          }
        } catch (error) {
          console.error('Auto login error:', error);
        }
      }
    };

    autoLogin();
  }, [telegramUser, isAuthenticated, loading]);

  // Функция для входа
  const login = async (username: string, password: string): Promise<boolean> => {
    setLoading(true);
    try {
      const success = await marzbanAPI.login(username, password);
      if (success) {
        setIsAuthenticated(true);
        
        // Проверяем, является ли пользователь админом
        if (username === 'admin' || username === 'admin2') {
          setIsAdmin(true);
          localStorage.setItem('is_admin', 'true');
          await refreshSystemStats();
        } else {
          setIsAdmin(false);
          localStorage.removeItem('is_admin');
          const userData = await marzbanAPI.getUser(username);
          setCurrentUser(userData);
        }
        
        toast.success('Вход выполнен успешно');
        return true;
      } else {
        toast.error('Ошибка входа. Проверьте логин и пароль');
        return false;
      }
    } catch (error) {
      console.error('Login error:', error);
      toast.error('Произошла ошибка при входе');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Функция для выхода
  const logout = () => {
    marzbanAPI.logout();
    setIsAuthenticated(false);
    setIsAdmin(false);
    setCurrentUser(null);
    setSystemStats(null);
    localStorage.removeItem('is_admin');
    toast.info('Выход выполнен');
  };

  // Обновление данных пользователя
  const refreshUserData = useCallback(async () => {
    if (!isAuthenticated || isAdmin) return;

    try {
      if (telegramUser?.username) {
        const userData = await marzbanAPI.getUser(telegramUser.username);
        setCurrentUser(userData);
      }
    } catch (error) {
      console.error('Error refreshing user data:', error);
      toast.error('Ошибка при обновлении данных пользователя');
    }
  }, [isAuthenticated, isAdmin, telegramUser]);

  // Обновление системной статистики
  const refreshSystemStats = useCallback(async () => {
    if (!isAuthenticated || !isAdmin) return;

    try {
      const stats = await marzbanAPI.getSystemStats();
      setSystemStats(stats);
    } catch (error) {
      console.error('Error refreshing system stats:', error);
      toast.error('Ошибка при обновлении системной статистики');
    }
  }, [isAuthenticated, isAdmin]);

  const value = {
    isAuthenticated,
    isAdmin,
    currentUser,
    telegramUser,
    systemStats,
    loading,
    login,
    logout,
    refreshUserData,
    refreshSystemStats,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}