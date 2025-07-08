'use client';

import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/context';
import { UserDetails } from '@/components/user/userdetails';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, User } from 'lucide-react';

export default function AccountPage() {
  const router = useRouter();
  const { currentUser, isAuthenticated } = useApp();

  // Если пользователь не авторизован, показываем сообщение
  if (!isAuthenticated || !currentUser) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] space-y-4">
        <User className="h-16 w-16 text-muted-foreground" />
        <h1 className="text-2xl font-bold">Требуется авторизация</h1>
        <p className="text-muted-foreground text-center max-w-md">
          Для доступа к личному кабинету необходимо авторизоваться.
        </p>
        <Button onClick={() => router.push('/')}>
          Вернуться на главную
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Личный кабинет</CardTitle>
              <CardDescription>
                Информация о вашей подписке и использовании
              </CardDescription>
            </div>
            <Button variant="outline" size="icon" onClick={() => router.push('/')}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Здесь вы можете просмотреть информацию о вашей подписке, использовании трафика и достижениях.
          </p>
        </CardContent>
      </Card>
      
      <UserDetails />
    </div>
  );
}
