'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Info } from 'lucide-react';

export function AboutDialog() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button variant="ghost" size="icon" onClick={() => setIsOpen(true)}>
        <Info className="h-5 w-5" />
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>О приложении</DialogTitle>
            <DialogDescription>
              QMVPN - приложение для управления VPN-подключениями
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <p>Версия: 1.0.0</p>
            <p>Разработано командой QMVPN</p>
            <p>© 2023 QMVPN. Все права защищены.</p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
