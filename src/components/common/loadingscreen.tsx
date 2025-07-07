'use client';

import { Loader2 } from 'lucide-react';

export function LoadingScreen() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="flex flex-col items-center space-y-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <h2 className="text-xl font-medium">Загрузка...</h2>
        <p className="text-sm text-muted-foreground text-center">
          Пожалуйста, подождите, пока мы загружаем ваши данные
        </p>
      </div>
    </div>
  );
}