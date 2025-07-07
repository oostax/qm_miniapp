'use client';

import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="flex flex-col items-center space-y-4 text-center">
        <h1 className="text-6xl font-bold">404</h1>
        <h2 className="text-2xl font-medium">Страница не найдена</h2>
        <p className="text-muted-foreground">
          Извините, запрашиваемая страница не существует или была перемещена.
        </p>
        <Button onClick={() => router.push('/')}>
          Вернуться на главную
        </Button>
      </div>
    </div>
  );
}