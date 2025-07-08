'use client';

import { useEffect, useState } from 'react';
import { useApp } from '@/lib/context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/admin/datatable';
import { AddUserDialog } from './adduserdialog';
import { User } from '@/types';
import { toast } from 'sonner';
import { formatBytes, formatDate } from '@/lib/utils';
import { Pencil, Trash2, RefreshCw, Copy } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';

export function UserList() {
  const { api, isAdmin } = useApp();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  // Загрузка списка пользователей
  useEffect(() => {
    const fetchUsers = async () => {
      if (!isAdmin) return;
      
      try {
        setLoading(true);
        // Проверяем наличие api перед использованием
        if (api) {
          const response = await api.getUsers(0, 100);
          if (response) {
            setUsers(response.users);
          }
        } else {
          console.error('API не доступен');
        }
      } catch (error) {
        console.error('Error fetching users:', error);
        toast.error('Ошибка при загрузке списка пользователей');
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [api, isAdmin, refreshKey]);

  // Удаление пользователя
  const handleDeleteUser = async (username: string) => {
    if (!confirm(`Вы уверены, что хотите удалить пользователя "${username}"?`)) {
      return;
    }

    try {
      if (!api) {
        toast.error('API не доступен');
        return;
      }
      
      const success = await api.deleteUser(username);
      if (success) {
        toast.success(`Пользователь ${username} удален`);
        // Обновляем список пользователей
        setRefreshKey(prev => prev + 1);
      } else {
        toast.error('Не удалось удалить пользователя');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error('Ошибка при удалении пользователя');
    }
  };

  // Копирование ссылки на подписку
  const handleCopySubscription = (url: string | undefined) => {
    if (!url) {
      toast.error('Ссылка на подписку отсутствует');
      return;
    }
    navigator.clipboard.writeText(url);
    toast.success('Ссылка скопирована в буфер обмена');
  };

  // Сброс трафика пользователя
  const handleResetTraffic = async (username: string) => {
    try {
      if (!api) {
        toast.error('API не доступен');
        return;
      }
      
      const success = await api.resetUserDataUsage(username);
      if (success) {
        toast.success(`Трафик пользователя ${username} сброшен`);
        // Обновляем список пользователей
        setRefreshKey(prev => prev + 1);
      } else {
        toast.error('Не удалось сбросить трафик пользователя');
      }
    } catch (error) {
      console.error('Error resetting user traffic:', error);
      toast.error('Ошибка при сбросе трафика пользователя');
    }
  };

  // Извлечение Telegram ID из поля note
  const getTelegramId = (note: string | null | undefined): string => {
    if (!note) return '-';
    
    const match = note.match(/telegram_id:(\d+)/);
    if (match && match[1]) {
      return match[1];
    }
    return '-';
  };

  // Определение колонок таблицы
  const columns: ColumnDef<User>[] = [
    {
      id: 'username',
      header: 'Имя пользователя',
      cell: ({ row }) => <div>{row.original.username}</div>,
    },
    {
      id: 'telegram_id',
      header: 'Telegram ID',
      cell: ({ row }) => <div>{getTelegramId(row.original.note)}</div>,
    },
    {
      id: 'data_usage',
      header: 'Использовано',
      cell: ({ row }) => (
        <div className="flex items-center">
          {row.original.data_limit 
            ? `${formatBytes(row.original.data_usage)} / ${formatBytes(row.original.data_limit)}` 
            : formatBytes(row.original.data_usage)}
        </div>
      ),
    },
    {
      id: 'status',
      header: 'Статус',
      cell: ({ row }) => (
        <div className={`capitalize ${row.original.status === 'active' ? 'text-green-500' : 'text-red-500'}`}>
          {row.original.status === 'active' ? 'Активен' : 'Отключен'}
        </div>
      ),
    },
    {
      id: 'actions',
      header: 'Действия',
      cell: ({ row }) => (
        <div className="flex space-x-2">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => handleCopySubscription(row.original.subscription_url)}
            title="Копировать ссылку на подписку"
          >
            <Copy className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost" 
            size="icon"
            onClick={() => handleResetTraffic(row.original.username)}
            title="Сбросить трафик"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => handleDeleteUser(row.original.username)}
            title="Удалить пользователя"
          >
            <Trash2 className="h-4 w-4 text-red-500" />
          </Button>
        </div>
      ),
    },
  ];

  if (!isAdmin) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Пользователи</CardTitle>
          <CardDescription>Управление пользователями системы</CardDescription>
        </div>
        <div className="flex space-x-2">
          <Button 
            variant="outline"
            onClick={() => setRefreshKey(prev => prev + 1)}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Обновить
          </Button>
          <AddUserDialog onUserAdded={() => setRefreshKey(prev => prev + 1)} />
        </div>
      </CardHeader>
      <CardContent>
        <DataTable 
          columns={columns} 
          data={users} 
          loading={loading}
          searchPlaceholder="Поиск пользователей..."
          searchColumn="username"
        />
      </CardContent>
    </Card>
  );
} 