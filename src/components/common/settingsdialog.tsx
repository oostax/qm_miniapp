'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Settings } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useTheme } from 'next-themes';

export function SettingsDialog() {
  const { theme, setTheme } = useTheme();
  const [isDarkMode, setIsDarkMode] = useState(theme === 'dark');
  const [isNotificationsEnabled, setIsNotificationsEnabled] = useState(true);

  const handleThemeChange = (checked: boolean) => {
    setIsDarkMode(checked);
    setTheme(checked ? 'dark' : 'light');
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <Settings className="h-[1.2rem] w-[1.2rem]" />
          <span className="sr-only">Настройки</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Настройки</DialogTitle>
          <DialogDescription>
            Настройте приложение под свои предпочтения.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="dark-mode">Темная тема</Label>
              <div className="text-sm text-muted-foreground">
                Переключение между светлой и темной темой.
              </div>
            </div>
            <Switch
              id="dark-mode"
              checked={isDarkMode}
              onCheckedChange={handleThemeChange}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="notifications">Уведомления</Label>
              <div className="text-sm text-muted-foreground">
                Получать уведомления о статусе подписки и важных событиях.
              </div>
            </div>
            <Switch
              id="notifications"
              checked={isNotificationsEnabled}
              onCheckedChange={setIsNotificationsEnabled}
            />
          </div>
          
          <div className="space-y-2">
            <h4 className="text-sm font-medium">О приложении</h4>
            <p className="text-sm text-muted-foreground">
              QMVPN Mini App v1.0.0
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}