'use client';

import { usePathname } from 'next/navigation';
import { AboutDialog } from './AboutDialog';
import { SettingsDialog } from './SettingsDialog';
import { useApp } from '@/lib/context';
import { useTelegramWebApp } from '@/lib/telegram';
import { useEffect } from 'react';

export function Header() {
  const pathname = usePathname();
  const { } = useApp(); // Используем контекст без извлечения неиспользуемых переменных
  const webApp = useTelegramWebApp();

  // Определение заголовка на основе текущего пути
  let title = 'QMVPN';
  if (pathname === '/') {
    title = 'QMVPN';
  } else if (pathname === '/shop') {
    title = 'Магазин';
  } else if (pathname === '/account') {
    title = 'Личный кабинет';
  } else if (pathname === '/admin') {
    title = 'Админ-панель';
  }

  // Установка заголовка в Telegram WebApp
  useEffect(() => {
    if (webApp) {
      webApp.setHeaderColor('secondary_bg_color');
      webApp.MainButton.hide();
    }
  }, [webApp]);

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="container max-w-md mx-auto px-4 py-3 flex items-center justify-between">
        <h1 className="text-xl font-bold">{title}</h1>
        <div className="flex items-center space-x-1">
          <AboutDialog />
          <SettingsDialog />
        </div>
      </div>
    </header>
  );
}