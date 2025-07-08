'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Home, ShoppingBag, User, BarChart3 } from 'lucide-react';
import { useTelegramWebApp } from '@/lib/telegram';
import { useApp } from '@/lib/context';

export function Navigation() {
  const pathname = usePathname();
  const router = useRouter();
  const { webApp } = useTelegramWebApp();
  const { isAdmin } = useApp();
  
  const [safeAreaBottom, setSafeAreaBottom] = useState(0);
  const [mounted, setMounted] = useState(false);
  
  // Mounted state to prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);
  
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
    if (pathname === '/') return 'home';
    if (pathname === '/shop' || pathname.startsWith('/shop/')) return 'shop';
    if (pathname === '/account' || pathname.startsWith('/account/')) return 'account';
    if (pathname === '/admin' || pathname.startsWith('/admin/')) return 'admin';
    return 'home';
  };
  
  const activeTab = getActiveTab();
  
  // Навигация между страницами
  const navigate = (path: string) => {
    if (path === 'home') router.push('/');
    else router.push(`/${path}`);
  };

  const tabs = [
    { id: 'home', label: 'Главная', icon: Home },
    { id: 'shop', label: 'Магазин', icon: ShoppingBag },
    { id: 'account', label: 'Аккаунт', icon: User },
    ...(isAdmin ? [{ id: 'admin', label: 'Админ', icon: BarChart3 }] : [])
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
                <div className="relative">
                  <Icon className={`h-5 w-5 ${isActive ? 'text-indigo-400' : 'text-white/60'}`} />
                  {isActive && (
                    <motion.div 
                      className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-indigo-400"
                      layoutId="navIndicator"
                    />
                  )}
                </div>
                <span className={`text-xs mt-1 font-medium ${isActive ? 'text-indigo-400' : 'text-white/60'}`}>
                  {tab.label}
                </span>
                {isActive && (
                  <motion.div 
                    className="absolute inset-0 bg-white/5 backdrop-blur-sm rounded-lg -z-10"
                    layoutId="navBackground"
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