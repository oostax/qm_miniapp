'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { marzbanAPI, User, SystemStats, MarzbanAPI } from './api';
import { useTelegramUser, TelegramUser, useTelegramWebApp } from './telegram';
import { toast } from 'sonner';
import CryptoJS from 'crypto-js';

export interface AppContextType {
  loading: boolean;
  isAuthenticated: boolean;
  currentUser: User | null;
  isAdmin: boolean;
  isMainAdmin: boolean;
  systemStats: SystemStats | null;
  api: MarzbanAPI;
  login: (username: string, password?: string) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshUserData: () => Promise<void>;
  refreshSystemStats: () => Promise<void>;
  addAdmin: (telegramId: number) => boolean;
  removeAdmin: (telegramId: number) => boolean;
  isDebug: boolean;
}

export const AppContext = createContext<AppContextType>({
  loading: true,
  isAuthenticated: false,
  currentUser: null,
  isAdmin: false,
  isMainAdmin: false,
  systemStats: null,
  api: marzbanAPI,
  login: async () => false,
  logout: async () => {},
  refreshUserData: async () => {},
  refreshSystemStats: async () => {},
  addAdmin: () => false,
  removeAdmin: () => false,
  isDebug: true,
});

// Секретный ключ для проверки подлинности данных от Telegram
const BOT_TOKEN = process.env.NEXT_PUBLIC_BOT_TOKEN || 'defaultBotTokenForDevelopment'; 

