'use client';

import { useApp } from '@/lib/context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Check, Shield, Zap, Globe } from 'lucide-react';
import { toast } from 'sonner';

interface PlanPageProps {
  params: {
    id: string;
  };
}

// Данные о тарифных планах (в реальном приложении должны быть получены из API)
const plans = {
  'monthly': {
    id: 'monthly',
    name: 'Месячный',
    price: 299,
    duration: '1 месяц',
    dataLimit: 50, // ГБ
    features: [
      'Скорость до 100 Мбит/с',
      'Доступ к серверам в 10 странах',
      'Одновременное подключение на 3 устройствах',
      'Техническая поддержка',
    ],
    description: 'Идеальный выбор для тех, кто хочет попробовать наш сервис или использует VPN нерегулярно.'
  },
  'quarterly': {
    id: 'quarterly',
    name: 'Квартальный',
    price: 799,
    duration: '3 месяца',
    dataLimit: 200, // ГБ
    features: [
      'Скорость до 200 Мбит/с',
      'Доступ к серверам в 20 странах',
      'Одновременное подключение на 5 устройствах',
      'Приоритетная техническая поддержка',
      'Скидка 10% от месячной стоимости',
    ],
    description: 'Оптимальный вариант для регулярного использования с хорошей экономией.'
  },
  'yearly': {
    id: 'yearly',
    name: 'Годовой',
    price: 2499,
    duration: '12 месяцев',
    dataLimit: 1000, // ГБ
    features: [
      'Максимальная скорость',
      'Доступ ко всем серверам',
      'Одновременное подключение на 10 устройствах',
      'Круглосуточная приоритетная поддержка',
      'Скидка 30% от месячной стоимости',
      'Дополнительные 100 ГБ в подарок',
    ],
    description: 'Лучшее предложение для активных пользователей с максимальной выгодой и привилегиями.'
  }
};

export default function PlanPage({ params }: PlanPageProps) {
  const { } = useApp(); // Убрал неиспользуемую переменную isAuthenticated
  const router = useRouter();
  
  // Получаем информацию о выбранном плане
  const plan = plans[params.id as keyof typeof plans];
  
  // Если план не найден, перенаправляем на страницу магазина
  if (!plan) {
    router.push('/shop');
    return null;
  }

  // Функция для обработки покупки плана
  const handlePurchase = () => {
    // В реальном приложении здесь должна быть логика для обработки платежа
    // Например, перенаправление на страницу оплаты или вызов API для создания заказа
    
    // Пока просто показываем уведомление
    toast.success(`Заказ тарифа \"${plan.name}\" успешно создан`, {
      description: 'Вы будете перенаправлены на страницу оплаты',
      duration: 5000,
    });
    
    // Имитация перенаправления после успешной покупки
    setTimeout(() => {
      router.push('/shop');
    }, 2000);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Тариф &quot;{plan.name}&quot;</CardTitle>
              <CardDescription>
                Подробная информация о тарифном плане
              </CardDescription>
            </div>
            <Button variant="outline" size="icon" onClick={() => router.push('/shop')}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
            <div>
              <h3 className="text-2xl font-bold">{plan.price} ₽</h3>
              <p className="text-muted-foreground">за {plan.duration}</p>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              <span>{plan.dataLimit} ГБ трафика</span>
            </div>
          </div>
          
          <div>
            <h4 className="font-medium mb-2">Описание</h4>
            <p className="text-muted-foreground">{plan.description}</p>
          </div>
          
          <div>
            <h4 className="font-medium mb-2">Преимущества тарифа</h4>
            <ul className="space-y-2">
              {plan.features.map((feature, index) => (
                <li key={index} className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-muted/50">
              <CardContent className="pt-6 flex flex-col items-center text-center">
                <Zap className="h-8 w-8 text-primary mb-2" />
                <h4 className="font-medium">Высокая скорость</h4>
                <p className="text-sm text-muted-foreground">Стабильное соединение без ограничений</p>
              </CardContent>
            </Card>
            
            <Card className="bg-muted/50">
              <CardContent className="pt-6 flex flex-col items-center text-center">
                <Shield className="h-8 w-8 text-primary mb-2" />
                <h4 className="font-medium">Безопасность</h4>
                <p className="text-sm text-muted-foreground">Шифрование военного уровня</p>
              </CardContent>
            </Card>
            
            <Card className="bg-muted/50">
              <CardContent className="pt-6 flex flex-col items-center text-center">
                <Globe className="h-8 w-8 text-primary mb-2" />
                <h4 className="font-medium">Глобальный доступ</h4>
                <p className="text-sm text-muted-foreground">Серверы по всему миру</p>
              </CardContent>
            </Card>
          </div>
        </CardContent>
        <CardFooter>
          <Button className="w-full" size="lg" onClick={handlePurchase}>
            Приобрести за {plan.price} ₽
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}