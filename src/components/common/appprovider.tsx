'use client';

import { ReactNode, useEffect, useState, useRef } from 'react';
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
  const [isMainAdmin, setIsMainAdmin] = useState(false);
  const [systemStats, setSystemStats] = useState<SystemStats | null>(null);
  const telegramUser = useTelegramUser();
  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [lastStatsRequestTime, setLastStatsRequestTime] = useState(0);
  const statsRefreshTimeoutRef = useRef<NodeJS.Timeout | null>(null);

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
            // Предотвращаем слишком частые запросы статистики
            const now = Date.now();
            if (now - lastStatsRequestTime < 10000) { // Не чаще чем раз в 10 секунд
              console.log('Пропуск запроса статистики, слишком частые запросы');
              return;
            }
            
            setIsLoadingStats(true);
            setLastStatsRequestTime(now);
            
            const stats = await api.getSystemStats();
            setSystemStats(stats);
            setIsAdmin(true);
            console.log('Успешно получена системная статистика, пользователь является админом');

            // Если ID пользователя соответствует главному администратору
            if (telegramUser?.user?.id === 760360583) {
              setIsMainAdmin(true);
              console.log('Установлен статус главного администратора');
            }
          } catch (error) {
            console.error('Ошибка при загрузке системной статистики:', error);
            setIsAdmin(false);
          } finally {
            setIsLoadingStats(false);
          }

          // Пытаемся найти пользователя по Telegram ID или username
          if (telegramUser) {
            try {
              // Сначала пробуем найти по Telegram ID
              if (telegramUser.user && telegramUser.user.id) {
                const usersResult = await api.getUsers();
                if (!usersResult) return;
                
                // Администратор с ID 760360583
                if (telegramUser.user.id === 760360583) {
                  setIsAdmin(true);
                  setIsMainAdmin(true);
                  if (typeof window !== 'undefined') {
                    localStorage.setItem('is_admin', 'true');
                  }
                  return;
                }
                
                const telegramId = telegramUser.user.id;
                // Проверяем, есть ли пользователь с таким ID в имени пользователя или в поле note
                const userByTelegramId = usersResult.users.find(
                  (u) => (
                    u.username === String(telegramId) || 
                    (u.note && u.note.includes(`telegram_id:${telegramId}`))
                  )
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
                      // Если нашли пользователя по username, обновляем его note, добавляя telegram_id
                      if (userData && telegramId) {
                        const currentNote = userData.note || '';
                        if (!currentNote.includes(`telegram_id:${telegramId}`)) {
                          const updatedNote = currentNote 
                            ? `${currentNote}, telegram_id:${telegramId}` 
                            : `telegram_id:${telegramId}`;
                          
                          try {
                            await api.updateUser(username, { note: updatedNote });
                            console.log('Обновлено поле note с добавлением telegram_id');
                          } catch (noteError) {
                            console.error('Ошибка при обновлении поля note:', noteError);
                          }
                        }
                      }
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
        } else {
          // Если нет аутентификации, но есть Telegram пользователь, пробуем автоматический вход
          if (telegramUser?.user?.username) {
            try {
              // Проверка на админа
              const adminUsername = process.env.NEXT_PUBLIC_ADMIN_USERNAME || 'admin2';
              if (telegramUser.user.username === adminUsername || telegramUser.user.id === 760360583) {
                // Автоматический вход как администратор
                console.log('Попытка автоматического входа как администратор');
                const loginSuccess = await api.autoLogin(adminUsername);
                if (loginSuccess) {
                  setIsAuthenticated(true);
                  setIsAdmin(true);
                  if (telegramUser.user.id === 760360583) {
                    setIsMainAdmin(true);
                  }
                  console.log('Автоматический вход как администратор успешен');
                  
                  // Получаем системную статистику
                  try {
                    const stats = await api.getSystemStats();
                    setSystemStats(stats);
                  } catch (statsError) {
                    console.error('Ошибка получения статистики:', statsError);
                  }
                }
              } else {
                // Автоматический вход как обычный пользователь
                console.log('Попытка автоматического входа как пользователь:', telegramUser.user.username);
                const loginSuccess = await api.autoLogin(telegramUser.user.username);
                if (loginSuccess) {
                  setIsAuthenticated(true);
                  try {
                    const userData = await api.getUser(telegramUser.user.username);
                    setCurrentUser(userData);
                  } catch (userError) {
                    console.error('Ошибка получения данных пользователя:', userError);
                  }
                }
              }
            } catch (autoLoginError) {
              console.error('Ошибка при автоматическом входе:', autoLoginError);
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

  // Функция для входа в систему - с разделением логики для админа и обычного пользователя
  const login = async (username: string) => {
    console.log(`[LOGIN] Начало процесса входа для пользователя: ${username}`);
    try {
      // Проверяем, является ли пользователь администратором
      const isUserAdmin = api.isAdmin(username);
      console.log(`[LOGIN] Пользователь ${username} ${isUserAdmin ? 'является' : 'не является'} администратором`);
      
      if (isUserAdmin) {
        // Администратор - выполняем полную авторизацию в панель
        console.log(`[LOGIN] Выполняем вход администратора в панель: ${username}`);
        const loginSuccess = await api.login(username);
        
        if (loginSuccess) {
          setIsAuthenticated(true);
          setIsAdmin(true);
          console.log(`[LOGIN] Авторизация администратора успешна`);
          
          // Если это специальный администратор с определенным ID
          if (telegramUser?.user?.id === 760360583) {
            setIsMainAdmin(true);
            console.log(`[LOGIN] Установлен статус главного администратора`);
          }
          
          // Получаем системную статистику для администратора
          try {
            console.log(`[LOGIN] Запрос статистики системы для администратора`);
            const stats = await api.getSystemStats();
            setSystemStats(stats);
            console.log(`[LOGIN] Статистика системы получена успешно`);
          } catch (statsError) {
            console.error(`[LOGIN] Ошибка при получении статистики системы:`, statsError);
          }
          
          return true;
        } else {
          console.error(`[LOGIN] Не удалось авторизовать администратора`);
          return false;
        }
      } else {
        // Обычный пользователь - не выполняем вход в панель, просто получаем данные о подписке
        console.log(`[LOGIN] Обрабатываем вход обычного пользователя: ${username}`);
        
        // Авторизуем пользователя локально (без входа в панель Marzban)
        const loginSuccess = await api.login(username);
        
        if (loginSuccess) {
          setIsAuthenticated(true);
          setIsAdmin(false);
          console.log(`[LOGIN] Авторизация обычного пользователя выполнена локально`);
          
          // Получаем данные о подписке пользователя
          try {
            console.log(`[LOGIN] Запрос данных о подписке для: ${username}`);
            const userData = await api.getUserSubscriptionInfo(username);
            
            if (userData) {
              console.log(`[LOGIN] Данные о подписке получены успешно`);
              setCurrentUser(userData);
              
              // Если есть данные телеграма, обновляем примечание пользователя
              if (telegramUser?.user?.id && userData) {
                console.log(`[LOGIN] Ассоциация аккаунта с Telegram ID: ${telegramUser.user.id}`);
                // Примечание: реальное обновление note будет выполнено администратором,
                // так как обычный пользователь не имеет права обновлять данные в Marzban
              }
            } else {
              console.error(`[LOGIN] Не удалось получить данные о подписке для: ${username}`);
              return false;
            }
          } catch (userDataError) {
            console.error(`[LOGIN] Ошибка при получении данных о подписке:`, userDataError);
            return false;
          }
          
          return true;
        } else {
          console.error(`[LOGIN] Не удалось авторизовать обычного пользователя`);
          return false;
        }
      }
    } catch (error) {
      console.error(`[LOGIN] Ошибка при входе для ${username}:`, error);
      return false;
    }
  };

  // Функция для выхода из системы
  const logout = async (): Promise<void> => {
    api.logout();
    setIsAuthenticated(false);
    setCurrentUser(null);
    setIsAdmin(false);
    setIsMainAdmin(false);
    setSystemStats(null);
    
    // Очищаем данные из localStorage
    if (typeof window !== 'undefined') {
      localStorage.removeItem('marzban_token');
      localStorage.removeItem('current_username');
      localStorage.removeItem('is_admin');
    }
    
    console.log('Выход из системы выполнен успешно');
  };

  // Обновление данных пользователя
  const refreshUserData = async () => {
    try {
      if (!isAuthenticated) {
        console.log('Нельзя обновить данные пользователя: не авторизован');
        return;
      }

      // Для администратора не обновляем данные пользователя
      if (isAdmin) {
        console.log('Пропуск обновления данных пользователя для администратора');
        return;
      }

      // Если у нас нет currentUser, но пользователь авторизован,
      // пробуем получить имя пользователя из localStorage
      let username = currentUser?.username;
      
      if (!username && typeof window !== 'undefined') {
        username = localStorage.getItem('current_username') || '';
        console.log(`Получено имя пользователя из localStorage: ${username}`);
      }
      
      if (!username) {
        console.error('Нельзя обновить данные пользователя: неизвестное имя пользователя');
        return;
      }

      console.log(`Обновление данных пользователя: ${username}`);
      
      // Для обычного пользователя получаем данные о подписке через API
      const response = await fetch('/api/getSubscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username }),
      });
      
      if (response.ok) {
        const userData = await response.json();
        console.log('Получены обновленные данные о подписке:', userData);
        setCurrentUser(userData);
      } else {
        console.error('Ошибка при получении данных о подписке:', response.status);
      }
    } catch (error) {
      console.error('Ошибка при обновлении данных пользователя:', error);
    }
  };

  // Обновление системной статистики с защитой от частых запросов
  const refreshSystemStats = async () => {
    try {
      // Проверяем, что пользователь - админ и аутентифицирован
      if (!isAdmin || !isAuthenticated) {
        console.log('Пропуск запроса статистики, пользователь не является админом или не аутентифицирован');
        return;
      }
      
      // Предотвращаем повторные запросы во время выполнения
      if (isLoadingStats) {
        console.log('Пропуск запроса статистики, предыдущий запрос ещё выполняется');
        return;
      }
      
      // Проверяем время последнего запроса
      const now = Date.now();
      if (now - lastStatsRequestTime < 5000) { // Не чаще чем раз в 5 секунд
        console.log('Пропуск запроса статистики, слишком частые запросы');
        
        // Если есть активный таймаут, очищаем его
        if (statsRefreshTimeoutRef.current) {
          clearTimeout(statsRefreshTimeoutRef.current);
        }
        
        // Устанавливаем отложенный запрос
        statsRefreshTimeoutRef.current = setTimeout(() => {
          refreshSystemStats();
        }, 5000 - (now - lastStatsRequestTime));
        
        return;
      }
      
      setIsLoadingStats(true);
      setLastStatsRequestTime(now);
      
      const stats = await api.getSystemStats();
      if (stats) {
        setSystemStats(stats);
        console.log('Системная статистика успешно обновлена');
      }
    } catch (error) {
      console.error('Ошибка при обновлении системной статистики:', error);
    } finally {
      setIsLoadingStats(false);
    }
  };

  // Функция для добавления администратора
  const addAdmin = (telegramId: number): boolean => {
    if (!isMainAdmin || !isAuthenticated) return false;
    
    try {
      // Здесь должна быть логика для добавления администратора
      // Например, сохранение в базе данных или локальном хранилище
      if (typeof window !== 'undefined') {
        const adminsJson = localStorage.getItem('admin_telegram_ids') || '[]';
        const admins = JSON.parse(adminsJson);
        if (!admins.includes(telegramId)) {
          admins.push(telegramId);
          localStorage.setItem('admin_telegram_ids', JSON.stringify(admins));
          return true;
        }
      }
      return false;
    } catch (error) {
      console.error('Ошибка при добавлении администратора:', error);
      return false;
    }
  };

  // Функция для удаления администратора
  const removeAdmin = (telegramId: number): boolean => {
    if (!isMainAdmin || !isAuthenticated) return false;
    if (telegramId === 760360583) return false; // Нельзя удалить главного администратора
    
    try {
      // Здесь должна быть логика для удаления администратора
      if (typeof window !== 'undefined') {
        const adminsJson = localStorage.getItem('admin_telegram_ids') || '[]';
        const admins = JSON.parse(adminsJson);
        const updatedAdmins = admins.filter((id: number) => id !== telegramId);
        localStorage.setItem('admin_telegram_ids', JSON.stringify(updatedAdmins));
        return true;
      }
      return false;
    } catch (error) {
      console.error('Ошибка при удалении администратора:', error);
      return false;
    }
  };

  // Возвращаем значение контекста
  const value = {
    isAuthenticated,
    isAdmin,
    isMainAdmin,
    currentUser,
    telegramUser: { user: telegramUser },
    systemStats,
    loading,
    api,
    login,
    logout,
    refreshUserData,
    refreshSystemStats,
    addAdmin,
    removeAdmin,
    isDebug: true,
  };

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} forcedTheme="dark">
        <AppContext.Provider value={value}>
          {children}
        </AppContext.Provider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}