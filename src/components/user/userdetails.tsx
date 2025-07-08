'use client';

import { useApp } from '@/lib/context';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { CalendarDays, Download, Upload, Award, Clock, CheckCircle2 } from 'lucide-react';
import { formatBytes, formatDate, getDaysLeft } from '@/lib/utils';

export function UserDetails() {
  const { currentUser, isAuthenticated } = useApp();

  if (!isAuthenticated || !currentUser) {
    return null;
  }

  const dataUsagePercent = currentUser.data_limit ? (currentUser.data_usage / currentUser.data_limit) * 100 : 0;
  const daysLeft = currentUser.expire ? getDaysLeft(new Date(currentUser.expire * 1000)) : 0;
  const isExpired = daysLeft <= 0;
  const isDataLimitReached = currentUser.data_limit && currentUser.data_usage >= currentUser.data_limit;
  const isActive = !isExpired && !isDataLimitReached;

  // Пример достижений пользователя
  const achievements = [
    { id: 1, name: 'Первое подключение', description: 'Успешно настроили VPN', completed: true, icon: <CheckCircle2 className="h-4 w-4" /> },
    { id: 2, name: 'Постоянный клиент', description: 'Используете VPN более 30 дней', completed: currentUser.created_at && ((new Date().getTime() - new Date(currentUser.created_at).getTime()) / (1000 * 3600 * 24) > 30), icon: <Award className="h-4 w-4" /> },
    { id: 3, name: 'Эксперт безопасности', description: 'Подключили все свои устройства', completed: false, icon: <CheckCircle2 className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center space-x-4">
            <Avatar className="h-12 w-12">
              <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${currentUser.username}`} alt={currentUser.username} />
              <AvatarFallback>{currentUser.username.substring(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle>{currentUser.username}</CardTitle>
              <CardDescription>
                {isActive ? (
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800">
                    Активен
                  </Badge>
                ) : (
                  <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800">
                    Неактивен
                  </Badge>
                )}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {currentUser.subscription_url && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Тариф</span>
                <span className="text-sm font-semibold">Стандартный</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Статус</span>
                <span className="text-sm">
                  {isActive ? 'Активен' : isExpired ? 'Истек срок' : 'Достигнут лимит данных'}
                </span>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Дата регистрации</span>
              <div className="flex items-center">
                <CalendarDays className="mr-1 h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-sm">{currentUser.created_at ? formatDate(new Date(currentUser.created_at)) : 'Н/Д'}</span>
              </div>
            </div>
          </div>

          {currentUser.expire && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Срок действия</span>
                <div className="flex items-center">
                  <Clock className="mr-1 h-3.5 w-3.5 text-muted-foreground" />
                  <span className="text-sm">
                    {isExpired ? 'Истек' : `${daysLeft} дн. осталось`} ({formatDate(new Date(currentUser.expire * 1000))})
                  </span>
                </div>
              </div>
              {!isExpired && (
                <Progress value={(daysLeft / 30) * 100} className="h-2" />
              )}
            </div>
          )}

          {currentUser.data_limit && currentUser.data_limit > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Использовано трафика</span>
                <span className="text-sm">
                  {formatBytes(currentUser.data_usage)} / {formatBytes(currentUser.data_limit)}
                </span>
              </div>
              <Progress value={dataUsagePercent} className="h-2" />
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <div className="flex items-center">
                  <Download className="mr-1 h-3 w-3" />
                  {formatBytes(currentUser.data_usage / 2)} {/* Примерная оценка входящего трафика */}
                </div>
                <div className="flex items-center">
                  <Upload className="mr-1 h-3 w-3" />
                  {formatBytes(currentUser.data_usage / 2)} {/* Примерная оценка исходящего трафика */}
                </div>
              </div>
            </div>
          )}
        </CardContent>
        {!isActive && (
          <CardFooter>
            <Button className="w-full" onClick={() => window.location.href = '/shop'}>
              {isExpired ? 'Продлить подписку' : 'Увеличить лимит трафика'}
            </Button>
          </CardFooter>
        )}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Award className="h-5 w-5" />
            Достижения
          </CardTitle>
          <CardDescription>
            Ваш прогресс и награды за использование сервиса
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {achievements.map((achievement) => (
              <div key={achievement.id} className="flex items-start space-x-3">
                <div className={`p-1.5 rounded-full ${achievement.completed ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'}`}>
                  {achievement.icon}
                </div>
                <div>
                  <div className="font-medium text-sm">{achievement.name}</div>
                  <div className="text-xs text-muted-foreground">{achievement.description}</div>
                </div>
                {achievement.completed && (
                  <Badge variant="outline" className="ml-auto bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800">
                    Получено
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}