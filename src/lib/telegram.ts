import { useEffect, useState } from 'react';

// Типы для Telegram WebApp
export interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  is_premium?: boolean;
  photo_url?: string; // Доступно для всех Mini Apps с Bot API 7.0+
  added_to_attachment_menu?: boolean; // Bot API 6.9+
  allows_write_to_pm?: boolean; // Bot API 6.9+
}

export interface SafeAreaInset {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface ThemeParams {
  bg_color: string;
  text_color: string;
  hint_color: string;
  link_color: string;
  button_color: string;
  button_text_color: string;
  // Дополнительные параметры из Bot API 7.0+
  header_bg_color?: string;
  accent_text_color?: string;
  section_bg_color?: string;
  section_header_text_color?: string;
  subtitle_text_color?: string;
  destructive_text_color?: string;
  section_separator_color?: string;
}

export interface TelegramWebApp {
  initData: string;
  initDataUnsafe: {
    query_id: string;
    user: TelegramUser;
    auth_date: string;
    hash: string;
    start_param?: string; // Параметр запуска, если есть
  };
  version: string;
  platform: string;
  colorScheme: 'light' | 'dark';
  themeParams: ThemeParams;
  isExpanded: boolean;
  viewportHeight: number;
  viewportStableHeight: number;
  headerColor: string;
  backgroundColor: string;
  isActive?: boolean; // Bot API 8.0+
  isFullscreen?: boolean; // Bot API 8.0+
  safeAreaInset?: SafeAreaInset; // Bot API 8.0+
  contentSafeAreaInset?: SafeAreaInset; // Bot API 8.0+
  BackButton: {
    isVisible: boolean;
    onClick: (callback: () => void) => void;
    show: () => void;
    hide: () => void;
  };
  MainButton: {
    text: string;
    color: string;
    textColor: string;
    isVisible: boolean;
    isActive: boolean;
    isProgressVisible: boolean;
    setText: (text: string) => void;
    onClick: (callback: () => void) => void;
    show: () => void;
    hide: () => void;
    enable: () => void;
    disable: () => void;
    showProgress: (leaveActive: boolean) => void;
    hideProgress: () => void;
  };
  HapticFeedback: {
    impactOccurred: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;
    notificationOccurred: (type: 'error' | 'success' | 'warning') => void;
    selectionChanged: () => void;
  };
  close: () => void;
  expand: () => void;
  setHeaderColor: (color: string) => void;
  setBackgroundColor: (color: string) => void;
  enableClosingConfirmation: () => void;
  disableClosingConfirmation: () => void;
  onEvent: (eventType: string, eventHandler: () => void) => void;
  offEvent: (eventType: string, eventHandler: () => void) => void;
  sendData: (data: string | Record<string, unknown>) => void;
  openLink: (url: string) => void;
  openTelegramLink: (url: string) => void;
  ready: () => void;
  isVersionAtLeast: (version: string) => boolean;
  // Bot API 8.0+ методы
  requestFullscreen?: () => void;
  exitFullscreen?: () => void;
  enableVerticalSwipes?: () => void;
  disableVerticalSwipes?: () => void;
  setBottomBarColor?: (color: string) => void;
}

declare global {
  interface Window {
    Telegram: {
      WebApp: TelegramWebApp;
    };
  }
}

// Хук для использования Telegram WebApp
export const useTelegramWebApp = () => {
  const [webApp, setWebApp] = useState<TelegramWebApp | null>(null);

  useEffect(() => {
    // Проверяем, запущено ли приложение в Telegram WebApp
    if (typeof window !== 'undefined' && window.Telegram?.WebApp) {
      const tgWebApp = window.Telegram.WebApp;
      setWebApp(tgWebApp);
      
      console.log('[TELEGRAM] WebApp initialized:', {
        version: tgWebApp.version,
        platform: tgWebApp.platform,
        viewportHeight: tgWebApp.viewportHeight,
        isExpanded: tgWebApp.isExpanded
      });
    } else {
      console.log('[TELEGRAM] WebApp not available, running in browser mode');
    }
  }, []);

  return { webApp };
};

// Хук для получения пользователя Telegram
export const useTelegramUser = () => {
  const { webApp } = useTelegramWebApp();
  const [user, setUser] = useState<TelegramUser | null>(null);

  useEffect(() => {
    if (webApp?.initDataUnsafe?.user) {
      setUser(webApp.initDataUnsafe.user);
    }
  }, [webApp]);

  return { user };
};

// Хук для работы с темой Telegram
export const useTelegramTheme = () => {
  const { webApp } = useTelegramWebApp();
  const [colorScheme, setColorScheme] = useState<'light' | 'dark'>('light');
  const [themeParams, setThemeParams] = useState<ThemeParams | null>(null);

  useEffect(() => {
    if (webApp) {
      setColorScheme(webApp.colorScheme);
      setThemeParams(webApp.themeParams);

      const handleThemeChange = () => {
        setColorScheme(webApp.colorScheme);
        setThemeParams(webApp.themeParams);
      };

      webApp.onEvent('themeChanged', handleThemeChange);

      return () => {
        webApp.offEvent('themeChanged', handleThemeChange);
      };
    }
  }, [webApp]);

  return { colorScheme, themeParams };
};