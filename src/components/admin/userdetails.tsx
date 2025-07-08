'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { useApp } from '@/lib/context';
import { Loader2, RefreshCw, QrCode, RotateCcw, Pencil, Trash2 } from 'lucide-react';
import { formatBytes, formatDate } from '@/lib/utils';
import { QRCodeDialog } from '../subscription/qrcodedialog';
import { EditUserDialog } from './edituserdialog';
import { DeleteUserDialog } from './deleteuserdialog';
import { ResetUserDataDialog } from './resetuserdatadialog';
import { marzbanAPI, User } from '@/lib/api';

interface UserDetailsProps {
  userId: string;
  onRefresh?: () => void;
}

export function UserDetails({ userId, onRefresh }: UserDetailsProps) {
  const { isAuthenticated } = useApp();
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [isQRDialogOpen, setIsQRDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);

  // Загрузка данных пользователя
  const fetchUserData = async () => {
    try {
      setIsLoading(true);
      const userData = await marzbanAPI.getUser(userId);
      setUser(userData);
    } catch (error) {
      console.error('Ошибка при загрузке данных пользователя:', error);
      toast.error('Не удалось загрузить данные пользователя');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchUserData();
    }
  }, [userId]);

  const handleRefresh = () => {
    fetchUserData();
    if (onRefresh) {
      onRefresh();
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6 flex justify-center items-center min-h-[300px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  if (!user) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center text-muted-foreground">
            Пользователь не найден
          </div>
        </CardContent>
      </Card>
    );
  }

  // Определение статуса пользователя
  const isActive = !user.status || user.status === 'active';
  const isExpired = user.expire && user.expire * 1000 < Date.now();
  const isLimited = user.data_limit !== null && user.data_limit !== undefined && 
                   user.data_usage !== null && user.data_usage !== undefined && 
                   Number(user.data_usage) >= Number(user.data_limit);
  
  let status = 'active';
  if (!isActive) status = 'disabled';
  else if (isExpired) status = 'expired';
  else if (isLimited) status = 'limited';

  // Форматирование данных
  const usedTraffic = formatBytes(user.data_usage || 0);
  const dataLimit = user.data_limit ? formatBytes(user.data_limit) : 'Безлимитно';
  const expireDate = user.expire ? formatDate(new Date(user.expire * 1000)) : 'Бессрочно';
  const createdAt = user.created_at ? formatDate(new Date(Date.parse(user.created_at))) : 'Неизвестно';

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div>
            <CardTitle className="text-2xl font-bold">{user.username}</CardTitle>
            <CardDescription>
              Создан: {createdAt}
            </CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            <Badge 
              variant={status === 'active' ? 'default' : status === 'disabled' ? 'outline' : 'destructive'}
            >
              {status === 'active' && 'Активен'}
              {status === 'disabled' && 'Отключен'}
              {status === 'expired' && 'Истек'}
              {status === 'limited' && 'Лимит исчерпан'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="text-sm font-medium">Использовано трафика</div>
              <div className="text-2xl font-bold">{usedTraffic}</div>
              <div className="text-xs text-muted-foreground">
                Лимит: {dataLimit}
              </div>
            </div>
            <div className="space-y-2">
              <div className="text-sm font-medium">Срок действия</div>
              <div className="text-2xl font-bold">{expireDate}</div>
              <div className="text-xs text-muted-foreground">
                {isExpired ? 'Подписка истекла' : 'Активна'}
              </div>
            </div>
          </div>

          {user.note && (
            <div className="mt-4 p-3 bg-muted rounded-md">
              <div className="text-sm font-medium">Telegram ID</div>
              <div className="text-md">{user.note}</div>
            </div>
          )}

          {user.subscription_url && (
            <div className="mt-4 p-3 bg-muted rounded-md overflow-hidden">
              <div className="text-sm font-medium mb-1">Ссылка подписки</div>
              <div className="text-xs text-muted-foreground break-all">
                {user.subscription_url}
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-between">
          <div className="flex space-x-2">
            <Button variant="outline" size="sm" onClick={handleRefresh}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Обновить
            </Button>
            {user.subscription_url && (
              <Button variant="outline" size="sm" onClick={() => setIsQRDialogOpen(true)}>
                <QrCode className="h-4 w-4 mr-2" />
                QR-код
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={() => setIsResetDialogOpen(true)}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Сбросить счетчик
            </Button>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" size="sm" onClick={() => setIsEditDialogOpen(true)}>
              <Pencil className="h-4 w-4 mr-2" />
              Редактировать
            </Button>
            <Button variant="destructive" size="sm" onClick={() => setIsDeleteDialogOpen(true)}>
              <Trash2 className="h-4 w-4 mr-2" />
              Удалить
            </Button>
          </div>
        </CardFooter>
      </Card>

      {/* Диалоги */}
      {user.subscription_url && (
        <QRCodeDialog
          isOpen={isQRDialogOpen}
          onClose={() => setIsQRDialogOpen(false)}
          subscriptionUrl={user.subscription_url}
          username={user.username}
        />
      )}

      <EditUserDialog
        isOpen={isEditDialogOpen}
        userId={userId}
        onClose={() => setIsEditDialogOpen(false)}
        onSuccess={handleRefresh}
      />

      <DeleteUserDialog
        isOpen={isDeleteDialogOpen}
        userId={userId}
        username={user.username}
        onClose={() => setIsDeleteDialogOpen(false)}
        onSuccess={onRefresh || (() => {})}
      />

      <ResetUserDataDialog
        isOpen={isResetDialogOpen}
        userId={userId}
        username={user.username}
        onClose={() => setIsResetDialogOpen(false)}
        onSuccess={handleRefresh}
      />
    </>
  );
}