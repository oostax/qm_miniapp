'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Логирование ошибки на сервер
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="flex flex-col items-center space-y-4 text-center">
        <h2 className="text-2xl font-medium">Что-то пошло не так!</h2>
        <p className="text-muted-foreground">
          Произошла ошибка при загрузке страницы. Пожалуйста, попробуйте снова.
        </p>
        <Button onClick={() => reset()}>
          Попробовать снова
        </Button>
      </div>
    </div>
  );
}