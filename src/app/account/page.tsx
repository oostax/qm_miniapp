'use client';

import { useApp } from '@/lib/context';
import { SubscriptionCard } from '@/components/subscription/SubscriptionCard';
import { UserAchievements } from '@/components/gamification/UserAchievements';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';

export default function AccountPage() {
  const { isAuthenticated, user, logout } = useApp();
  const router = useRouter();

  // Если пользователь не аутентифицирован, перенаправляем на главную страницу
  if (!isAuthenticated || !user) {
    router.push('/');
    return null;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Мой аккаунт</CardTitle>
              <CardDescription>
                Управление вашей учетной записью и подпиской
              </CardDescription>
            </div>
            <Button 
              variant="outline" 
              size="icon" 
              onClick={() => {
                logout();
                router.push('/');
              }}
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4">
            <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-medium text-lg">
              {user.username ? user.username.substring(0, 2).toUpperCase() : 'U'}
            </div>
            <div>
              <p className="text-lg font-medium">{user.username}</p>
              <p className="text-sm text-muted-foreground">
                {user.telegram_id ? `Telegram ID: ${user.telegram_id}` : 'Telegram не привязан'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <SubscriptionCard user={user} />
      
      <UserAchievements user={user} />
      
      <Card>
        <CardHeader>
          <CardTitle>Настройки безопасности</CardTitle>
        </CardHeader>
        <CardContent>
          <Button 
            variant="outline" 
            className="w-full"
            onClick={() => {
              // Здесь будет функционал смены пароля
              // Пока просто заглушка
              alert('Функция смены пароля будет доступна в следующем обновлении');
            }}
          >
            Сменить пароль
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}