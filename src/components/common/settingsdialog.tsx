'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Settings } from 'lucide-react';
import { useApp } from '@/lib/context';
import { AdminManager } from '@/components/admin/adminmanager';

export function SettingsDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const { isAdmin, isMainAdmin } = useApp();

  return (
    <>
      <Button variant="ghost" size="icon" onClick={() => setIsOpen(true)}>
        <Settings className="h-5 w-5" />
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Настройки</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Показываем компонент управления администраторами только для главного админа */}
            {isAdmin && isMainAdmin && (
              <AdminManager />
            )}

            <div className="space-y-2">
              <h3 className="text-lg font-medium">Настройки приложения</h3>
              <p className="text-sm text-muted-foreground">
                Здесь будут доступны настройки приложения в будущих обновлениях.
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
