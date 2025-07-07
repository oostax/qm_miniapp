'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Info } from 'lucide-react';

export function AboutDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <Info className="h-[1.2rem] w-[1.2rem]" />
          <span className="sr-only">О приложении</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>О приложении</DialogTitle>
          <DialogDescription>
            Информация о QMVPN Mini App
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-medium">Версия</h4>
            <p className="text-sm text-muted-foreground">1.0.0</p>
          </div>
          <div>
            <h4 className="text-sm font-medium">Описание</h4>
            <p className="text-sm text-muted-foreground">
              QMVPN - это сервис VPN, который обеспечивает безопасное и анонимное подключение к интернету.
              Это приложение позволяет управлять вашей подпиской, просматривать статистику использования и
              настраивать параметры подключения.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-medium">Контакты</h4>
            <p className="text-sm text-muted-foreground">
              Поддержка: @qmvpn_support
            </p>
          </div>
          <div>
            <h4 className="text-sm font-medium">Разработчик</h4>
            <p className="text-sm text-muted-foreground">
              © 2023 QMVPN. Все права защищены.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}