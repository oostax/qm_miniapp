'use client';

import { useApp } from '@/lib/context';
import { UserDetails } from '@/components/admin/UserDetails';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { User } from '@/lib/api';

interface UserPageProps {
  params: {
    username: string;
  };
}

export default function UserPage({ params }: UserPageProps) {
  const { isAuthenticated, isAdmin, marzbanAPI } = useApp();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Если пользователь не аутентифицирован или не является администратором, перенаправляем на главную страницу
  useEffect(() => {
    if (!isAuthenticated || !isAdmin) {
      router.push('/');
      return;
    }

    const fetchUser = async () => {
      try {
        setLoading(true);
        const userData = await marzbanAPI.getUser(params.username);
        if (userData) {
          setUser(userData);
        } else {
          setError('Пользователь не найден');
        }
      } catch (err) {
        setError('Ошибка при загрузке данных пользователя');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [isAuthenticated, isAdmin, marzbanAPI, params.username, router]);

  if (!isAuthenticated || !isAdmin) {
    return null;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Детали пользователя</CardTitle>
              <CardDescription>
                Информация о пользователе {params.username}
              </CardDescription>
            </div>
            <Button variant="outline" size="icon" onClick={() => router.push('/admin')}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : error ? (
            <div className="text-center py-8 text-destructive">{error}</div>
          ) : user ? (
            <UserDetails user={user} />
          ) : (
            <div className="text-center py-8 text-muted-foreground">Пользователь не найден</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}