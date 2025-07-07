'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Home, ShoppingBag, User, BarChart3 } from 'lucide-react';
import { useApp } from '@/lib/context';

export function Navigation() {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, isAdmin } = useApp();
  const [activeTab, setActiveTab] = useState('home');

  // Определение активной вкладки на основе текущего пути
  useEffect(() => {
    if (pathname === '/') {
      setActiveTab('home');
    } else if (pathname === '/shop') {
      setActiveTab('shop');
    } else if (pathname === '/account') {
      setActiveTab('account');
    } else if (pathname === '/admin') {
      setActiveTab('admin');
    }
  }, [pathname]);

  // Обработчик изменения вкладки
  const handleTabChange = (value: string) => {
    setActiveTab(value);
    router.push(value === 'home' ? '/' : `/${value}`);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 border-t bg-background z-50">
      <div className="container max-w-md mx-auto px-4 py-2">
        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="home" className="flex flex-col items-center py-2 px-0">
              <Home className="h-5 w-5" />
              <span className="text-xs mt-1">Главная</span>
            </TabsTrigger>
            <TabsTrigger value="shop" className="flex flex-col items-center py-2 px-0">
              <ShoppingBag className="h-5 w-5" />
              <span className="text-xs mt-1">Магазин</span>
            </TabsTrigger>
            <TabsTrigger value="account" className="flex flex-col items-center py-2 px-0">
              <User className="h-5 w-5" />
              <span className="text-xs mt-1">Аккаунт</span>
            </TabsTrigger>
            {isAdmin && (
              <TabsTrigger value="admin" className="flex flex-col items-center py-2 px-0">
                <BarChart3 className="h-5 w-5" />
                <span className="text-xs mt-1">Админ</span>
              </TabsTrigger>
            )}
          </TabsList>
        </Tabs>
      </div>
    </div>
  );
}