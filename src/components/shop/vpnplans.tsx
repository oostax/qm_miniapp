'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatBytes } from '@/lib/utils';
import { Check, Shield, Zap } from 'lucide-react';
import { toast } from 'sonner';

// Определение типов для планов подписки
interface VpnPlan {
  id: string;
  name: string;
  price: number;
  duration: number; // в днях
  dataLimit: number | null; // в байтах, null для безлимитного
  features: string[];
  popular?: boolean;
}

export function VpnPlans() {
  const [selectedTab, setSelectedTab] = useState('monthly');

  // Планы подписки
  const monthlyPlans: VpnPlan[] = [
    {
      id: 'basic-monthly',
      name: 'Базовый',
      price: 299,
      duration: 30,
      dataLimit: 50 * 1024 * 1024 * 1024, // 50 ГБ
      features: [
        'Скорость до 50 Мбит/с',
        'Доступ к базовым серверам',
        'Поддержка по email',
      ],
    },
    {
      id: 'standard-monthly',
      name: 'Стандарт',
      price: 499,
      duration: 30,
      dataLimit: 200 * 1024 * 1024 * 1024, // 200 ГБ
      features: [
        'Скорость до 100 Мбит/с',
        'Доступ ко всем серверам',
        'Приоритетная поддержка',
        'Без рекламы',
      ],
      popular: true,
    },
    {
      id: 'premium-monthly',
      name: 'Премиум',
      price: 799,
      duration: 30,
      dataLimit: null, // Безлимитный
      features: [
        'Максимальная скорость',
        'Доступ ко всем серверам',
        'Поддержка 24/7',
        'Без рекламы',
        'До 5 устройств одновременно',
      ],
    },
  ];

  const yearlyPlans: VpnPlan[] = [
    {
      id: 'basic-yearly',
      name: 'Базовый',
      price: 2990,
      duration: 365,
      dataLimit: 50 * 1024 * 1024 * 1024 * 12, // 50 ГБ * 12
      features: [
        'Скорость до 50 Мбит/с',
        'Доступ к базовым серверам',
        'Поддержка по email',
        'Экономия 20%',
      ],
    },
    {
      id: 'standard-yearly',
      name: 'Стандарт',
      price: 4990,
      duration: 365,
      dataLimit: 200 * 1024 * 1024 * 1024 * 12, // 200 ГБ * 12
      features: [
        'Скорость до 100 Мбит/с',
        'Доступ ко всем серверам',
        'Приоритетная поддержка',
        'Без рекламы',
        'Экономия 20%',
      ],
      popular: true,
    },
    {
      id: 'premium-yearly',
      name: 'Премиум',
      price: 7990,
      duration: 365,
      dataLimit: null, // Безлимитный
      features: [
        'Максимальная скорость',
        'Доступ ко всем серверам',
        'Поддержка 24/7',
        'Без рекламы',
        'До 5 устройств одновременно',
        'Экономия 20%',
      ],
    },
  ];

  const handlePurchase = (plan: VpnPlan) => {
    // В реальном приложении здесь будет логика для оплаты
    toast.success(`Вы выбрали план ${plan.name}. Переход к оплате...`);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Выберите план подписки</CardTitle>
        <CardDescription>Получите доступ к нашему VPN сервису</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="monthly" value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="monthly">Ежемесячно</TabsTrigger>
            <TabsTrigger value="yearly">Ежегодно</TabsTrigger>
          </TabsList>
          <TabsContent value="monthly" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {monthlyPlans.map((plan) => (
                <Card 
                  key={plan.id} 
                  className={`flex flex-col ${plan.popular ? 'border-primary' : ''}`}
                >
                  <CardHeader>
                    {plan.popular && (
                      <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-xs px-2 py-1 rounded-bl-lg rounded-tr-lg">
                        Популярный
                      </div>
                    )}
                    <CardTitle>{plan.name}</CardTitle>
                    <CardDescription>
                      {plan.dataLimit ? formatBytes(plan.dataLimit) : 'Безлимитный трафик'}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <div className="text-3xl font-bold mb-4">
                      {plan.price} ₽<span className="text-sm font-normal text-muted-foreground">/мес</span>
                    </div>
                    <ul className="space-y-2">
                      {plan.features.map((feature, index) => (
                        <li key={index} className="flex items-center">
                          <Check className="h-4 w-4 mr-2 text-green-500" />
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                  <CardFooter>
                    <Button 
                      className="w-full" 
                      variant={plan.popular ? 'default' : 'outline'}
                      onClick={() => handlePurchase(plan)}
                    >
                      {plan.popular ? (
                        <>
                          <Zap className="mr-2 h-4 w-4" /> Выбрать план
                        </>
                      ) : (
                        'Выбрать план'
                      )}
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </TabsContent>
          <TabsContent value="yearly" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {yearlyPlans.map((plan) => (
                <Card 
                  key={plan.id} 
                  className={`flex flex-col ${plan.popular ? 'border-primary' : ''}`}
                >
                  <CardHeader>
                    {plan.popular && (
                      <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-xs px-2 py-1 rounded-bl-lg rounded-tr-lg">
                        Популярный
                      </div>
                    )}
                    <CardTitle>{plan.name}</CardTitle>
                    <CardDescription>
                      {plan.dataLimit ? formatBytes(plan.dataLimit) : 'Безлимитный трафик'}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <div className="text-3xl font-bold mb-4">
                      {plan.price} ₽<span className="text-sm font-normal text-muted-foreground">/год</span>
                    </div>
                    <ul className="space-y-2">
                      {plan.features.map((feature, index) => (
                        <li key={index} className="flex items-center">
                          <Check className="h-4 w-4 mr-2 text-green-500" />
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                  <CardFooter>
                    <Button 
                      className="w-full" 
                      variant={plan.popular ? 'default' : 'outline'}
                      onClick={() => handlePurchase(plan)}
                    >
                      {plan.popular ? (
                        <>
                          <Shield className="mr-2 h-4 w-4" /> Выбрать план
                        </>
                      ) : (
                        'Выбрать план'
                      )}
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}