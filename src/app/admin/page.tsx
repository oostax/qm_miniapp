'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/context';
import { UsersList } from '@/components/admin/userslist';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Shield } from 'lucide-react';

export default function AdminPage() {
  const router = useRouter();
  const { isAdmin, currentUser } = useApp();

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
    <div className="space-y-6 pb-32">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Панель администратора</CardTitle>
              <CardDescription>
                Управление пользователями и системой
              </CardDescription>
            </div>
            <Button variant="outline" size="icon" onClick={() => router.push('/')}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Здесь вы можете управлять пользователями, просматривать статистику и настраивать систему.
          </p>
        </CardContent>
      </Card>
      
      <UsersList />
    </div>
  );
}
