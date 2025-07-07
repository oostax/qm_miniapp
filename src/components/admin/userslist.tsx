'use client';

import { useState, useEffect, useCallback } from 'react';
import { marzbanAPI, User } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatBytes, formatDate } from '@/lib/utils';
import { Loader2, RefreshCw, Search, UserPlus } from 'lucide-react';
import { toast } from 'sonner';

export function UsersList() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [totalUsers, setTotalUsers] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [limit] = useState(10);

  const fetchUsers = useCallback(async (page: number = 0) => {
    setLoading(true);
    try {
      const result = await marzbanAPI.getUsers(page * limit, limit);
      if (result) {
        setUsers(result.users);
        setTotalUsers(result.total);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Ошибка при загрузке пользователей');
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    fetchUsers(currentPage);
  }, [currentPage, fetchUsers]);

  const handleRefresh = () => {
    fetchUsers(currentPage);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Реализация поиска пользователей
    // В реальном приложении здесь будет запрос к API с фильтрацией
    toast.info(`Поиск пользователей по запросу: ${searchTerm}`);
  };

  const handleNextPage = () => {
    if ((currentPage + 1) * limit < totalUsers) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'disabled':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'limited':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
      case 'expired':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return 'Активен';
      case 'disabled':
        return 'Отключен';
      case 'limited':
        return 'Лимит';
      case 'expired':
        return 'Истек';
      default:
        return status;
    }
  };

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle>Пользователи</CardTitle>
          <CardDescription>Управление пользователями VPN</CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={handleRefresh}>
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button variant="default" size="sm">
            <UserPlus className="h-4 w-4 mr-2" /> Добавить
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <form onSubmit={handleSearch} className="flex w-full max-w-sm items-center space-x-2">
            <Input 
              type="search" 
              placeholder="Поиск пользователей..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Button type="submit" size="icon">
              <Search className="h-4 w-4" />
            </Button>
          </form>

          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="rounded-md border">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="px-4 py-2 text-left font-medium">Имя</th>
                      <th className="px-4 py-2 text-left font-medium">Статус</th>
                      <th className="px-4 py-2 text-left font-medium">Трафик</th>
                      <th className="px-4 py-2 text-left font-medium">Срок</th>
                      <th className="px-4 py-2 text-left font-medium">Действия</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.username} className="border-b hover:bg-muted/50">
                        <td className="px-4 py-2">{user.username}</td>
                        <td className="px-4 py-2">
                          <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs ${getStatusBadgeClass(user.status)}`}>
                            {getStatusText(user.status)}
                          </span>
                        </td>
                        <td className="px-4 py-2">
                          {user.data_limit ? (
                            <span>{formatBytes(user.data_usage)} / {formatBytes(user.data_limit)}</span>
                          ) : (
                            <span>{formatBytes(user.data_usage)} / ∞</span>
                          )}
                        </td>
                        <td className="px-4 py-2">
                          {user.expire ? formatDate(new Date(user.expire * 1000)) : 'Бессрочно'}
                        </td>
                        <td className="px-4 py-2">
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm">Изменить</Button>
                            <Button variant="ghost" size="sm" className="text-destructive">Удалить</Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Пагинация */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Показано {users.length} из {totalUsers} пользователей
            </p>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrevPage}
                disabled={currentPage === 0}
              >
                Назад
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleNextPage}
                disabled={(currentPage + 1) * limit >= totalUsers}
              >
                Вперед
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}