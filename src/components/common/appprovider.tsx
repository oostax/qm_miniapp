'use client';

import { ReactNode } from 'react';
import { AppProvider as ContextAppProvider } from '@/lib/context';
import { ThemeProvider } from 'next-themes';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';

interface AppProviderProps {
  children: ReactNode;
}

export function AppProvider({ children }: AppProviderProps) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <ContextAppProvider>
          {children}
        </ContextAppProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}