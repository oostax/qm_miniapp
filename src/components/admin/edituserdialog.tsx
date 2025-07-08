'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { marzbanAPI, User, UserModify } from '@/lib/api';

interface EditUserDialogProps {
  isOpen: boolean;
  userId: string;
  onClose: () => void;
  onSuccess?: () => void;
}

export function EditUserDialog({ isOpen, userId, onClose, onSuccess }: EditUserDialogProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  
  // Форма редактирования
  const [dataLimit, setDataLimit] = useState<string>('');
  const [expireDate, setExpireDate] = useState<string>('');
  const [isActive, setIsActive] = useState<boolean>(true);
  const [note, setNote] = useState<string>('');

  // Загрузка данных пользователя
  useEffect(() => {
    const fetchUserData = async () => {
      if (!isOpen || !userId) return;
      
      setLoading(true);
      try {
        const userData = await marzbanAPI.getUser(userId);
        if (userData) {
          setUser(userData);
          
          // Установка начальных значений формы
          setDataLimit(userData.data_limit ? String(userData.data_limit / (1024 * 1024 * 1024)) : '');
          
          if (userData.expire) {
            const date = new Date(userData.expire * 1000);
            setExpireDate(date.toISOString().split('T')[0]);
          } else {
            setExpireDate('');
          }
          
          setIsActive(userData.status === 'active');
          setNote(userData.note || '');
        }
      } catch (error) {
        console.error('Ошибка при загрузке данных пользователя:', error);
        toast.error('Не удалось загрузить данные пользователя');
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [isOpen, userId]);

  // Обработка сохранения изменений
  const handleSave = async () => {
    if (!userId) return;
    
    setSaving(true);
    try {
      const updateData: UserModify = {};
      
      // Обработка лимита трафика
      if (dataLimit) {
        updateData.data_limit = Math.round(parseFloat(dataLimit) * 1024 * 1024 * 1024);
      } else {
        updateData.data_limit = null;
      }
      
      // Обработка срока действия
      if (expireDate) {
        const date = new Date(expireDate);
        updateData.expire = Math.floor(date.getTime() / 1000);
      } else {
        updateData.expire = null;
      }
      
      // Обработка статуса
      updateData.status = isActive ? 'active' : 'disabled';
      
      // Обработка примечания
      updateData.note = note || null;
      
      const result = await marzbanAPI.updateUser(userId, updateData);
      if (result) {
        toast.success('Пользователь успешно обновлен');
        if (onSuccess) onSuccess();
        onClose();
      } else {
        toast.error('Не удалось обновить пользователя');
      }
    } catch (error) {
      console.error('Ошибка при обновлении пользователя:', error);
      toast.error('Произошла ошибка при обновлении пользователя');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Редактирование пользователя {userId}</DialogTitle>
        </DialogHeader>
        
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="data-limit">Лимит трафика (ГБ)</Label>
              <Input
                id="data-limit"
                type="number"
                min="0"
                step="1"
                placeholder="Без ограничений"
                value={dataLimit}
                onChange={(e) => setDataLimit(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Оставьте пустым для безлимитного трафика</p>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="expire-date">Срок действия</Label>
              <Input
                id="expire-date"
                type="date"
                value={expireDate}
                onChange={(e) => setExpireDate(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Оставьте пустым для бессрочного доступа</p>
            </div>
            
            <div className="flex items-center justify-between">
              <Label htmlFor="active-status">Активен</Label>
              <Switch
                id="active-status"
                checked={isActive}
                onCheckedChange={setIsActive}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="note">Примечание</Label>
              <Input
                id="note"
                placeholder="Примечание к пользователю"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          </div>
        )}
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Отмена</Button>
          <Button onClick={handleSave} disabled={loading || saving}>
            {saving ? 'Сохранение...' : 'Сохранить'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
