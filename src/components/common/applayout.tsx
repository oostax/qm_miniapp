'use client';

import { ReactNode } from 'react';
import { Header } from './Header';
import { Navigation } from './Navigation';
import { Toaster } from 'sonner';

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 container max-w-md mx-auto px-4 py-6 pb-24">
        {children}
      </main>
      <Navigation />
      <Toaster position="top-center" richColors closeButton />
    </div>
  );
}