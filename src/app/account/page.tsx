'use client';

import { useState, useEffect } from 'react';
import { useTelegramUser, useTelegramWebApp } from '@/lib/telegram';
import { useApp } from '@/lib/context';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { BandwidthUsage } from '@/components/BandwidthUsage';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from 'sonner';
import { FaUserCircle, FaUnlock, FaTelegramPlane } from 'react-icons/fa';
import { LuLoader } from 'react-icons/lu';

export default function Account() {
  const { isAuthenticated, currentUser, loading, login, refreshUserData } = useApp();
  const { user: telegramUser } = useTelegramUser();
  const { webApp } = useTelegramWebApp();
  
  const [username, setUsername] = useState<string>('');
  const [telegramId, setTelegramId] = useState<string>('');
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<'username' | 'telegramId'>('username');
  const [showAuthForm, setShowAuthForm] = useState<boolean>(false);
  
  // Обработка автоматического входа
  useEffect(() => {
    // Показываем форму авторизации только если:
    // 1. Не идет процесс автоматической авторизации (loading === false)
    // 2. Пользователь не аутентифицирован
    // 3. Прошло 2 секунды после загрузки (даем меньше времени для автовхода)
    const timer = setTimeout(() => {
      if (!isAuthenticated && !loading) {
        setShowAuthForm(true);
        console.log('Показываем форму авторизации, автоматическая авторизация не удалась');
      }
    }, 2000); // Уменьшаем время ожидания с 3000 до 2000 мс
    
    return () => clearTimeout(timer);
  }, [isAuthenticated, loading]);

  // Обновляем username из telegramUser при монтировании
  useEffect(() => {
    if (telegramUser?.username && !username) {
      setUsername(telegramUser.username);
    }
    if (telegramUser?.id) {
      setTelegramId(telegramUser.id.toString());
    }
  }, [telegramUser, username]);
  
  // Обработчик для формы авторизации
  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setAuthLoading(true);
    console.log(`Попытка авторизации: режим=${authMode}, username=${username}, telegramId=${telegramId}`);
    
    try {
      let loginSuccess = false;
      let currentUsername = '';
      
      if (authMode === 'username') {
        // Вход по имени пользователя
        console.log(`Выполняем вход по имени пользователя: ${username}`);
        currentUsername = username;
        loginSuccess = await login(username);
        console.log(`Результат входа по имени пользователя: ${loginSuccess ? 'успешно' : 'неудачно'}`);
        
        // Если авторизация успешна и у пользователя есть Telegram ID, связываем их
        if (loginSuccess && telegramUser?.id) {
          try {
            // Отправляем запрос на API для связывания имени пользователя с Telegram ID
            console.log(`Связываем пользователя ${username} с Telegram ID: ${telegramUser.id}`);
            const linkResponse = await fetch('/api/linkTelegramId', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ 
                username: username,
                telegramId: telegramUser.id 
              }),
            });
            
            if (linkResponse.ok) {
              console.log(`Успешно связан пользователь ${username} с Telegram ID: ${telegramUser.id}`);
            } else {
              console.error('Не удалось связать пользователя с Telegram ID');
            }
          } catch (linkError) {
            console.error('Ошибка при связывании пользователя с Telegram ID:', linkError);
          }
        }
      } else {
        // Вход по Telegram ID
        if (telegramId && !isNaN(Number(telegramId))) {
          // Если форма отправлена с корректным ID, пытаемся найти пользователя по ID
          console.log(`Выполняем поиск пользователя по Telegram ID: ${telegramId}`);
          const response = await fetch('/api/findUserByTelegramId', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ telegramId: Number(telegramId) }),
          });
          
          const data = await response.json();
          
          if (data?.username) {
            console.log(`Найден пользователь по Telegram ID: ${data.username}`);
            currentUsername = data.username;
            loginSuccess = await login(data.username);
            console.log(`Результат входа по найденному имени: ${loginSuccess ? 'успешно' : 'неудачно'}`);
          } else {
            console.log('Пользователь с указанным Telegram ID не найден');
            toast.error('Пользователь с указанным Telegram ID не найден');
          }
        } else {
          console.log('Введен некорректный Telegram ID');
          toast.error('Введите корректный Telegram ID');
        }
      }
      
      if (loginSuccess) {
        console.log('Авторизация успешна, скрываем форму авторизации');
        setShowAuthForm(false);
        
        // Если пользователь не админ и нет текущего пользователя (возможно, не произошла загрузка данных),
        // попробуем явно получить данные подписки
        if (!currentUser && !loading && currentUsername) {
          console.log(`Дополнительный запрос данных о подписке для: ${currentUsername}`);
          
          try {
            const response = await fetch('/api/getSubscription', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ username: currentUsername }),
            });
            
            if (response.ok) {
              const subscriptionData = await response.json();
              console.log('Получены данные о подписке:', subscriptionData);
              // Вызываем обновление данных пользователя
              refreshUserData();
            } else {
              console.error('Ошибка при получении данных подписки через API');
            }
          } catch (subscriptionError) {
            console.error('Ошибка при запросе данных подписки:', subscriptionError);
          }
        }
      } else {
        console.log('Авторизация не удалась, но ошибки не возникло');
        toast.error('Не удалось войти с указанными данными');
      }
    } catch (error) {
      console.error('Auth error:', error);
      toast.error('Ошибка при авторизации');
    } finally {
      setAuthLoading(false);
    }
  };
  
  // Если загрузка
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center space-y-4 p-8">
        <div className="flex items-center justify-center">
          <LuLoader className="h-8 w-8 animate-spin text-indigo-500" />
        </div>
        <p className="text-center text-muted-foreground">
          Выполняется автоматическая авторизация...
        </p>
      </div>
    );
  }

  // Если авторизован
  if (isAuthenticated && currentUser) {
    return (
      <div className="container max-w-3xl mx-auto py-8 px-4">
        <Card className="shadow-md border-opacity-50">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-2xl font-bold">
                  Ваш аккаунт
                </CardTitle>
                <CardDescription>
                  Информация о вашем VPN-аккаунте
                </CardDescription>
              </div>
              <div className="flex items-center bg-primary/10 rounded-full px-3 py-1">
                <FaUserCircle className="mr-2 text-primary" />
                <span className="font-medium">{currentUser.username}</span>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <BandwidthUsage user={currentUser} className="mb-8" />
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-muted-foreground">Статус</Label>
                <div className="font-medium">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    currentUser.status === 'active' 
                      ? 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100' 
                      : 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100'
                  }`}>
                    {currentUser.status === 'active' ? 'Активен' : 'Неактивен'}
                  </span>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label className="text-muted-foreground">Истекает</Label>
                <div className="font-medium">
                  {currentUser.expire 
                    ? new Date(currentUser.expire * 1000).toLocaleDateString()
                    : 'Никогда'}
                </div>
              </div>
            </div>
            
            <Tabs defaultValue="subscription" className="w-full">
              <TabsList className="grid grid-cols-2">
                <TabsTrigger value="subscription">Подписка</TabsTrigger>
                <TabsTrigger value="instructions">Инструкции</TabsTrigger>
              </TabsList>
              
              <TabsContent value="subscription" className="space-y-4">
                <div className="mt-6">
                  <Label htmlFor="subscription-link">Ссылка на подписку</Label>
                  <div className="mt-1 flex">
                    <Input 
                      id="subscription-link"
                      readOnly
                      value={currentUser.subscription_url}
                      className="flex-grow"
                    />
                    <Button
                      type="button"
                      className="ml-2"
                      onClick={() => {
                        navigator.clipboard.writeText(currentUser.subscription_url);
                        toast.success('Ссылка скопирована');
                      }}
                    >
                      Копировать
                    </Button>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="instructions" className="space-y-4">
                <div className="space-y-4">
                  <p>Для настройки VPN следуйте инструкциям:</p>
                  <ol className="list-decimal pl-5 space-y-2">
                    <li>Скачайте приложение V2rayNG из Play Market или App Store</li>
                    <li>Откройте приложение и нажмите на значок "+" в правом верхнем углу</li>
                    <li>Выберите "Импорт конфигурации из буфера обмена"</li>
                    <li>Вставьте скопированную ссылку на подписку</li>
                    <li>Нажмите кнопку подключения внизу экрана</li>
                  </ol>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
          
          <CardFooter className="justify-between">
            <Button
              variant="outline"
              onClick={refreshUserData}
            >
              Обновить данные
            </Button>
            <Button
              variant="default"
              onClick={() => {
                if (webApp?.openTelegramLink) {
                  webApp.openTelegramLink('https://t.me/qmvpn_bot');
                } else {
                  window.open('https://t.me/qmvpn_bot', '_blank');
                }
              }}
            >
              Тех. поддержка
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  // Форма авторизации
  return (
    <div className="container max-w-md mx-auto py-8 px-4">
      {!showAuthForm ? (
        <div className="flex flex-col items-center justify-center space-y-4 p-8">
          <div className="flex items-center justify-center">
            <LuLoader className="h-8 w-8 animate-spin text-indigo-500" />
          </div>
          <p className="text-center font-medium mb-2">
            Выполняется автоматическая авторизация
          </p>
          <p className="text-center text-sm text-muted-foreground">
            Пожалуйста, подождите. Система проверяет ваш аккаунт...
          </p>
        </div>
      ) : (
        <Card className="shadow-md border-opacity-50">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center">Вход в аккаунт</CardTitle>
            <CardDescription className="text-center">
              {webApp ? 
                "Продолжите, чтобы получить доступ к вашему VPN" : 
                "Войдите с помощью вашего Telegram аккаунта"}
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <Tabs value={authMode} onValueChange={(value) => setAuthMode(value as 'username' | 'telegramId')}>
              <TabsList className="grid grid-cols-2 mb-4">
                <TabsTrigger value="username" className="flex items-center gap-2">
                  <FaUserCircle />
                  <span>Логин</span>
                </TabsTrigger>
                <TabsTrigger value="telegramId" className="flex items-center gap-2">
                  <FaTelegramPlane />
                  <span>Telegram ID</span>
                </TabsTrigger>
              </TabsList>
              
              <form onSubmit={handleAuth} className="space-y-4">
                <TabsContent value="username">
                  <div className="space-y-2">
                    <Label htmlFor="username">Логин</Label>
                    <Input
                      id="username"
                      type="text"
                      placeholder="Ваш логин от VPN"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                    />
                    <p className="text-sm text-muted-foreground">
                      Обычно логином является ваш Telegram username (без @)
                    </p>
                  </div>
                </TabsContent>
                
                <TabsContent value="telegramId">
                  <div className="space-y-2">
                    <Label htmlFor="telegramId">Telegram ID</Label>
                    <Input
                      id="telegramId"
                      type="text"
                      placeholder="Ваш числовой ID в Telegram"
                      value={telegramId}
                      onChange={(e) => setTelegramId(e.target.value)}
                      required
                    />
                    <p className="text-sm text-muted-foreground">
                      Найти свой ID можно в боте @userinfobot
                    </p>
                  </div>
                </TabsContent>
                
                <Button
                  type="submit"
                  className="w-full"
                  disabled={authLoading}
                >
                  {authLoading ? (
                    <>
                      <LuLoader className="mr-2 h-4 w-4 animate-spin" />
                      Вход...
                    </>
                  ) : (
                    <>
                      <FaUnlock className="mr-2 h-4 w-4" />
                      Войти
                    </>
                  )}
                </Button>
              </form>
            </Tabs>
          </CardContent>
          
          <CardFooter className="flex flex-col items-center text-center">
            <p className="text-sm text-muted-foreground">
              По всем вопросам обращайтесь в{" "}
              <a 
                href="https://t.me/qmvpn_bot" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                техническую поддержку
              </a>
            </p>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}
