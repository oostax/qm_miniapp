'use client';

import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import { useApp } from '@/lib/context';
import { Loader2 } from 'lucide-react';

interface ResetUserDataDialogProps {
  isOpen: boolean;
  userId: string;
  username: string;
  onClose: () => void;
  onSuccess: () => void;
}

export function ResetUserDataDialog({
  isOpen,
  userId,
  username,
  onClose,
  onSuccess,
}: ResetUserDataDialogProps) {
  const { api } = useApp();
  const [isResetting, setIsResetting] = useState(false);

  const handleReset = async () => {
    try {
      setIsResetting(true);
      await api.resetUserDataUsage(userId);
      toast.success(`Данные использования для пользователя ${username} успешно сброшены`);
      onSuccess();
    } catch (error) {
      console.error('Ошибка при сбросе данных использования:', error);
      toast.error('Не удалось сбросить данные использования. Пожалуйста, попробуйте снова.');
    } finally {
      setIsResetting(false);
      onClose();
    }
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Сбросить данные использования</AlertDialogTitle>
          <AlertDialogDescription>
            Вы собираетесь сбросить данные использования для пользователя <strong>{username}</strong>.
            Это действие обнулит счетчики использованного трафика.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isResetting}>Отмена</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              handleReset();
            }}
            disabled={isResetting}
          >
            {isResetting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Сброс...
              </>
            ) : (
              'Сбросить'
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}