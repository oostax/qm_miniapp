'use client';

import { Shield } from 'lucide-react';

export function LoadingScreen() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-background">
      <div className="flex flex-col items-center space-y-4">
        <Shield className="h-16 w-16 animate-pulse text-primary" />
        <h2 className="text-xl font-semibold">QMVPN</h2>
        <p className="text-muted-foreground">Загрузка...</p>
      </div>
    </div>
  );
}
