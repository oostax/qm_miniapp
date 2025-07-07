'use client';

import { useApp } from '@/lib/context';
import { ServersList } from '@/components/servers/ServersList';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Globe } from 'lucide-react';

export default function ServersPage() {
  const { isAuthenticated, user } = useApp();
  const router = useRouter();

  // Если пользователь не аутентифицирован, перенаправляем на главную страницу
  if (!isAuthenticated) {
    router.push('/');
    return null;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Серверы VPN</CardTitle>
              <CardDescription>
                Выберите сервер для подключения
              </CardDescription>
            </div>
            <Button variant="outline" size="icon" onClick={() => router.push('/')}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Наши серверы расположены по всему миру для обеспечения высокой скорости и стабильного соединения.
            Выберите ближайший к вам сервер для лучшей производительности.
          </p>
        </CardContent>
      </Card>
      
      <ServersList />
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Рекомендации по выбору сервера
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Пинг</strong> - показывает время отклика сервера. Чем меньше значение, тем лучше.
            </li>
            <li>
              <strong>Нагрузка</strong> - показывает загруженность сервера. Выбирайте серверы с меньшей нагрузкой для более стабильного соединения.
            </li>
            <li>
              <strong>Скорость</strong> - максимальная скорость соединения, которую может обеспечить сервер.
            </li>
            <li>
              Для просмотра контента, заблокированного в вашем регионе, выбирайте серверы в странах, где этот контент доступен.
            </li>
            <li>
              Для повседневного использования рекомендуется выбирать ближайший к вам сервер с низким пингом.
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}