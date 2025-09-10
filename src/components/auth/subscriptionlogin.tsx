'use client';

import { useState } from 'react';
import { useApp } from '@/lib/context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Link, Loader2, Shield } from 'lucide-react';
import { toast } from 'sonner';

export function SubscriptionLogin() {
  const [subscriptionUrl, setSubscriptionUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { loginBySubscriptionUrl } = useApp();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!subscriptionUrl.trim()) {
      toast.error('Введите ссылку подписки');
      return;
    }

    // Проверяем формат URL
    try {
      new URL(subscriptionUrl);
    } catch {
      toast.error('Неверный формат ссылки');
      return;
    }

    setIsLoading(true);
    
    try {
      const success = await loginBySubscriptionUrl(subscriptionUrl);
      if (success) {
        // Успешная авторизация обрабатывается в контексте
      }
    } catch (error) {
      console.error('Subscription login error:', error);
      toast.error('Произошла ошибка при авторизации');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <div className="mx-auto w-12 h-12 bg-indigo-100 dark:bg-indigo-900 rounded-full flex items-center justify-center mb-4">
          <Shield className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
        </div>
        <CardTitle className="text-2xl">Вход по подписке</CardTitle>
        <CardDescription>
          Введите вашу уникальную ссылку подписки для входа в личный кабинет
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="subscription-url">Ссылка подписки</Label>
            <div className="relative">
              <Link className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                id="subscription-url"
                type="url"
                placeholder="https://your-vpn-server.com/sub/username"
                value={subscriptionUrl}
                onChange={(e) => setSubscriptionUrl(e.target.value)}
                className="pl-10"
                disabled={isLoading}
                required
              />
            </div>
            <p className="text-xs text-gray-500">
              Ссылка подписки была предоставлена вам при регистрации или покупке VPN
            </p>
          </div>
          
          <Button 
            type="submit" 
            className="w-full" 
            disabled={isLoading || !subscriptionUrl.trim()}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Авторизация...
              </>
            ) : (
              'Войти'
            )}
          </Button>
        </form>
        
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Нет подписки?{' '}
            <Button variant="link" className="p-0 h-auto text-sm">
              Купить VPN
            </Button>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}