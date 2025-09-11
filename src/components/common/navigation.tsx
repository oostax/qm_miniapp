'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Home, ShoppingBag, User, BarChart3, Trophy, MessageSquare } from 'lucide-react';
import { useTelegramWebApp } from '@/lib/telegram';
import { useApp } from '@/lib/context';

export function Navigation() {
  const pathname = usePathname();
  const router = useRouter();
  const { webApp } = useTelegramWebApp();
  const { isAdmin, isAuthenticated } = useApp();
  
  const [safeAreaBottom, setSafeAreaBottom] = useState(0);
  
  // Обработка безопасной области для iOS
  useEffect(() => {
    if (webApp) {
      const viewportHeight = webApp.viewportHeight;
      const viewportStableHeight = webApp.viewportStableHeight;
      const safeArea = viewportHeight - viewportStableHeight;
      
      setSafeAreaBottom(Math.max(0, safeArea));
    }
  }, [webApp]);
  
  // Определение активной вкладки
  const getActiveTab = () => {
    // Сначала проверяем более специфичные пути
    if (pathname === '/account' || pathname.startsWith('/account/') || pathname.startsWith('/settings')) return 'account';
    if (pathname === '/admin' || pathname.startsWith('/admin/')) return 'admin';
    if (pathname === '/rating' || pathname.startsWith('/rating/')) return 'rating';
    if (pathname === '/reviews' || pathname.startsWith('/reviews/')) return 'reviews';
    if (pathname === '/shop' || pathname.startsWith('/shop/')) return 'shop';
    if (pathname === '/login' || pathname.startsWith('/login/')) return 'account'; // Страница логина тоже относится к аккаунту
    if (pathname === '/') return 'home';
    
    // По умолчанию возвращаем home для неизвестных путей
    return 'home';
  };
  
  const activeTab = getActiveTab();
  
  // Отладочная информация
  console.log('[NAVIGATION] Текущий путь:', pathname);
  console.log('[NAVIGATION] Активная вкладка:', activeTab);
  console.log('[NAVIGATION] Авторизован:', isAuthenticated);
  
  // Получение градиента для вкладки
  const getTabGradient = (tabId: string) => {
    switch (tabId) {
      case 'account':
        return 'bg-gradient-to-r from-blue-400 to-blue-600';
      case 'rating':
        return 'bg-gradient-to-r from-yellow-400 to-orange-500';
      case 'reviews':
        return 'bg-gradient-to-r from-purple-400 to-pink-500';
      case 'admin':
        return 'bg-gradient-to-r from-red-400 to-red-600';
      case 'home':
        return 'bg-gradient-to-r from-green-400 to-green-600';
      case 'shop':
        return 'bg-gradient-to-r from-indigo-400 to-indigo-600';
      default:
        return 'bg-gradient-to-r from-gray-400 to-gray-600';
    }
  };
  
  // Навигация между страницами
  const navigate = (path: string) => {
    console.log('[NAVIGATION] Переход на:', path, 'Авторизован:', isAuthenticated);
    
    if (path === 'home') {
      router.push('/');
    } else if (path === 'account') {
      if (isAuthenticated) {
        router.push('/account');
      } else {
        // Для неавторизованных пользователей кнопка "Аккаунт" ведет на страницу входа
        router.push('/login');
      }
    } else {
      router.push(`/${path}`);
    }
  };

  // Определяем вкладки в зависимости от статуса авторизации
  const tabs = isAuthenticated ? [
    // Для авторизованных пользователей
    { id: 'account', label: 'Аккаунт', icon: User },
    { id: 'rating', label: 'Рейтинг', icon: Trophy },
    { id: 'reviews', label: 'Отзывы', icon: MessageSquare },
    ...(isAdmin ? [{ id: 'admin', label: 'Админ', icon: BarChart3 }] : [])
  ] : [
    // Для неавторизованных пользователей
    { id: 'home', label: 'Главная', icon: Home },
    { id: 'shop', label: 'Магазин', icon: ShoppingBag },
    { id: 'account', label: 'Аккаунт', icon: User }
  ];

  return (
    <div 
      className="fixed bottom-0 left-0 right-0 border-t border-white/10 bg-black/40 backdrop-blur-xl z-50"
      style={{ paddingBottom: `${safeAreaBottom}px` }}
    >
      <div className="container max-w-md mx-auto px-4 py-2">
        <nav className="flex justify-around">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            const Icon = tab.icon;
            
            return (
              <motion.button
                key={tab.id}
                onClick={() => navigate(tab.id)}
                className="relative flex flex-col items-center py-2 px-4 transition-all duration-200"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {/* Иконка с градиентным фоном для активной вкладки */}
                <div className={`relative w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
                  isActive 
                    ? getTabGradient(tab.id)
                    : 'bg-white/5'
                }`}>
                  <Icon className={`h-4 w-4 transition-colors ${
                    isActive ? 'text-white' : 'text-white/60'
                  }`} />
                </div>
                
                {/* Лейбл */}
                <span className={`text-xs mt-1 font-medium transition-colors ${
                  isActive ? 'text-white' : 'text-white/60'
                }`}>
                  {tab.label}
                </span>
                
                {/* Активная точка */}
                {isActive && (
                  <motion.div
                    className={`absolute -top-1 w-1 h-1 rounded-full ${getTabGradient(tab.id)}`}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.1 }}
                  />
                )}
                
                {/* Активный фон */}
                {isActive && (
                  <motion.div 
                    className="absolute inset-0 bg-white/10 rounded-2xl -z-10"
                    layoutId="navBackground"
                    initial={false}
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
              </motion.button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}