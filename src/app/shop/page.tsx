'use client';

import { useApp } from '@/lib/context';
import { VpnPlans } from '@/components/shop/VpnPlans';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

export default function ShopPage() {
  const { } = useApp(); // Убрал неиспользуемую переменную isAuthenticated
  const router = useRouter();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Магазин QMVPN</CardTitle>
              <CardDescription>
                Выберите подходящий тарифный план
              </CardDescription>
            </div>
            <Button variant="outline" size="icon" onClick={() => router.push('/')}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Наши тарифные планы предоставляют высокоскоростной и безопасный доступ к VPN. 
            Выберите план, который лучше всего соответствует вашим потребностям.
          </p>
        </CardContent>
      </Card>
      
      <VpnPlans />
      
      <Card>
        <CardHeader>
          <CardTitle>Преимущества нашего VPN</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="list-disc pl-5 space-y-2">
            <li>Высокая скорость соединения</li>
            <li>Шифрование военного уровня</li>
            <li>Отсутствие логирования</li>
            <li>Доступ к геоограниченному контенту</li>
            <li>Поддержка на всех устройствах</li>
            <li>Техническая поддержка 24/7</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}