'use client';

import { useState, useEffect } from 'react';
import { useApp } from '@/lib/context';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { UserPlus, X } from 'lucide-react';

interface AdminEntry {
  id: number;
  name?: string;
  addedAt: Date;
}

export function AdminManager() {
  const { isAdmin, isMainAdmin, addAdmin, removeAdmin } = useApp();
  const [adminList, setAdminList] = useState<AdminEntry[]>([]);
  const [newAdminId, setNewAdminId] = useState<string>('');

  // Загрузка списка администраторов
  useEffect(() => {
    if (isAdmin && typeof window !== 'undefined') {
      try {
        const adminsStr = localStorage.getItem('admin_telegram_ids');
        if (adminsStr) {
          const adminIds = JSON.parse(adminsStr);
          const adminEntries = adminIds.map((id: number) => ({
            id,
            addedAt: new Date()
          }));
          setAdminList(adminEntries);
        }
      } catch (error) {
        console.error('Error loading admin list:', error);
        toast.error('Ошибка при загрузке списка администраторов');
      }
    }
  }, [isAdmin]);

  // Добавление нового администратора
  const handleAddAdmin = () => {
    const telegramId = parseInt(newAdminId.trim(), 10);
    
    if (isNaN(telegramId)) {
      toast.error('Введите корректный ID Telegram');
      return;
    }
    
    if (adminList.some(admin => admin.id === telegramId)) {
      toast.error('Этот пользователь уже является администратором');
      return;
    }
    
    if (addAdmin(telegramId)) {
      setAdminList([
        ...adminList,
        { id: telegramId, addedAt: new Date() }
      ]);
      setNewAdminId('');
      toast.success('Администратор добавлен');
    } else {
      toast.error('Не удалось добавить администратора');
    }
  };

  // Удаление администратора
  const handleRemoveAdmin = (telegramId: number) => {
    if (removeAdmin(telegramId)) {
      setAdminList(adminList.filter(admin => admin.id !== telegramId));
      toast.success('Администратор удален');
    } else {
      toast.error('Не удалось удалить администратора');
    }
  };

  if (!isAdmin || !isMainAdmin) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Управление администраторами</CardTitle>
        <CardDescription>
          Добавляйте и удаляйте администраторов по их Telegram ID
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          {/* Форма добавления администратора */}
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <Label htmlFor="admin-id">Telegram ID</Label>
              <Input
                id="admin-id"
                placeholder="Введите Telegram ID пользователя"
                value={newAdminId}
                onChange={(e) => setNewAdminId(e.target.value)}
              />
            </div>
            <Button onClick={handleAddAdmin}>
              <UserPlus className="h-4 w-4 mr-2" />
              Добавить
            </Button>
          </div>
          
          {/* Список администраторов */}
          <div className="space-y-2">
            <h3 className="text-sm font-medium">Текущие администраторы</h3>
            
            {adminList.length === 0 ? (
              <p className="text-sm text-muted-foreground">Нет добавленных администраторов</p>
            ) : (
              <div className="border rounded-md divide-y">
                {adminList.map((admin) => (
                  <div key={admin.id} className="flex items-center justify-between p-2">
                    <div>
                      <span className="font-medium">{admin.id}</span>
                      {admin.name && (
                        <span className="ml-2 text-sm text-muted-foreground">
                          {admin.name}
                        </span>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveAdmin(admin.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
} 