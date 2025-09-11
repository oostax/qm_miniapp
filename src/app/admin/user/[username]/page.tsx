'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useApp } from '@/lib/context';
import { UserDetails } from '@/components/admin/userdetails';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Shield, User, ChevronLeft } from 'lucide-react';

export default function UserPage() {
  const router = useRouter();
  const { username } = useParams();
  const { isAdmin } = useApp();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isAdmin) {
      router.push('/admin');
    }
    setIsLoading(false);
  }, [isAdmin, router]);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="container max-w-md mx-auto py-4 space-y-4 pb-32">
      <Button 
        variant="ghost" 
        className="flex items-center gap-1 mb-4" 
        onClick={() => router.push('/admin')}
      >
        <ChevronLeft className="h-4 w-4" />
        Назад к списку
      </Button>
      
      <UserDetails userId={username as string} />
    </div>
  );
}