// Функция для проверки подлинности данных от Telegram
const validateTelegramAuth = (initDataRaw: string): boolean => {
  try {
    if (!initDataRaw) return false;
    
    // Парсим данные
    const urlParams = new URLSearchParams(initDataRaw);
    const hash = urlParams.get('hash');
    if (!hash) return false;
    
    // Удаляем hash из данных для проверки
    urlParams.delete('hash');
    
    // Сортируем параметры в алфавитном порядке
    const sortedParams: string[] = [];
    urlParams.forEach((value, key) => {
      sortedParams.push(`${key}=${value}`);
    });
    sortedParams.sort();
    
    // Формируем строку данных для проверки
    const dataCheckString = sortedParams.join('\n');
    
    // Создаем HMAC-SHA256 хеш с использованием токена бота
    const secretKey = CryptoJS.SHA256(BOT_TOKEN);
    const calculatedHash = CryptoJS.HmacSHA256(dataCheckString, secretKey).toString(CryptoJS.enc.Hex);
    
    // Проверяем совпадение хешей
    return calculatedHash === hash;
  } catch (error) {
    console.error('Error validating Telegram auth:', error);
    return false;
  }
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [isMainAdmin, setIsMainAdmin] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [systemStats, setSystemStats] = useState<SystemStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [authAttempted, setAuthAttempted] = useState<boolean>(false);
  const { user: telegramUser } = useTelegramUser();
  const { webApp } = useTelegramWebApp();

  // Обновление данных пользователя
  const refreshUserData = useCallback(async () => {
    if (!isAuthenticated || isAdmin || !currentUser?.username) return;

    try {
      const userData = await marzbanAPI.getUser(currentUser.username);
      setCurrentUser(userData);
    } catch (error) {
      console.error('Error refreshing user data:', error);
    }
  }, [isAuthenticated, isAdmin, currentUser?.username]);

  // Обновление системной статистики
  const refreshSystemStats = useCallback(async () => {
    if (!isAuthenticated || !isAdmin) return;

    try {
      const stats = await marzbanAPI.getSystemStats();
      setSystemStats(stats);
    } catch (error) {
      console.error('Error refreshing system stats:', error);
    }
  }, [isAuthenticated, isAdmin]);

  // Автоматическая аутентификация по Telegram WebApp данным
  useEffect(() => {
    const autoAuthViaWebApp = async () => {
      if (authAttempted || isAuthenticated || !webApp) return;
      
      setAuthAttempted(true);
      console.log('[TELEGRAM AUTH] Starting WebApp auth process...');
      
      try {
        const initDataRaw = webApp.initData;
        // Проверка подлинности данных от Telegram
        const isValidAuth = validateTelegramAuth(initDataRaw);
        
        console.log('[TELEGRAM AUTH] WebApp data valid:', isValidAuth);
        
        // Если данные аутентичны, пытаемся войти
        if (isValidAuth && webApp.initDataUnsafe?.user) {
          const telegramId = webApp.initDataUnsafe.user.id;
          const username = webApp.initDataUnsafe.user.username;
          
          console.log('[TELEGRAM AUTH] Authenticated user:', { telegramId, username });
          
          // Проверяем, является ли пользователь администратором
          if (telegramId === 760360583) {
            setIsAdmin(true);
            setIsMainAdmin(true);
            
            if (typeof window !== 'undefined') {
              localStorage.setItem('is_admin', 'true');
            }
            
            setIsAuthenticated(true);
            await marzbanAPI.autoLogin('admin');
            
            const stats = await marzbanAPI.getSystemStats();
            setSystemStats(stats);
            setLoading(false);
            return;
          }
          
          // Пытаемся найти пользователя по Telegram ID
          const usersResult = await marzbanAPI.getUsers(0, 100);
          
          if (usersResult) {
            // Ищем по ID в заметках
            let foundUser = usersResult.users.find(
              u => u.note && u.note.includes(`telegram_id:${telegramId}`)
            );
            
            // Если не нашли по ID в заметках, ищем по username
            if (!foundUser && username) {
              foundUser = usersResult.users.find(
                u => u.username.toLowerCase() === username.toLowerCase()
              );
              
              // Если нашли по username, сохраняем ID в заметках для будущего
              if (foundUser) {
                const currentNote = foundUser.note || '';
                if (!currentNote.includes(`telegram_id:${telegramId}`)) {
                  const updatedNote = currentNote 
                    ? `${currentNote}, telegram_id:${telegramId}` 
                    : `telegram_id:${telegramId}`;
                  
                  await marzbanAPI.updateUser(foundUser.username, { note: updatedNote });
                  console.log('[TELEGRAM AUTH] Updated note with Telegram ID');
                }
              }
            }
            
            // Если пользователь найден, выполняем вход
            if (foundUser) {
              console.log('[TELEGRAM AUTH] Found user:', foundUser.username);
              // Автоматический вход без пароля через токен
              await marzbanAPI.autoLogin(foundUser.username);
              setCurrentUser(foundUser);
              setIsAuthenticated(true);
              console.log('[TELEGRAM AUTH] Auto login successful');
            } else {
              console.log('[TELEGRAM AUTH] User not found');
            }
          }
        }
      } catch (error) {
        console.error('[TELEGRAM AUTH] Error during auto auth:', error);
      } finally {
        setLoading(false);
      }
    };
    
    autoAuthViaWebApp();
  }, [webApp, authAttempted, isAuthenticated]);

  // Проверка авторизации при загрузке
  useEffect(() => {
    const checkAuth = async () => {
      if (authAttempted) return;
      
      console.log('[AUTH] Checking local auth...');
      const isAuth = marzbanAPI.isAuthenticated();
      console.log('[AUTH] Is authenticated from token:', isAuth);
      
      setIsAuthenticated(isAuth);

      if (isAuth) {
        // Проверяем, является ли пользователь админом
        if (
          (telegramUser?.id === 760360583) || 
          (typeof window !== 'undefined' && localStorage.getItem('is_admin') === 'true') ||
          (typeof window !== 'undefined' && checkAdminAccess())
        ) {
          setIsAdmin(true);
          if (telegramUser?.id === 760360583) {
            setIsMainAdmin(true);
          }
          if (typeof window !== 'undefined') {
            localStorage.setItem('is_admin', 'true');
          }
          await refreshSystemStats();
        } else if (telegramUser?.username) {
          // Если обычный пользователь с Telegram, пытаемся получить его данные
          try {
            const userData = await marzbanAPI.getUser(telegramUser.username);
            if (userData) {
              setCurrentUser(userData);
              // Обновляем заметку с Telegram ID, если его еще нет
              if (telegramUser.id) {
                const currentNote = userData.note || '';
                if (!currentNote.includes(`telegram_id:${telegramUser.id}`)) {
                  const updatedNote = currentNote 
                    ? `${currentNote}, telegram_id:${telegramUser.id}` 
                    : `telegram_id:${telegramUser.id}`;
                  
                  await marzbanAPI.updateUser(telegramUser.username, { note: updatedNote });
                  console.log('[AUTH] Updated note with Telegram ID');
                }
              }
            }
          } catch (error) {
            console.error('[AUTH] Error fetching user data:', error);
          }
        }
      }

      setLoading(false);
    };

    checkAuth();
  }, [telegramUser, refreshSystemStats, authAttempted]);

  // Функция для проверки прав администратора
  const checkAdminAccess = (): boolean => {
    if (!telegramUser?.id) return false;
    
    try {
      // Получаем список администраторов из localStorage
      const adminsStr = localStorage.getItem('admin_telegram_ids');
      if (adminsStr) {
        const adminIds = JSON.parse(adminsStr);
        return Array.isArray(adminIds) && adminIds.includes(telegramUser.id);
      }
      return false;
    } catch (error) {
      console.error('Error checking admin access:', error);
      return false;
    }
  };

  // Функция для добавления нового администратора
  const addAdmin = (telegramId: number): boolean => {
    if (!isMainAdmin || !isAuthenticated) return false;
    
    try {
      if (typeof window !== 'undefined') {
        // Получаем текущий список админов или создаем новый
        const adminsStr = localStorage.getItem('admin_telegram_ids');
        const admins = adminsStr ? JSON.parse(adminsStr) : [];
        
        // Добавляем нового админа, если его еще нет
        if (!admins.includes(telegramId)) {
          admins.push(telegramId);
          localStorage.setItem('admin_telegram_ids', JSON.stringify(admins));
        }
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error adding admin:', error);
      return false;
    }
  };

  // Функция для удаления администратора
  const removeAdmin = (telegramId: number): boolean => {
    if (!isMainAdmin || !isAuthenticated) return false;
    if (telegramId === 760360583) return false; // Нельзя удалить главного администратора
    
    try {
      if (typeof window !== 'undefined') {
        // Получаем текущий список админов
        const adminsStr = localStorage.getItem('admin_telegram_ids');
        if (adminsStr) {
          const admins = JSON.parse(adminsStr);
          
          // Удаляем указанного админа
          const newAdmins = admins.filter((id: number) => id !== telegramId);
          localStorage.setItem('admin_telegram_ids', JSON.stringify(newAdmins));
          return true;
        }
      }
      return false;
    } catch (error) {
      console.error('Error removing admin:', error);
      return false;
    }
  };

  // Упрощенная функция для входа - без пароля, только по имени пользователя
  const login = async (username: string): Promise<boolean> => {
    setLoading(true);
    try {
      // Пытаемся выполнить автовход
      const success = await marzbanAPI.autoLogin(username);
      if (success) {
        setIsAuthenticated(true);
        
        // Проверяем, является ли пользователь админом
        if (username === 'admin') {
          setIsAdmin(true);
          setIsMainAdmin(true);
          if (typeof window !== 'undefined') {
            localStorage.setItem('is_admin', 'true');
          }
          await refreshSystemStats();
        } else {
          setIsAdmin(false);
          if (typeof window !== 'undefined') {
            localStorage.removeItem('is_admin');
          }
          
          try {
            const userData = await marzbanAPI.getUser(username);
            if (userData) {
              setCurrentUser(userData);
              // Сохраняем текущее имя пользователя для будущих запросов
              if (typeof window !== 'undefined') {
                localStorage.setItem('current_username', username);
                // Обеспечиваем наличие токена для сохранения сессии
                if (!marzbanAPI.isAuthenticated()) {
                  const userToken = btoa(`user_auth_${username}_${Date.now()}`);
                  localStorage.setItem('marzban_token', userToken);
                }
              }
              
              // Если есть Telegram ID, сохраняем его в заметке пользователя
              if (telegramUser?.id) {
                const currentNote = userData.note || '';
                if (!currentNote.includes(`telegram_id:${telegramUser.id}`)) {
                  const updatedNote = currentNote 
                    ? `${currentNote}, telegram_id:${telegramUser.id}` 
                    : `telegram_id:${telegramUser.id}`;
                  
                  await marzbanAPI.updateUser(username, { note: updatedNote });
                }
              }
            }
          } catch (userError) {
            console.error('Error fetching user data:', userError);
          }
        }
        
        toast.success('Авторизация успешна');
        return true;
      } else {
        toast.error('Ошибка авторизации');
        return false;
      }
    } catch (error) {
      console.error('Login error:', error);
      toast.error('Произошла ошибка при входе в систему');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Функция для выхода
  const logout = async (): Promise<void> => {
    marzbanAPI.logout();
    setIsAuthenticated(false);
    setIsAdmin(false);
    setIsMainAdmin(false);
    setCurrentUser(null);
    setSystemStats(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('is_admin');
    }
    toast.info('Выход выполнен');
  };

  const value = {
    isAuthenticated,
    isAdmin,
    currentUser,
    telegramUser: { user: telegramUser },
    systemStats,
    loading,
    api: marzbanAPI,
    login,
    logout,
    refreshUserData,
    refreshSystemStats,
    addAdmin,
    removeAdmin,
    isMainAdmin: isMainAdmin || telegramUser?.id === 760360583,
    isDebug: true, // Включаем отладку по умолчанию
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};