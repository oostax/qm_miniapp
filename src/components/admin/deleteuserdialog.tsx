'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { marzbanAPI } from '@/lib/api';

interface DeleteUserDialogProps {
  isOpen: boolean;
  userId: string;
  username: string | undefined;
  onClose: () => void;
  onSuccess?: () => void;
}

export function DeleteUserDialog({ isOpen, userId, username, onClose, onSuccess }: DeleteUserDialogProps) {
  const [deleting, setDeleting] = useState<boolean>(false);

  // Обработка удаления пользователя
  const handleDelete = async () => {
    if (!userId) return;
    
    setDeleting(true);
    try {
      const success = await marzbanAPI.deleteUser(userId);
      if (success) {
        toast.success('Пользователь успешно удален');
        if (onSuccess) onSuccess();
        onClose();
      } else {
        toast.error('Не удалось удалить пользователя');
      }
    } catch (error) {
      console.error('Ошибка при удалении пользователя:', error);
      toast.error('Произошла ошибка при удалении пользователя');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Удаление пользователя</DialogTitle>
          <DialogDescription>
            Вы действительно хотите удалить пользователя <strong>{username || userId}</strong>?
            Это действие нельзя отменить.
          </DialogDescription>
        </DialogHeader>
        
        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={onClose}>Отмена</Button>
          <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
            {deleting ? 'Удаление...' : 'Удалить'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
