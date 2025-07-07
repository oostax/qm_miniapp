'use client';

import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/context';
import { UserDetails } from '@/components/admin/userdetails';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Shield, User } from 'lucide-react';

interface UserPageProps {
  params: {
    username: string;
  };
}

export default function UserPage({ params }: UserPageProps) {
  const router = useRouter();
  const { isAdmin } = useApp();
  const { username } = params;

  // Если пользователь не администратор, перенаправляем на главную страницу
  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] space-y-4">
        <Shield className="h-16 w-16 text-muted-foreground" />
        <h1 className="text-2xl font-bold">Доступ запрещен</h1>
        <p className="text-muted-foreground text-center max-w-md">
          У вас нет прав для доступа к панели администратора.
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
            <div className="flex items-center gap-2">
              <User className="h-5 w-5" />
              <div>
                <CardTitle>Пользователь: {username}</CardTitle>
                <CardDescription>
                  Управление пользователем и его подпиской
                </CardDescription>
              </div>
            </div>
            <Button variant="outline" size="icon" onClick={() => router.push('/admin')}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
      </Card>
      
      <UserDetails userId={username} onRefresh={() => {}} />
    </div>
  );
}