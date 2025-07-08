'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { marzbanAPI } from '@/lib/api';

interface ResetUserDataDialogProps {
  isOpen: boolean;
  userId: string;
  username: string | undefined;
  onClose: () => void;
  onSuccess?: () => void;
}

export function ResetUserDataDialog({ isOpen, userId, username, onClose, onSuccess }: ResetUserDataDialogProps) {
  const [resetting, setResetting] = useState<boolean>(false);

  // Обработка сброса счетчика трафика
  const handleReset = async () => {
    if (!userId) return;
    
    setResetting(true);
    try {
      const success = await marzbanAPI.resetUserDataUsage(userId);
      if (success) {
        toast.success('Счетчик трафика успешно сброшен');
        if (onSuccess) onSuccess();
        onClose();
      } else {
        toast.error('Не удалось сбросить счетчик трафика');
      }
    } catch (error) {
      console.error('Ошибка при сбросе счетчика трафика:', error);
      toast.error('Произошла ошибка при сбросе счетчика трафика');
    } finally {
      setResetting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Сброс счетчика трафика</DialogTitle>
          <DialogDescription>
            Вы действительно хотите сбросить счетчик использованного трафика для пользователя <strong>{username || userId}</strong>?
          </DialogDescription>
        </DialogHeader>
        
        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={onClose}>Отмена</Button>
          <Button onClick={handleReset} disabled={resetting}>
            {resetting ? 'Сброс...' : 'Сбросить'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
