'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { marzbanAPI, User, SystemStats, MarzbanAPI } from './api';
import { useTelegramUser, TelegramUser, useTelegramWebApp } from './telegram';
import { AuthService } from './auth';
import { toast } from 'sonner';
import CryptoJS from 'crypto-js';

export interface AppContextType {
  loading: boolean;
  userDataLoading: boolean;
  isAuthenticated: boolean;
  currentUser: User | null;
  isAdmin: boolean;
  isMainAdmin: boolean;
  systemStats: SystemStats | null;
  api: MarzbanAPI;
  login: (username: string, password?: string) => Promise<boolean>;
  loginBySubscriptionUrl: (subscriptionUrl: string) => Promise<boolean>;
  logout: () => Promise<void>;
  clearLocalData: () => void;
  refreshUserData: () => Promise<void>;
  refreshSystemStats: () => Promise<void>;
  updateUsername: (newUsername: string) => Promise<void>;
  addAdmin: (telegramId: number) => boolean;
  removeAdmin: (telegramId: number) => boolean;
  createPayment: (planId: string) => Promise<string | null>;
  isDebug: boolean;
}

export const AppContext = createContext<AppContextType>({
  loading: true,
  userDataLoading: true,
  isAuthenticated: false,
  currentUser: null,
  isAdmin: false,
  isMainAdmin: false,
  systemStats: null,
  api: marzbanAPI,
  login: async () => false,
  loginBySubscriptionUrl: async () => false,
  logout: async () => {},
  clearLocalData: () => {},
  refreshUserData: async () => {},
  refreshSystemStats: async () => {},
  updateUsername: async () => {},
  addAdmin: () => false,
  removeAdmin: () => false,
  createPayment: async () => null,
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
  const [userDataLoading, setUserDataLoading] = useState<boolean>(true);
  const [authAttempted, setAuthAttempted] = useState<boolean>(false);
  const { user: telegramUser } = useTelegramUser();
  const { webApp } = useTelegramWebApp();

  // Обновление данных пользователя
  const refreshUserData = useCallback(async () => {
    if (!isAuthenticated) {
      setUserDataLoading(false);
      return;
    }

    setUserDataLoading(true);
    try {
      // Если есть имя пользователя, загружаем полные данные
      const username = currentUser?.username || (typeof window !== 'undefined' ? localStorage.getItem('current_username') : null);
      
      if (username) {
        console.log('[CONTEXT] Обновление данных пользователя:', username);
        const userData = await marzbanAPI.getUserSubscriptionInfo(username);
        if (userData) {
          setCurrentUser(userData);
          console.log('[CONTEXT] Данные пользователя обновлены. Трафик:', userData.used_traffic);
        }
      }
    } catch (error) {
      console.error('Error refreshing user data:', error);
    } finally {
      setUserDataLoading(false);
    }
  }, [isAuthenticated, currentUser?.username]);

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
      if (authAttempted || isAuthenticated) {
        setLoading(false);
        return;
      }
      
      setAuthAttempted(true);
      console.log('[TELEGRAM AUTH] Starting WebApp auth process...');
      
      try {
        // Если нет WebApp, пытаемся проверить локальную авторизацию
        if (!webApp) {
          console.log('[TELEGRAM AUTH] No WebApp, checking local auth...');
          const isAuth = marzbanAPI.isAuthenticated();
          console.log('[TELEGRAM AUTH] Local auth status:', isAuth);
          
          if (isAuth) {
            setIsAuthenticated(true);
            // Пытаемся получить имя пользователя из localStorage
            const username = typeof window !== 'undefined' ? localStorage.getItem('current_username') : null;
            if (username) {
              try {
                const userData = await marzbanAPI.getUserSubscriptionInfo(username);
                if (userData) {
                  setCurrentUser(userData);
                }
              } catch (error) {
                console.error('[TELEGRAM AUTH] Error fetching user data:', error);
              } finally {
                setUserDataLoading(false);
              }
            } else {
              setUserDataLoading(false);
            }
          } else {
            setUserDataLoading(false);
          }
          setLoading(false);
          return;
        }
        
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
          
          // Используем новый сервис авторизации для поиска пользователя
          const foundUser = await AuthService.findUserByTelegramId(telegramId);
          
          if (foundUser) {
            console.log('[TELEGRAM AUTH] Found user:', foundUser.username);
            // Автоматический вход без пароля через токен
            await marzbanAPI.autoLogin(foundUser.username);
            setCurrentUser(foundUser);
            setIsAuthenticated(true);
            setUserDataLoading(false);
            console.log('[TELEGRAM AUTH] Auto login successful');
          } else {
            console.log('[TELEGRAM AUTH] User not found');
            setUserDataLoading(false);
          }
        } else {
          // Если WebApp данные недействительны, проверяем локальную авторизацию
          console.log('[TELEGRAM AUTH] WebApp data invalid, checking local auth...');
          const isAuth = marzbanAPI.isAuthenticated();
          console.log('[TELEGRAM AUTH] Local auth status:', isAuth);
          
          if (isAuth) {
            setIsAuthenticated(true);
            const username = typeof window !== 'undefined' ? localStorage.getItem('current_username') : null;
            if (username) {
              try {
                const userData = await marzbanAPI.getUserSubscriptionInfo(username);
                if (userData) {
                  setCurrentUser(userData);
                }
              } catch (error) {
                console.error('[TELEGRAM AUTH] Error fetching user data:', error);
              } finally {
                setUserDataLoading(false);
              }
            } else {
              setUserDataLoading(false);
            }
          } else {
            setUserDataLoading(false);
          }
        }
      } catch (error) {
        console.error('[TELEGRAM AUTH] Error during auto auth:', error);
      } finally {
        setLoading(false);
      }
    };
    
    // Добавляем небольшую задержку для избежания гонки условий
    const timer = setTimeout(autoAuthViaWebApp, 100);
    return () => clearTimeout(timer);
  }, [webApp, authAttempted, isAuthenticated]);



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
    setUserDataLoading(true);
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
          setUserDataLoading(false);
        } else {
          setIsAdmin(false);
          if (typeof window !== 'undefined') {
            localStorage.removeItem('is_admin');
          }
          
          try {
            // Получаем свежие данные пользователя
            const userData = await marzbanAPI.getUserSubscriptionInfo(username);
            if (userData) {
              setCurrentUser(userData);
              console.log('[LOGIN] Данные пользователя обновлены:', userData.username, 'Трафик:', userData.used_traffic);
              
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
          } finally {
            setUserDataLoading(false);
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

  // Функция для авторизации по ссылке подписки
  const loginBySubscriptionUrl = async (subscriptionUrl: string): Promise<boolean> => {
    setLoading(true);
    setUserDataLoading(true);
    try {
      const response = await fetch('/api/auth/subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ subscriptionUrl }),
      });
      
      const result = await response.json();
      
      if (result.success && result.user) {
        setIsAuthenticated(true);
        setCurrentUser(result.user);
        setIsAdmin(false);
        setIsMainAdmin(false);
        
        if (typeof window !== 'undefined') {
          localStorage.setItem('current_username', result.user.username);
          // Создаем токен для сохранения сессии
          const userToken = btoa(`subscription_auth_${result.user.username}_${Date.now()}`);
          localStorage.setItem('marzban_token', userToken);
        }
        
        // Принудительно обновляем данные пользователя после авторизации
        try {
          const freshUserData = await marzbanAPI.getUserSubscriptionInfo(result.user.username);
          if (freshUserData) {
            setCurrentUser(freshUserData);
            console.log('[LOGIN] Данные пользователя обновлены после авторизации по ссылке:', freshUserData.used_traffic);
          }
        } catch (error) {
          console.error('Error refreshing user data after subscription login:', error);
        }
        
        setUserDataLoading(false);
        
        toast.success('Авторизация по ссылке подписки успешна');
        return true;
      } else {
        toast.error(result.error || 'Ошибка авторизации по ссылке подписки');
        return false;
      }
    } catch (error) {
      console.error('Login by subscription URL error:', error);
      toast.error('Произошла ошибка при авторизации');
      return false;
    } finally {
      setLoading(false);
      setUserDataLoading(false);
    }
  };

  // Функция для создания платежа
  const createPayment = async (planId: string): Promise<string | null> => {
    console.log('[CONTEXT] Создание платежа для плана:', planId);
    console.log('[CONTEXT] Telegram User:', telegramUser);
    
    try {
      // Для тестирования используем фиктивный Telegram ID, если реальный недоступен
      const testTelegramId = 123456789; // Тестовый ID
      const actualTelegramId = telegramUser?.id || testTelegramId;
      
      if (!actualTelegramId) {
        console.error('[CONTEXT] Отсутствует Telegram ID');
        toast.error('Не удалось получить Telegram ID');
        return null;
      }
      
      if (!telegramUser?.id) {
        console.warn('[CONTEXT] Используется тестовый Telegram ID:', testTelegramId);
        toast.info('Режим тестирования - используется тестовый ID');
      }
      
      console.log('[CONTEXT] Отправляем запрос на создание платежа...');
      const response = await fetch('/api/tribute/create-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          planId, 
          telegramId: actualTelegramId 
        }),
      });
      
      console.log('[CONTEXT] Статус ответа:', response.status);
      const result = await response.json();
      console.log('[CONTEXT] Результат:', result);
      
      if (result.success && result.paymentUrl) {
        console.log('[CONTEXT] Платеж создан успешно');
        toast.success('Платеж создан, перенаправляем на оплату...');
        return result.paymentUrl;
      } else {
        console.error('[CONTEXT] Ошибка создания платежа:', result.error);
        toast.error(result.error || 'Ошибка создания платежа');
        return null;
      }
    } catch (error) {
      console.error('[CONTEXT] Исключение при создании платежа:', error);
      toast.error('Произошла ошибка при создании платежа');
      return null;
    }
  };

  // Функция для обновления отображаемого имени пользователя
  const updateUsername = async (newDisplayName: string): Promise<void> => {
    try {
      if (!currentUser?.username) {
        throw new Error('Текущий пользователь не найден');
      }

      // Обновляем отображаемое имя локально
      const response = await fetch('/api/settings/update-display-name', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          currentUsername: currentUser.username,
          newDisplayName 
        })
      });

      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.error || 'Ошибка обновления отображаемого имени');
      }

      // Сохраняем отображаемое имя в localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem(`display_name_${currentUser.username}`, newDisplayName);
      }

      // Также сохраняем отображаемое имя в заметках пользователя Marzban для рейтинга
      try {
        await marzbanAPI.autoLogin(process.env.NEXT_PUBLIC_ADMIN_USERNAME || 'admin2');
        const userData = await marzbanAPI.getUser(currentUser.username);
        
        if (userData) {
          const currentNote = userData.note || '';
          
          // Удаляем старое отображаемое имя, если есть
          const noteWithoutDisplayName = currentNote.replace(/display_name:[^,\n]+[,\n]?/g, '');
          
          // Добавляем новое отображаемое имя
          const updatedNote = noteWithoutDisplayName 
            ? `${noteWithoutDisplayName}, display_name:${newDisplayName}`
            : `display_name:${newDisplayName}`;
          
          await marzbanAPI.updateUser(currentUser.username, { note: updatedNote });
          console.log('[CONTEXT] Отображаемое имя сохранено в заметках Marzban для рейтинга');
        }
      } catch (marzbanError) {
        console.warn('[CONTEXT] Не удалось сохранить отображаемое имя в Marzban, но локальное обновление прошло успешно:', marzbanError);
      }
      
      // Обновляем текущего пользователя с новым отображаемым именем
      setCurrentUser(prev => prev ? {
        ...prev,
        displayName: newDisplayName // Добавляем поле для отображаемого имени
      } : null);
      
      console.log('[CONTEXT] Отображаемое имя пользователя обновлено:', newDisplayName);
      toast.success('Отображаемое имя обновлено в приложении');
    } catch (error) {
      console.error('Error updating display name:', error);
      toast.error('Ошибка обновления отображаемого имени');
      throw error;
    }
  };

  // Функция для очистки локальных данных (для мини-приложения просмотра)
  const clearLocalData = (): void => {
    setIsAuthenticated(false);
    setIsAdmin(false);
    setIsMainAdmin(false);
    setCurrentUser(null);
    setSystemStats(null);
    setUserDataLoading(false);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('is_admin');
      localStorage.removeItem('current_username');
      localStorage.removeItem('marzban_token');
    }
    toast.info('Локальные данные очищены');
  };

  // Функция для выхода (для админ-панели)
  const logout = async (): Promise<void> => {
    marzbanAPI.logout();
    clearLocalData();
    toast.info('Выход выполнен');
  };

  const value = {
    isAuthenticated,
    isAdmin,
    currentUser,
    telegramUser,
    systemStats,
    loading,
    userDataLoading,
    api: marzbanAPI,
    login,
    loginBySubscriptionUrl,
    logout,
    clearLocalData,
    refreshUserData,
    refreshSystemStats,
    updateUsername,
    addAdmin,
    removeAdmin,
    createPayment,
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