'use client';

import { useApp } from '@/lib/context';
import { SystemStats } from '@/components/admin/SystemStats';
import { UsersList } from '@/components/admin/UsersList';
import { CreateUserDialog } from '@/components/admin/CreateUserDialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Users, BarChart3 } from 'lucide-react';

export default function AdminPage() {
  const { isAuthenticated, isAdmin } = useApp();
  const router = useRouter();

  // Если пользователь не аутентифицирован или не является администратором, перенаправляем на главную страницу
  if (!isAuthenticated || !isAdmin) {
    router.push('/');
    return null;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Панель администратора</CardTitle>
              <CardDescription>
                Управление пользователями и мониторинг системы
              </CardDescription>
            </div>
            <Button variant="outline" size="icon" onClick={() => router.push('/')}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex justify-end mb-4">
            <CreateUserDialog />
          </div>
        </CardContent>
      </Card>
      
      <Tabs defaultValue="users" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="users">
            <Users className="h-4 w-4 mr-2" />
            Пользователи
          </TabsTrigger>
          <TabsTrigger value="stats">
            <BarChart3 className="h-4 w-4 mr-2" />
            Статистика
          </TabsTrigger>
        </TabsList>
        <TabsContent value="users" className="mt-4">
          <Card>
            <CardContent className="pt-6">
              <UsersList />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="stats" className="mt-4">
          <Card>
            <CardContent className="pt-6">
              <SystemStats />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}