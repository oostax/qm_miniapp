'use client';

import { useApp } from '@/lib/context';
import { SubscriptionCard } from '@/components/subscription/SubscriptionCard';
import { VpnPlans } from '@/components/shop/VpnPlans';
import { UserAchievements } from '@/components/gamification/UserAchievements';
import { LoginForm } from '@/components/auth/LoginForm';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { ShoppingBag, BarChart3 } from 'lucide-react';

export default function HomePage() {
  const { isAuthenticated, user, isAdmin } = useApp();
  const router = useRouter();

  // Если пользователь не аутентифицирован, показываем форму входа
  if (!isAuthenticated) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Добро пожаловать в QMVPN</CardTitle>
            <CardDescription>
              Войдите в систему или приобретите подписку для доступа к VPN
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LoginForm />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Нет аккаунта?</CardTitle>
            <CardDescription>
              Приобретите подписку VPN прямо сейчас
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              className="w-full" 
              onClick={() => router.push('/shop')}
            >
              <ShoppingBag className="mr-2 h-4 w-4" />
              Перейти в магазин
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Если пользователь аутентифицирован и у него есть подписка
  if (user) {
    return (
      <div className="space-y-6">
        <SubscriptionCard user={user} />
        <UserAchievements user={user} />
      </div>
    );
  }

  // Если пользователь аутентифицирован как админ, но у него нет подписки
  if (isAdmin) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Панель администратора</CardTitle>
            <CardDescription>
              Вы вошли как администратор
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              className="w-full" 
              onClick={() => router.push('/admin')}
            >
              <BarChart3 className="mr-2 h-4 w-4" />
              Перейти в админ-панель
            </Button>
          </CardContent>
        </Card>
        
        <VpnPlans />
      </div>
    );
  }

  // Если пользователь аутентифицирован, но у него нет подписки
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>У вас нет активной подписки</CardTitle>
          <CardDescription>
            Приобретите подписку для доступа к VPN
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            className="w-full" 
            onClick={() => router.push('/shop')}
          >
            <ShoppingBag className="mr-2 h-4 w-4" />
            Перейти в магазин
          </Button>
        </CardContent>
      </Card>
      
      <VpnPlans />
    </div>
  );
}
