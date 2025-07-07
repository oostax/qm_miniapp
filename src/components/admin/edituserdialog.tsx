'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { EditUserForm } from './EditUserForm';

interface EditUserDialogProps {
  isOpen: boolean;
  userId: string;
  onClose: () => void;
  onSuccess?: () => void;
}

export function EditUserDialog({
  isOpen,
  userId,
  onClose,
  onSuccess,
}: EditUserDialogProps) {
  const handleSuccess = () => {
    onClose();
    if (onSuccess) {
      onSuccess();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Редактировать пользователя</DialogTitle>
          <DialogDescription>
            Измените данные пользователя VPN.
          </DialogDescription>
        </DialogHeader>
        <EditUserForm 
          userId={userId} 
          onSuccess={handleSuccess} 
          onCancel={onClose} 
        />
      </DialogContent>
    </Dialog>
  );
}