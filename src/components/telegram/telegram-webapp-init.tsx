'use client';

import { useEffect } from 'react';
import { useTelegramWebApp } from '@/lib/telegram';

export function TelegramWebAppInit() {
  const { webApp } = useTelegramWebApp();

  useEffect(() => {
    if (webApp) {
      // Инициализируем WebApp
      webApp.ready();
      
      // Расширяем приложение на весь экран
      webApp.expand();
      
      // Отключаем подтверждение закрытия
      webApp.disableClosingConfirmation();
      
      // Устанавливаем цвета темы
      webApp.setHeaderColor('#000000');
      webApp.setBackgroundColor('#000000');
      
      // Отключаем вертикальные свайпы если доступно (Bot API 8.0+)
      if (webApp.disableVerticalSwipes) {
        webApp.disableVerticalSwipes();
      }
      
      // Скрываем главную кнопку
      webApp.MainButton.hide();
      
      // Скрываем кнопку назад
      webApp.BackButton.hide();
      
      // Обработчик изменения viewport
      const handleViewportChanged = () => {
        console.log('[TELEGRAM] Viewport changed:', {
          height: webApp.viewportHeight,
          stableHeight: webApp.viewportStableHeight,
          isExpanded: webApp.isExpanded
        });
        
        // Принудительно расширяем приложение при изменении viewport
        if (!webApp.isExpanded) {
          webApp.expand();
        }
      };
      
      // Подписываемся на события изменения viewport
      webApp.onEvent('viewportChanged', handleViewportChanged);
      
      // Обработчик события активации/деактивации
      const handleActivationChanged = () => {
        console.log('[TELEGRAM] Activation changed, expanding...');
        webApp.expand();
      };
      
      // Подписываемся на события активации (если доступно)
      if (webApp.isVersionAtLeast('6.1')) {
        webApp.onEvent('activated', handleActivationChanged);
        webApp.onEvent('deactivated', handleActivationChanged);
      }
      
      // Улучшенная обработка скролла для предотвращения сворачивания
      let startY = 0;
      let isScrolling = false;
      
      const handleTouchStart = (e: TouchEvent) => {
        startY = e.touches[0].clientY;
        isScrolling = false;
      };
      
      const handleTouchMove = (e: TouchEvent) => {
        if (!isScrolling) {
          const currentY = e.touches[0].clientY;
          const deltaY = currentY - startY;
          
          // Определяем направление скролла
          const scrollingUp = deltaY > 0;
          const scrollingDown = deltaY < 0;
          
          // Получаем текущую позицию скролла
          const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
          
          // Предотвращаем pull-to-refresh (скролл вверх в начале страницы)
          if (scrollingUp && scrollTop <= 0) {
            e.preventDefault();
            return;
          }
          
          // Предотвращаем скролл вниз в конце страницы
          if (scrollingDown && scrollTop + clientHeight >= scrollHeight - 1) {
            e.preventDefault();
            return;
          }
          
          isScrolling = true;
        }
      };
      
      const handleTouchEnd = () => {
        // Принудительно расширяем приложение после завершения скролла
        setTimeout(() => {
          if (!webApp.isExpanded) {
            console.log('[TELEGRAM] Re-expanding after scroll');
            webApp.expand();
          }
        }, 100);
      };
      
      // Добавляем обработчики touch событий
      document.addEventListener('touchstart', handleTouchStart, { passive: true });
      document.addEventListener('touchmove', handleTouchMove, { passive: false });
      document.addEventListener('touchend', handleTouchEnd, { passive: true });
      
      // Устанавливаем CSS для предотвращения bounce эффекта
      document.body.style.overscrollBehavior = 'none';
      document.documentElement.style.overscrollBehavior = 'none';
      
      // Устанавливаем правильную высоту viewport
      const setViewportHeight = () => {
        const vh = webApp.viewportHeight * 0.01;
        document.documentElement.style.setProperty('--tg-viewport-height', `${webApp.viewportHeight}px`);
        document.documentElement.style.setProperty('--tg-viewport-stable-height', `${webApp.viewportStableHeight}px`);
        document.documentElement.style.setProperty('--vh', `${vh}px`);
      };
      
      setViewportHeight();
      webApp.onEvent('viewportChanged', setViewportHeight);
      
      // Cleanup функция
      return () => {
        webApp.offEvent('viewportChanged', handleViewportChanged);
        webApp.offEvent('viewportChanged', setViewportHeight);
        
        if (webApp.isVersionAtLeast('6.1')) {
          webApp.offEvent('activated', handleActivationChanged);
          webApp.offEvent('deactivated', handleActivationChanged);
        }
        
        document.removeEventListener('touchstart', handleTouchStart);
        document.removeEventListener('touchmove', handleTouchMove);
        document.removeEventListener('touchend', handleTouchEnd);
        
        // Восстанавливаем стандартное поведение
        document.body.style.overscrollBehavior = '';
        document.documentElement.style.overscrollBehavior = '';
      };
    }
  }, [webApp]);

  return null; // Этот компонент не рендерит ничего
}